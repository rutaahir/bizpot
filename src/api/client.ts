const API_BASE = (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_API_BASE_URL || '/api/v1';

const ACCESS_KEY = 'bizpot_access_token';
const REFRESH_KEY = 'bizpot_refresh_token';

export function getAccessToken(): string | null {
  try {
    return localStorage.getItem(ACCESS_KEY);
  } catch {
    return null;
  }
}

export function getRefreshToken(): string | null {
  try {
    return localStorage.getItem(REFRESH_KEY);
  } catch {
    return null;
  }
}

export function setTokens(access: string | null, refresh: string | null) {
  try {
    if (access) localStorage.setItem(ACCESS_KEY, access);
    else localStorage.removeItem(ACCESS_KEY);
    if (refresh) localStorage.setItem(REFRESH_KEY, refresh);
    else localStorage.removeItem(REFRESH_KEY);
  } catch {
    // ignore storage errors
  }
}

async function tryRefreshToken(): Promise<string | null> {
  const refresh = getRefreshToken();
  if (!refresh) return null;
  try {
    const res = await fetch(`${API_BASE}/accounts/auth/refresh/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh }),
    });
    if (!res.ok) {
      setTokens(null, null);
      return null;
    }
    const data = await res.json();
    if (data.access) {
      setTokens(data.access, data.refresh || refresh);
      return data.access;
    }
  } catch {
    // ignore
  }
  return null;
}

export async function apiRequest<T = any>(
  path: string,
  options: RequestInit = {},
  retry = true
): Promise<T> {
  const token = getAccessToken();
  const isFormData = options.body instanceof FormData;
  const headers: Record<string, string> = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...((options.headers as Record<string, string>) || {}),
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (res.status === 401 && retry && getRefreshToken()) {
    const newToken = await tryRefreshToken();
    if (newToken) {
      return apiRequest<T>(path, options, false);
    }
  }

  const text = await res.text();
  let json: any = {};
  try {
    json = text ? JSON.parse(text) : {};
  } catch {
    json = { message: text };
  }

  if (!res.ok) {
    throw new Error(json?.message || json?.detail || `API Error (${res.status})`);
  }
  return json as T;
}

export const apiGet = <T = any>(path: string) => apiRequest<T>(path, { method: 'GET' });
export const apiPost = <T = any>(path: string, body?: any) =>
  apiRequest<T>(path, {
    method: 'POST',
    body: body instanceof FormData ? body : JSON.stringify(body ?? {}),
  });
export const apiPatch = <T = any>(path: string, body?: any) =>
  apiRequest<T>(path, {
    method: 'PATCH',
    body: body instanceof FormData ? body : JSON.stringify(body ?? {}),
  });
export const apiPut = <T = any>(path: string, body?: any) =>
  apiRequest<T>(path, {
    method: 'PUT',
    body: body instanceof FormData ? body : JSON.stringify(body ?? {}),
  });
export const apiDelete = <T = any>(path: string) => apiRequest<T>(path, { method: 'DELETE' });

export const trackResourceClick = (
  kind: 'services' | 'products' | 'jobs' | 'events' | 'offers',
  id?: string
) => {
  if (!id) return;
  void apiPost(`/directory/${kind}/${id}/track_click/`, {}).catch(() => {});
};

