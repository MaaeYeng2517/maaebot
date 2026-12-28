export interface ServerStatus {
  name: string;
  status: 'online' | 'offline' | 'warning';
  port: number;
  uptime: string;
  version: string;
}

export interface User {
  id: string;
  username: string;
  email: string;
}

export interface Article {
  id: number;
  title: string;
  source: string;
  category: string;
  published_at: string;
}

export interface Alert {
  id: number;
  title: string;
  severity: 'low' | 'medium' | 'high';
  message: string;
  created_at: string;
}