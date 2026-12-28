import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export interface SearchResult {
  title: string;
  url: string;
  snippet: string;
}

export interface SearchResponse {
  query: string;
  results: SearchResult[];
  analysis: {
    total_results: number;
    keywords: string[];
    summary: string;
  };
}

export interface Task {
  id: string;
  name: string;
  type: string;
  interval: string;
  next_run: string;
  status: string;
}

export interface SystemStatus {
  status: string;
  version: string;
  uptime: number;
  total_tasks: number;
  active_tasks: number;
}

export const apiService = {
  search: async (query: string): Promise<SearchResponse> => {
    const response = await api.post('/search', { query });
    return response.data;
  },

  getStatus: async (): Promise<SystemStatus> => {
    const response = await api.get('/status');
    return response.data;
  },

  getTasks: async (): Promise<Task[]> => {
    const response = await api.get('/tasks');
    return response.data;
  },

  addTask: async (task: { name: string; type: string; interval: string }) => {
    const response = await api.post('/tasks', task);
    return response.data;
  },

  deleteTask: async (taskId: string) => {
    const response = await api.delete(`/tasks/${taskId}`);
    return response.data;
  },
};

export default api;