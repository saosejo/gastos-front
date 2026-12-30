import { vi } from 'vitest';

export const API_URL = 'http://api.test/api';
export const LOGIN_TOKEN = 'login-token';

export const jsonReply = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status });

/** Stands in for localStorage, which does not work in the test environment. */
export function fakeStorage(initial: Record<string, string>) {
  const stored = new Map(Object.entries(initial));
  const writes: string[] = [];

  vi.stubGlobal('localStorage', {
    getItem: (name: string) => stored.get(name) ?? null,
    setItem: (name: string, value: string) => {
      writes.push(`${name}=${value}`);
      stored.set(name, value);
    },
    removeItem: (name: string) => void stored.delete(name),
  });

  return { writes };
}
