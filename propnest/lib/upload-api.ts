import api from './api';

export const uploadApi = {
  uploadPhotos: async (files: File[]) => {
    const formData = new FormData();
    files.forEach(file => formData.append('photos', file));
    const { data } = await api.post('/upload/photos', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return data;
  },
  uploadVideo: async (file: File) => {
    const formData = new FormData();
    formData.append('video', file);
    const { data } = await api.post('/upload/video', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return data;
  },
  uploadPanorama: async (file: File) => {
    const formData = new FormData();
    formData.append('panorama', file);
    const { data } = await api.post('/upload/panorama', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return data;
  },
  uploadDocuments: async (files: File[]) => {
    const formData = new FormData();
    files.forEach(file => formData.append('documents', file));
    const { data } = await api.post('/upload/documents', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return data;
  }
};
