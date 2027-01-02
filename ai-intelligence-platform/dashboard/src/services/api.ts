export type ManagedService = {
  id: string;
  name: string;
  task: string;
  port: number;
  healthUrl: string;
  docsUrl: string | null;
  status: 'online' | 'offline' | 'warning';
  details: Record<string, unknown> | null;
};

const tokenKey = 'maaebot.controlPlaneToken';
const urlKey = 'maaebot.controlPlaneUrl';
const defaultUrl = import.meta.env.VITE_CONTROL_PLANE_URL || 'http://localhost:8100';

export function getControlPlaneToken() {
  return localStorage.getItem(tokenKey) || '';
}

export function setControlPlaneToken(token: string) {
  if (token) localStorage.setItem(tokenKey, token);
  else localStorage.removeItem(tokenKey);
}

export function getControlPlaneUrl() {
  return (localStorage.getItem(urlKey) || defaultUrl).replace(/\/$/, '');
}

export function setControlPlaneUrl(url: string) {
  const trimmed = url.trim().replace(/\/$/, '');
  if (trimmed) localStorage.setItem(urlKey, trimmed);
  else localStorage.removeItem(urlKey);
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set('Authorization', `Bearer ${getControlPlaneToken()}`);
  if (init.body) headers.set('Content-Type', 'application/json');

  let response: Response;
  try {
    response = await fetch(`${getControlPlaneUrl()}${path}`, { ...init, headers });
  } catch {
    throw new Error('เชื่อมต่อ Control Plane ไม่ได้ ตรวจว่าเปิด control-plane อยู่');
  }

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.error || `Request failed (${response.status})`);
  return payload as T;
}

export async function getManagedServices() {
  return request<{ services: ManagedService[]; checkedAt: string }>('/api/services');
}

export async function controlService(id: string, action: 'start' | 'stop' | 'restart') {
  return request<{ success: boolean; id: string; action: string; output: string }>(
    `/api/services/${encodeURIComponent(id)}/${action}`,
    { method: 'POST' },
  );
}
