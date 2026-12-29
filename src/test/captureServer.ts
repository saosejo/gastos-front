import { vi } from 'vitest';

export const API_URL = 'http://api.test/api';
export const LOGIN_TOKEN = 'login-token';

interface FakeRequest {
  method: string;
  url: string;
  headers: Record<string, string>;
  body?: string;
}

type Method = 'GET' | 'POST' | 'DELETE';

/**
 * Stands in for the backend's /capture-key routes, and for localStorage,
 * which does not work in the test environment.
 */
export function fakeCaptureServer(initial: { exists?: boolean; lastUsedAt?: string } = {}) {
  let exists = initial.exists ?? false;
  let lastUsedAt = initial.lastUsedAt;
  let issued = 0;
  const failing = new Set<Method>();
  const requests: FakeRequest[] = [];
  const stored = new Map([['auth_token', LOGIN_TOKEN]]);
  const writes: string[] = [];

  const storage = {
    getItem: (name: string) => stored.get(name) ?? null,
    setItem: (name: string, value: string) => {
      writes.push(`${name}=${value}`);
      stored.set(name, value);
    },
    removeItem: (name: string) => void stored.delete(name),
  };

  const reply = (status: number, body: unknown) =>
    ({ ok: status < 400, status, json: async () => body }) as Response;

  const handle = async (input: RequestInfo | URL, init: RequestInit = {}) => {
    const method = (init.method ?? 'GET') as Method;
    const url = String(input);
    requests.push({ method, url, headers: init.headers as Record<string, string>, body: init.body as string });

    if (url !== `${API_URL}/capture-key`) return reply(404, { message: 'Not found' });
    if (failing.has(method)) return reply(500, { message: 'Server error' });

    if (method === 'POST') {
      exists = true;
      lastUsedAt = undefined;
      issued += 1;
      return reply(201, { key: `gck_secret_${issued}`, createdAt: '2026-12-29T10:00:00.000Z' });
    }
    if (method === 'DELETE') {
      exists = false;
      return reply(200, { message: 'Capture key revoked' });
    }
    return reply(200, exists ? { exists, createdAt: '2026-12-29T10:00:00.000Z', lastUsedAt } : { exists });
  };

  const fetchMock = vi.fn(handle);
  vi.stubGlobal('fetch', fetchMock);
  vi.stubGlobal('localStorage', storage);

  return {
    fetchMock,
    requests,
    writes,
    fail: (method: Method) => failing.add(method),
    recover: (method: Method) => failing.delete(method),
    sent: (method: Method) => requests.filter(request => request.method === method),
  };
}
