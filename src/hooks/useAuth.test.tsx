import type { ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, renderHook, waitFor } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { memoryStorage } from '../test/memoryStorage';
import { useAuth } from './useAuth';

const user = { _id: 'u1', email: 'ana@example.com' };
const fetchMock = vi.fn<typeof fetch>();

const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status });

/** Mounts the hook, which is what loading a page does. */
const loadPage = (path = '/lists') =>
  renderHook(() => ({ auth: useAuth(), path: useLocation().pathname }), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <MemoryRouter initialEntries={[path]}>{children}</MemoryRouter>
    ),
  });

const checkFinished = async (page: ReturnType<typeof loadPage>) => {
  await waitFor(() => expect(page.result.current.auth.loading).toBe(false));
};

const storedSession = () => ({
  token: localStorage.getItem('auth_token'),
  userId: localStorage.getItem('user_id'),
});

const kept = { token: 'the-token', userId: 'u1' };

/** Ways the check can end without the server rejecting the token. */
const unanswered: [string, () => Promise<Response>][] = [
  ['the request is cut off by a reload', () => Promise.reject(new TypeError('Failed to fetch'))],
  ['the request is aborted', () => Promise.reject(new DOMException('Aborted', 'AbortError'))],
  [
    'the response body is cut off',
    () => {
      const response = json(200, user);
      vi.spyOn(response, 'json').mockRejectedValue(new TypeError('network error'));
      return Promise.resolve(response);
    },
  ],
  ['the server answers 403', () => Promise.resolve(json(403, { message: 'Access denied' }))],
  ['the server answers 404', () => Promise.resolve(json(404, { message: 'User not found' }))],
  ['the server answers 500', () => Promise.resolve(json(500, { message: 'Server error' }))],
  ['a gateway answers 503 with HTML', () => Promise.resolve(new Response('<html>', { status: 503 }))],
];

beforeEach(() => {
  vi.stubEnv('VITE_API_URL', 'http://api.test/api');
  vi.stubGlobal('fetch', fetchMock);
  vi.stubGlobal('localStorage', memoryStorage());
  vi.spyOn(console, 'error').mockImplementation(() => {});
  localStorage.setItem('auth_token', 'the-token');
  localStorage.setItem('user_id', 'u1');
});

afterEach(() => {
  cleanup();
  fetchMock.mockReset();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('useAuth session check', () => {
  it('asks the server nothing when there is no token', async () => {
    localStorage.removeItem('auth_token');

    const page = loadPage();
    await checkFinished(page);

    expect(page.result.current.auth.user).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('signs in with the stored token and keeps it', async () => {
    fetchMock.mockResolvedValue(json(200, user));

    const page = loadPage();
    await checkFinished(page);

    expect(page.result.current.auth.user).toEqual(user);
    expect(storedSession()).toEqual(kept);
    expect(fetchMock).toHaveBeenCalledWith('http://api.test/api/users/auth/me', {
      headers: { Authorization: 'Bearer the-token' },
    });
  });

  it('leaves the sign-in page for the lists once the session is confirmed', async () => {
    fetchMock.mockResolvedValue(json(200, user));

    const page = loadPage('/auth');

    await waitFor(() => expect(page.result.current.path).toBe('/lists'));
  });

  it('keeps the token while the server has not answered', () => {
    fetchMock.mockReturnValue(new Promise<Response>(() => {}));

    const page = loadPage();
    page.unmount();

    expect(storedSession()).toEqual(kept);
  });

  it('removes the token and user id when the server answers 401', async () => {
    fetchMock.mockResolvedValue(json(401, { message: 'Invalid token' }));

    const page = loadPage();
    await checkFinished(page);

    expect(page.result.current.auth.user).toBeNull();
    expect(storedSession()).toEqual({ token: null, userId: null });
  });

  it.each(unanswered)('keeps the session and stops loading when %s', async (_case, respond) => {
    fetchMock.mockImplementation(respond);

    const page = loadPage();
    await checkFinished(page);

    expect(page.result.current.auth.user).toBeNull();
    expect(storedSession()).toEqual(kept);
  });

  it('signs in on the next load after a check that was cut off', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'));
    fetchMock.mockResolvedValue(json(200, user));

    const first = loadPage();
    await checkFinished(first);
    first.unmount();

    const second = loadPage();
    await checkFinished(second);

    expect(second.result.current.auth.user).toEqual(user);
  });
});
