import api from './api';

export const propertyApi = {
  getProperties: async (filters?: Record<string, any>) => {
    const params = new URLSearchParams();
    if (filters) {
      Object.keys(filters).forEach(key => {
        if (filters[key] !== undefined && filters[key] !== null && filters[key] !== '') {
          params.append(key, String(filters[key]));
        }
      });
    }
    const { data } = await api.get(`/properties?${params.toString()}`);
    return data;
  },
  getPropertyById: async (id: string) => {
    const { data } = await api.get(`/properties/${id}`);
    return data;
  },
  createProperty: async (propertyData: any) => {
    const { data } = await api.post('/properties', propertyData);
    return data;
  },
  updateProperty: async (id: string, propertyData: any) => {
    const { data } = await api.put(`/properties/${id}`, propertyData);
    return data;
  },
  deleteProperty: async (id: string) => {
    const { data } = await api.delete(`/properties/${id}`);
    return data;
  },
  getBuilderProperties: async (builderId: string) => {
    const { data } = await api.get(`/properties/builder/${builderId}`);
    return data;
  },
  getMyListings: async () => {
    const { data } = await api.get('/properties/my/listings');
    return data;
  }
};
