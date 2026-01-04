// API base URL - adjust this for your environment
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api';

// Utility for storing authentication token (using cookies instead of localStorage)
export const setToken = (token: string) => {
  if (typeof window !== 'undefined') {
    // Set a cookie that expires in 30 days
    document.cookie = `auth_token=${token}; path=/; max-age=${60 * 60 * 24 * 30}; SameSite=Lax`;
  }
};

export const getToken = (): string | null => {
  if (typeof window !== 'undefined') {
    const cookies = document.cookie.split(';');
    const tokenCookie = cookies.find(cookie => cookie.trim().startsWith('auth_token='));
    return tokenCookie ? tokenCookie.split('=')[1] : null;
  }
  return null;
};

export const removeToken = () => {
  if (typeof window !== 'undefined') {
    // Set cookie to expire immediately
    document.cookie = 'auth_token=; path=/; max-age=0; SameSite=Lax';
  }
};

// Type definitions
export interface RegisterData {
  name: string;
  email: string;
  password: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface AuthResponse {
  success: boolean;
  token?: string;
  message?: string;
}

export interface UserData {
  _id: string;
  name: string;
  email: string;
  createdAt: string;
}

// Authentication API service
const authService = {
  // Register a new user
  register: async (userData: RegisterData): Promise<AuthResponse> => {
    try {
      const response = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      });

      const data = await response.json();
      
      if (data.success && data.token) {
        setToken(data.token);
      }
      
      return data;
    } catch (error) {
      console.error('Registration error:', error);
      return { success: false, message: 'Network error occurred. Please try again.' };
    }
  },

  // Log in an existing user
  login: async (userData: LoginData): Promise<AuthResponse> => {
    try {
      console.log('🔐 Attempting login to:', `${API_URL}/auth/login`);
      console.log('📧 Email:', userData.email);
      console.log('🔑 Password length:', userData.password?.length || 0);
      
      const controller = new AbortController();
      const timeoutId = setTimeout(() => {
        console.warn('⏱️ Login request timeout - aborting');
        controller.abort();
      }, 5000); // 5 second timeout (reduced from 10s)
      
      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      console.log('📡 Login response status:', response.status);
      console.log('📡 Response ok:', response.ok);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Login error response (text):', errorText);
        let errorData;
        try {
          errorData = JSON.parse(errorText);
        } catch {
          errorData = { message: errorText || 'Request failed' };
        }
        console.error('❌ Login error response (parsed):', errorData);
        return { 
          success: false, 
          message: errorData.message || `Server error: ${response.status}` 
        };
      }

      const responseText = await response.text();
      console.log('📦 Response body (text):', responseText.substring(0, 100));
      
      let data;
      try {
        data = JSON.parse(responseText);
      } catch (e) {
        console.error('❌ Failed to parse response as JSON:', e);
        return { success: false, message: 'Invalid response from server' };
      }
      
      console.log('✅ Login response parsed:', { success: data.success, hasToken: !!data.token });
      
      if (data.success && data.token) {
        setToken(data.token);
        console.log('🔑 Token saved to cookie');
      }
      
      return data;
    } catch (error: any) {
      console.error('💥 Login catch error:', error);
      console.error('💥 Error name:', error.name);
      console.error('💥 Error message:', error.message);
      if (error.name === 'AbortError') {
        return { success: false, message: 'Request timed out. Please check your connection and try again.' };
      }
      if (error.message?.includes('Failed to fetch') || error.message?.includes('NetworkError') || error.message?.includes('Network request failed') || error.message?.includes('Load failed')) {
        return { success: false, message: `Cannot connect to server at ${API_URL}. Please ensure the backend is running on port 5001.` };
      }
      return { success: false, message: error.message || 'Network error occurred. Please try again.' };
    }
  },

  // Get current user profile
  getCurrentUser: async (): Promise<{ success: boolean; data?: UserData; message?: string }> => {
    try {
      const token = getToken();
      
      if (!token) {
        return { success: false, message: 'Not authenticated' };
      }

      const response = await fetch(`${API_URL}/auth/me`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Get user error:', error);
      return { success: false, message: 'Network error occurred. Please try again.' };
    }
  },

  // Logout user
  logout: () => {
    removeToken();
  },

  // Get medical records for current user
  getMedicalRecords: async (): Promise<{ success: boolean; data?: any; message?: string }> => {
    try {
      const token = getToken();
      
      if (!token) {
        console.error('No authentication token found');
        return { success: false, message: 'Not authenticated. Please log in again.' };
      }

      console.log('Fetching medical records from:', `${API_URL}/auth/medical-records`);
      const response = await fetch(`${API_URL}/auth/medical-records`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      console.log('Medical records response status:', response.status);

      if (!response.ok) {
        // Check if response is HTML (404 page) or JSON
        const contentType = response.headers.get('content-type');
        if (contentType && contentType.includes('text/html')) {
          // Server returned HTML error page (route doesn't exist)
          console.error('Medical records route not found - server may need restart');
          return { 
            success: false, 
            message: 'Medical records endpoint not found. Please restart the backend server.' 
          };
        }
        const errorData = await response.json().catch(() => ({ message: `HTTP ${response.status}` }));
        console.error('Medical records error response:', errorData);
        return { success: false, message: errorData.message || `Server error: ${response.status}` };
      }

      const data = await response.json();
      console.log('Medical records data received:', data);
      return data;
    } catch (error: any) {
      console.error('Get medical records error:', error);
      if (error.message?.includes('Failed to fetch')) {
        return { success: false, message: `Cannot connect to server at ${API_URL}. Please ensure the backend is running.` };
      }
      return { success: false, message: error.message || 'Network error occurred. Please try again.' };
    }
  },

  // Link patient record by name
  linkPatientByName: async (patientName: string): Promise<{ success: boolean; data?: any; message?: string }> => {
    try {
      const token = getToken();
      
      if (!token) {
        return { success: false, message: 'Not authenticated' };
      }

      const response = await fetch(`${API_URL}/auth/link-patient`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ patientName }),
      });

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Link patient error:', error);
      return { success: false, message: 'Network error occurred. Please try again.' };
    }
  },

  // Check if user is authenticated
  isAuthenticated: (): boolean => {
    return !!getToken();
  },
};

export default authService;