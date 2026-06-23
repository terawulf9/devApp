// Prefer the build-time env var (set in Vercel project settings). Falls back to
// the deployed backend so production works even if the env var is unset.
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://aura-backend-five.vercel.app/api';

export const TOKEN_KEY = 'aura_token';
export const ADMIN_TOKEN_KEY = 'aura_admin_token';

export class ApiError extends Error {
  status: number;
  details: unknown;
  constructor(message: string, status: number, details?: unknown) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

function getToken(auth?: 'user' | 'admin'): string | null {
  if (typeof window === 'undefined' || !auth) return null;
  return localStorage.getItem(auth === 'admin' ? ADMIN_TOKEN_KEY : TOKEN_KEY);
}

interface Options {
  method?: string;
  body?: unknown;
  auth?: 'user' | 'admin';
}

export async function api<T = unknown>(path: string, opts: Options = {}): Promise<T> {
  const { method = 'GET', body, auth } = opts;
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  const token = getToken(auth);
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    cache: 'no-store',
  });

  let json: any = null;
  try {
    json = await res.json();
  } catch {
    /* non-JSON response */
  }

  if (!res.ok || json?.ok === false) {
    const msg = json?.error?.message || `Request failed (${res.status})`;
    throw new ApiError(msg, res.status, json?.error?.details);
  }
  return json.data as T;
}

export function setToken(token: string) {
  if (typeof window !== 'undefined') localStorage.setItem(TOKEN_KEY, token);
}
export function clearToken() {
  if (typeof window !== 'undefined') localStorage.removeItem(TOKEN_KEY);
}
export function setAdminToken(token: string) {
  if (typeof window !== 'undefined') localStorage.setItem(ADMIN_TOKEN_KEY, token);
}
export function clearAdminToken() {
  if (typeof window !== 'undefined') localStorage.removeItem(ADMIN_TOKEN_KEY);
}
