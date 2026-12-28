import axios from 'axios';

const API_BASE_B = import.meta.env.VITE_SERVER_B_URL || 'http://localhost:8000';
const API_BASE_A = import.meta.env.VITE_SERVER_A_URL || 'http://localhost:8001';

export const serverBApi = axios.create({ baseURL: API_BASE_B });
export const serverAApi = axios.create({ baseURL: API_BASE_A });

export const getServerBStatus = async () => {
  try {
    const res = await serverBApi.get('/health');
    return { status: 'online', data: res.data };
  } catch {
    return { status: 'offline' };
  }
};

export const getServerAStatus = async () => {
  try {
    const res = await serverAApi.get('/health');
    return { status: 'online', data: res.data };
  } catch {
    return { status: 'offline' };
  }
};