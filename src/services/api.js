import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const loginUser = async (email, password) => {
  const response = await api.post('/auth/login', { email, password });
  return response.data;
};

export const registerUser = async (name, email, password) => {
  const response = await api.post('/auth/register', { name, email, password });
  return response.data;
};

export const getStores = async () => {
  const response = await api.get('/stores');
  return response.data;
};

export const createStore = async (name, platform) => {
  const response = await api.post('/stores', { name, platform });
  return response.data;
};

export const deleteStore = async (id) => {
  const response = await api.delete(`/stores/${id}`);
  return response.data;
};

export const uploadFile = async (orderFile, settleFile, prodFile, storeId) => {
  const formData = new FormData();
  formData.append('order', orderFile);
  formData.append('settlement', settleFile);
  formData.append('product', prodFile);
  formData.append('storeId', storeId);
  const response = await api.post('/upload/multiple', formData);
  return response.data;
};

export const processMapping = async (storeId, mapping, filePaths) => {
  const response = await api.post('/transactions/process', { storeId, mapping, filePaths });
  return response.data;
};

export const getStoreStats = async (storeId) => {
  const response = await api.get(`/transactions/stats/${storeId}`);
  return response.data;
};

export default api;
