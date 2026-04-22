import { create } from 'zustand';
import { apiClient } from '../api/client';

interface AuthState {
  user: any | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (u: string, p: string) => Promise<void>;
  register: (e: string, u: string, p: string, f: string) => Promise<void>;
  getCurrentUser: () => Promise<void>;
  logout: () => Promise<void>;
  clearError: () => void;
}

// Notice we added 'get' here so we can call other functions inside the store
export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isAuthenticated: !!localStorage.getItem('access_token'),
  isLoading: false,
  error: null,

  login: async (username, password) => {
    set({ isLoading: true, error: null });
    try {
      // 1. Get the access token
      await apiClient.login(username, password);
      
      // 2. CRITICAL FIX: Fetch the actual user profile data right after login
      await get().getCurrentUser();
      
      set({ isLoading: false });
    } catch (err: any) {
      set({ error: err.response?.data?.detail || 'Login failed', isLoading: false });
      throw err;
    }
  },

  register: async (email, username, password, fullName) => {
    set({ isLoading: true, error: null });
    try {
      await apiClient.register(email, username, password, fullName);
      set({ isLoading: false });
    } catch (err: any) {
      set({ error: err.response?.data?.detail || 'Registration failed', isLoading: false });
      throw err;
    }
  },

  getCurrentUser: async () => {
    try {
      const res = await apiClient.getMe();
      // This correctly saves { id, username, email, full_name } to the state
      set({ user: res.data, isAuthenticated: true });
    } catch { 
      set({ user: null, isAuthenticated: false }); 
    }
  },

  logout: async () => {
    try { 
      await apiClient.logout(); 
    } catch (err) {
      console.error("Logout error", err);
    } finally {
      set({ user: null, isAuthenticated: false });
    }
  },

  clearError: () => set({ error: null })
}));

interface VideoState {
  videos: any[];
  currentVideo: any | null;
  isLoading: boolean;
  fetchVideos: () => Promise<void>;
  fetchVideo: (id: string) => Promise<void>;
}

export const useVideoStore = create<VideoState>((set) => ({
  videos: [],
  currentVideo: null,
  isLoading: false,
  fetchVideos: async () => {
    set({ isLoading: true });
    try {
      const res = await apiClient.getVideos();
      set({ videos: Array.isArray(res.data) ? res.data : (res.data.videos || []), isLoading: false });
    } catch { 
      set({ isLoading: false }); 
    }
  },
  fetchVideo: async (id: string) => {
    set({ isLoading: true });
    try {
      const res = await apiClient.getVideo(id);
      set({ currentVideo: res.data, isLoading: false });
    } catch { 
      set({ isLoading: false }); 
    }
  }
}));