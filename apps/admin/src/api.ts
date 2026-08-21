const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3333';

let accessToken: string | null = localStorage.getItem('ph_access');
let refreshToken: string | null = localStorage.getItem('ph_refresh');

export function setTokens(access: string | null, refresh: string | null): void {
  accessToken = access;
  refreshToken = refresh;
  if (access && refresh) {
    localStorage.setItem('ph_access', access);
    localStorage.setItem('ph_refresh', refresh);
  } else {
    localStorage.removeItem('ph_access');
    localStorage.removeItem('ph_refresh');
  }
}

export function isLoggedIn(): boolean {
  return accessToken !== null;
}

async function tryRefresh(): Promise<boolean> {
  if (!refreshToken) return false;
  try {
    const res = await fetch(`${API_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    });
    if (!res.ok) return false;
    const data = await res.json();
    setTokens(data.accessToken, data.refreshToken);
    return true;
  } catch {
    return false;
  }
}

export async function api<T>(
  path: string,
  options: { method?: string; body?: unknown } = {}
): Promise<T> {
  const doFetch = () =>
    fetch(`${API_URL}${path}`, {
      method: options.method ?? 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      },
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    });

  let res = await doFetch();
  if (res.status === 401 && refreshToken) {
    if (await tryRefresh()) res = await doFetch();
  }
  if (!res.ok) {
    let message = 'Erro na solicitação.';
    try {
      const data = await res.json();
      if (data.error) message = data.error;
    } catch {
      /* sem corpo */
    }
    throw new Error(message);
  }
  return res.json() as Promise<T>;
}
