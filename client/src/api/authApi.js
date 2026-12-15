import api from './axios';

export const registerRequest = async (payload) => {
  const { data } = await api.post('/auth/register', payload);
  return data;
};

export const loginRequest = async (payload) => {
  const { data } = await api.post('/auth/login', payload);
  return data;
};

export const getCurrentUserRequest = async () => {
  const { data } = await api.get('/auth/me');
  return data;
};

export const getHealthRequest = async () => {
  const { data } = await api.get('/health');
  return data;
};
