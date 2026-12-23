import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const loadAuth = async () => {
  vi.resetModules();
  vi.stubEnv('VITE_API_URL', 'http://api.test/api');
  vi.stubEnv('VITE_GOOGLE_CLIENT_ID', 'client-id');
  vi.stubEnv('VITE_GOOGLE_REDIRECT_URI', 'http://app.test/auth/callback');
  return (await import('./auth')).auth;
};

const okResponse = (body: unknown) => Promise.resolve({ ok: true, json: () => Promise.resolve(body) });

beforeEach(() => {
  sessionStorage.clear();
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe('auth.handleGoogleCallback', () => {
  it('rejects a state that does not match the one that was stored', async () => {
    const auth = await loadAuth();
    const fetchMock = vi.spyOn(globalThis, 'fetch');
    sessionStorage.setItem('googleOAuthState', 'expected');

    await expect(auth.handleGoogleCallback('code', 'other')).rejects.toThrow('Invalid state parameter');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('rejects when no state was stored', async () => {
    const auth = await loadAuth();
    await expect(auth.handleGoogleCallback('code', 'anything')).rejects.toThrow('Invalid state parameter');
  });

  it('sends the code and redirect URI to the backend, and uses up the state', async () => {
    const auth = await loadAuth();
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockImplementation(() => okResponse({ token: 't', user: { _id: 'u1' } }) as Promise<Response>);
    sessionStorage.setItem('googleOAuthState', 'expected');

    const result = await auth.handleGoogleCallback('the-code', 'expected');

    expect(result).toEqual({ token: 't', user: { _id: 'u1' } });
    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toBe('http://api.test/api/list/auth/google/callback');
    expect(JSON.parse(String(options?.body))).toEqual({
      code: 'the-code',
      redirect_uri: 'http://app.test/auth/callback',
    });
    expect(sessionStorage.getItem('googleOAuthState')).toBeNull();
  });

  it('cannot reuse the same state a second time', async () => {
    const auth = await loadAuth();
    vi.spyOn(globalThis, 'fetch').mockImplementation(() => okResponse({}) as Promise<Response>);
    sessionStorage.setItem('googleOAuthState', 'expected');

    await auth.handleGoogleCallback('code', 'expected');
    await expect(auth.handleGoogleCallback('code', 'expected')).rejects.toThrow('Invalid state parameter');
  });

  it('shows the message the backend returns when sign-in fails', async () => {
    const auth = await loadAuth();
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: false,
      json: () => Promise.resolve({ message: 'Your Google account does not have a verified email' }),
    } as Response);
    sessionStorage.setItem('googleOAuthState', 'expected');

    await expect(auth.handleGoogleCallback('code', 'expected')).rejects.toThrow('verified email');
  });
});
