import api from './api';

export const dealApi = {
  createDeal: async (propertyId: string) => {
    const { data } = await api.post('/deals', { propertyId });
    return data;
  },
  getMyDeals: async (role: 'buyer' | 'builder') => {
    const endpoint = role === 'buyer' ? '/deals/buyer' : '/deals/builder';
    const { data } = await api.get(endpoint);
    return data;
  },
  getDealById: async (id: string) => {
    const { data } = await api.get(`/deals/${id}`);
    return data;
  },
  finalizeDeal: async (id: string, options: any) => {
    const { data } = await api.put(`/deals/${id}/finalize`, options);
    return data;
  },
  rejectDeal: async (id: string) => {
    const { data } = await api.put(`/deals/${id}/reject`);
    return data;
  },
  withdrawDeal: async (id: string) => {
    const { data } = await api.put(`/deals/${id}/withdraw`);
    return data;
  }
};
