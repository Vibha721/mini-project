import { getToken } from './auth';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api';

export interface MoodEntry {
  _id: string;
  mood: number;
  notes: string;
  date: string;
  createdAt: string;
  updatedAt: string;
}

export interface MoodStats {
  averageMood: number;
  streak: number;
  totalEntries: number;
  bestDay: {
    date: string;
    mood: number;
  } | null;
  chartData: Array<{
    date: string;
    mood: number;
    label: string;
  }>;
}

export interface MoodResponse {
  success: boolean;
  message?: string;
  data?: MoodEntry | MoodEntry[];
  count?: number;
  statistics?: {
    totalEntries: number;
    averageMood: number;
    streak: number;
    bestDay: {
      date: string;
      mood: number;
    } | null;
  };
}

const moodService = {
  // Log a mood entry
  logMood: async (mood: number, notes?: string): Promise<MoodResponse> => {
    try {
      const token = getToken();
      if (!token) {
        throw new Error('Not authenticated');
      }

      const response = await fetch(`${API_URL}/mood`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ mood, notes: notes || '' })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to log mood');
      }

      return data;
    } catch (error: any) {
      console.error('Error logging mood:', error);
      throw error;
    }
  },

  // Get user's mood entries
  getMoods: async (limit?: number): Promise<MoodResponse> => {
    try {
      const token = getToken();
      if (!token) {
        throw new Error('Not authenticated');
      }

      const url = `${API_URL}/mood${limit ? `?limit=${limit}` : ''}`;
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch moods');
      }

      return data;
    } catch (error: any) {
      console.error('Error fetching moods:', error);
      throw error;
    }
  },

  // Get mood statistics
  getMoodStats: async (days: number = 7): Promise<{ success: boolean; data: MoodStats }> => {
    try {
      const token = getToken();
      if (!token) {
        throw new Error('Not authenticated');
      }

      const response = await fetch(`${API_URL}/mood/stats?days=${days}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch mood stats');
      }

      return data;
    } catch (error: any) {
      console.error('Error fetching mood stats:', error);
      throw error;
    }
  }
};

export default moodService;

