import { useState, useEffect, createContext, useContext, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import authService, { UserData } from '@/services/auth';

// Define the context types
interface AuthContextType {
  user: UserData | null;
  loading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<boolean>;
  register: (name: string, email: string, password: string) => Promise<boolean>;
  logout: () => void;
  isAuthenticated: boolean;
}

// Create context with default values
const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  error: null,
  login: async () => false,
  register: async () => false,
  logout: () => {},
  isAuthenticated: false,
});

// Provider component that wraps the app
export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<UserData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const router = useRouter();

  // Check if user is authenticated on initial load
  useEffect(() => {
    const loadUserProfile = async () => {
      try {
        if (authService.isAuthenticated()) {
          setLoading(true);
          const response = await authService.getCurrentUser();
          if (response.success && response.data) {
            setUser(response.data);
            setIsAuthenticated(true);
          } else {
            // If token exists but is invalid, clean up
            authService.logout();
            setIsAuthenticated(false);
          }
        }
      } catch (err) {
        console.error('Error loading user profile:', err);
        setError('Failed to load user profile');
      } finally {
        setLoading(false);
      }
    };

    loadUserProfile();
  }, []);

  // Login function
  const login = async (email: string, password: string): Promise<boolean> => {
    setLoading(true);
    setError(null);
    
    // Safety timeout to ensure loading state is always reset
    const safetyTimeout = setTimeout(() => {
      console.warn('Login safety timeout triggered');
      setLoading(false);
      setError('Login request timed out. Please try again.');
    }, 8000); // 8 second safety net (reduced from 15s)
    
    try {
      const response = await authService.login({ email, password });
      clearTimeout(safetyTimeout);
      
      if (response.success && response.token) {
        // Token is set by authService.login, now try to get user profile
        try {
          const userResponse = await authService.getCurrentUser();
          if (userResponse.success && userResponse.data) {
            setUser(userResponse.data);
            setIsAuthenticated(true);
            router.push('/dashboard');
            return true;
          } else {
            // If getCurrentUser fails but login succeeded, still allow login
            // User profile can be loaded later
            console.warn('Login succeeded but getCurrentUser failed:', userResponse.message);
            setIsAuthenticated(true);
            router.push('/dashboard');
            return true;
          }
        } catch (userErr) {
          // If getCurrentUser throws an error, still allow login
          console.warn('Login succeeded but getCurrentUser error:', userErr);
          setIsAuthenticated(true);
          router.push('/dashboard');
          return true;
        }
      } else {
        setError(response.message || 'Login failed');
        return false;
      }
    } catch (err) {
      clearTimeout(safetyTimeout);
      console.error('Login error:', err);
      setError('An unexpected error occurred');
      return false;
    } finally {
      clearTimeout(safetyTimeout);
      setLoading(false);
    }
  };

  // Register function
  const register = async (name: string, email: string, password: string): Promise<boolean> => {
    setLoading(true);
    setError(null);
    try {
      const response = await authService.register({ name, email, password });
      if (response.success) {
        const userResponse = await authService.getCurrentUser();
        if (userResponse.success && userResponse.data) {
          setUser(userResponse.data);
          setIsAuthenticated(true);
          router.push('/dashboard');
          return true;
        }
      } else {
        setError(response.message || 'Registration failed');
        return false;
      }
    } catch (err) {
      console.error('Registration error:', err);
      setError('An unexpected error occurred');
      return false;
    } finally {
      setLoading(false);
    }
    return false;
  };

  // Logout function
  const logout = () => {
    authService.logout();
    setUser(null);
    setIsAuthenticated(false);
    router.push('/login');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        error,
        login,
        register,
        logout,
        isAuthenticated,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// Hook to use auth context
export const useAuth = () => useContext(AuthContext);