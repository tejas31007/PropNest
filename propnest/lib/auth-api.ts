import api from './api';

export const authApi = {
  loginUser: async (credentials: any) => {
    const { data } = await api.post('/auth/login', credentials);
    return data;
  },
  registerBuyer: async (userData: any) => {
    const { data } = await api.post('/auth/register/buyer', userData);
    return data;
  },
  registerBuilder: async (userData: any) => {
    const { data } = await api.post('/auth/register/builder', userData);
    return data;
  },
  verifyOTP: async (userId: string, otp: string) => {
    const { data } = await api.post('/auth/verify-otp', { userId, otp });
    return data;
  },
  sendOTP: async (userId: string) => {
    const { data } = await api.post('/auth/send-otp', { userId });
    return data;
  },
  logoutUser: async () => {
    const { data } = await api.post('/auth/logout');
    return data;
  },
  refreshToken: async () => {
    const { data } = await api.post('/auth/refresh');
    return data;
  },
  getMe: async () => {
    const { data } = await api.get('/auth/me');
    return data;
  }
};
