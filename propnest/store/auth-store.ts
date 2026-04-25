import { create } from 'zustand';
import { authApi } from '@/lib/auth-api';

export type UserRole = 'buyer' | 'builder' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  avatar?: string;
  savedProperties?: string[];
  profilePhoto?: string;
  preferences?: {
    lookingTo: 'buy' | 'rent' | 'both';
    propertyTypes: string[];
    budgetMin: number;
    budgetMax: number;
    cities: string[];
  };
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: { email: string; password: string }) => Promise<void>;
  logout: () => Promise<void>;
  loadUser: () => Promise<void>;
  checkSession: () => void;
  toggleSavedProperty: (propertyId: string) => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,

  login: async ({ email, password }) => {
    try {
      const data = await authApi.loginUser({ email, password });
      
      if (data.success && data.accessToken) {
        localStorage.setItem('accessToken', data.accessToken);
        
        const user: User = {
          id: data.user.id,
          name: data.user.name,
          email: data.user.email,
          role: data.user.role,
        };
        
        localStorage.setItem('propnest_user', JSON.stringify(user));
        set({ user, isAuthenticated: true, isLoading: false });
      } else {
        throw new Error(data.message || 'Login failed');
      }
    } catch (error: any) {
      const message = error?.response?.data?.message || error.message || 'Login failed';
      throw new Error(message);
    }
  },

  logout: async () => {
    try {
      const token = localStorage.getItem('accessToken');
      if (token) {
        await authApi.logoutUser().catch(() => {});
      }
    } finally {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('propnest_user');
      set({ user: null, isAuthenticated: false, isLoading: false });
    }
  },

  loadUser: async () => {
    if (typeof window === 'undefined') {
      set({ isLoading: false });
      return;
    }

    const token = localStorage.getItem('accessToken');
    if (!token) {
      // Try restoring from cached user for instant UI
      const cached = localStorage.getItem('propnest_user');
      if (cached) {
        // Cached user exists but no token — stale session
        localStorage.removeItem('propnest_user');
      }
      set({ user: null, isAuthenticated: false, isLoading: false });
      return;
    }

    try {
      const data = await authApi.getMe();
      if (data.success && data.user) {
        const user: User = {
          id: data.user.id || data.user._id,
          name: data.user.name,
          email: data.user.email,
          role: data.user.role,
          phone: data.user.phone,
          profilePhoto: data.user.profilePhoto,
          savedProperties: data.user.savedProperties,
          preferences: data.user.preferences,
        };
        localStorage.setItem('propnest_user', JSON.stringify(user));
        set({ user, isAuthenticated: true, isLoading: false });
      } else {
        throw new Error('Session expired');
      }
    } catch {
      // Token is invalid or expired — the interceptor will handle refresh
      // If refresh also fails, interceptor clears token and redirects
      const cached = localStorage.getItem('propnest_user');
      if (cached) {
        // Use cached data to avoid flash-of-logged-out
        set({ user: JSON.parse(cached), isAuthenticated: true, isLoading: false });
      } else {
        localStorage.removeItem('accessToken');
        set({ user: null, isAuthenticated: false, isLoading: false });
      }
    }
  },

  checkSession: () => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('propnest_user');
      if (stored) {
        set({ user: JSON.parse(stored), isAuthenticated: true, isLoading: false });
      } else {
        set({ isLoading: false });
      }
    }
  },

  toggleSavedProperty: (propertyId: string) => {
    set((state) => {
      if (!state.user) return state;
      const currentSaved = state.user.savedProperties || [];
      const isSaved = currentSaved.includes(propertyId);
      const newSaved = isSaved
        ? currentSaved.filter(id => id !== propertyId)
        : [...currentSaved, propertyId];

      const updatedUser = { ...state.user, savedProperties: newSaved };
      if (typeof window !== 'undefined') {
        localStorage.setItem('propnest_user', JSON.stringify(updatedUser));
      }
      return { user: updatedUser };
    });
  }
}));
