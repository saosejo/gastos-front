import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError, fetchWithAuth } from './api';

const URL = 'http://api.test/api/list/lists/l1';

const respond = (status: number, body: string | null = null) =>
  vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(body, { status }));

const respondJson = (status: number, body: unknown) => respond(status, JSON.stringify(body));

/** The error `fetchWithAuth` rejects with. Fails the test if it resolves. */
const failure = () =>
  fetchWithAuth(URL).then(
    () => {
      throw new Error('expected fetchWithAuth to reject');
    },
    (error: unknown) => error,
  );

// The test environment has no working localStorage.
const memoryStorage = () => {
  const items = new Map<string, string>();
  return {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => void items.set(key, value),
    removeItem: (key: string) => void items.delete(key),
  };
};

let location: { href: string };

beforeEach(() => {
  location = { href: 'http://app.test/lists' };
  vi.stubGlobal('location', location);
  vi.stubGlobal('localStorage', memoryStorage());
  localStorage.setItem('auth_token', 'the-token');
  localStorage.setItem('user_id', 'u1');
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('fetchWithAuth requests', () => {
  it('returns the parsed body of a successful response', async () => {
    respondJson(200, { message: 'List deleted successfully' });

    await expect(fetchWithAuth(URL)).resolves.toEqual({ message: 'List deleted successfully' });
  });

  it('passes the options on and adds the token and content type to the headers', async () => {
    const fetchMock = respondJson(201, {});

    await fetchWithAuth(URL, { method: 'POST', body: '{"a":1}', headers: { 'X-Extra': 'yes' } });

    expect(fetchMock).toHaveBeenCalledWith(URL, {
      method: 'POST',
      body: '{"a":1}',
      headers: {
        'X-Extra': 'yes',
        Authorization: 'Bearer the-token',
        'Content-Type': 'application/json',
      },
    });
  });

  it('does not let the caller replace the Authorization header', async () => {
    const fetchMock = respondJson(200, {});

    await fetchWithAuth(URL, { headers: { Authorization: 'Bearer other' } });

    expect(fetchMock.mock.calls[0][1]?.headers).toMatchObject({ Authorization: 'Bearer the-token' });
  });

  it('rejects a successful response whose body is not JSON', async () => {
    respond(200, '<!doctype html><title>Not the API</title>');

    await expect(fetchWithAuth(URL)).rejects.toThrow();
  });

  it('passes a network failure through', async () => {
    const offline = new TypeError('Failed to fetch');
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(offline);

    await expect(failure()).resolves.toBe(offline);
    expect(localStorage.getItem('auth_token')).toBe('the-token');
  });
});

describe('fetchWithAuth on 401', () => {
  it.each([
    ['a JSON message', '{"message":"Invalid token"}'],
    ['an empty body', null],
    ['an HTML body', '<h1>Unauthorized</h1>'],
  ])('removes the token, goes to /auth and rejects, with %s', async (_name, body) => {
    respond(401, body);

    await expect(fetchWithAuth(URL)).rejects.toBeInstanceOf(Error);

    expect(localStorage.getItem('auth_token')).toBeNull();
    expect(localStorage.getItem('user_id')).toBe('u1');
    expect(location.href).toBe('/auth');
  });

  it.each([400, 403, 404, 409, 500])('keeps the session on %i', async (status) => {
    respondJson(status, { message: 'No' });

    await expect(fetchWithAuth(URL)).rejects.toBeInstanceOf(Error);

    expect(localStorage.getItem('auth_token')).toBe('the-token');
    expect(location.href).toBe('http://app.test/lists');
  });
});

describe('fetchWithAuth errors', () => {
  it('rejects with an ApiError, which is still an Error', async () => {
    respondJson(409, { message: 'Already handled' });

    const error = await failure();

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toBeInstanceOf(Error);
  });

  it.each([
    [400, 'Category not found in the list'],
    [401, 'Invalid token'],
    [403, 'Access denied'],
    [404, 'List not found'],
    [409, 'Already handled'],
    [500, 'Internal server error'],
  ])('keeps the status %i and the server message', async (status, message) => {
    respondJson(status, { message });

    await expect(failure()).resolves.toMatchObject({ status, message });
  });

  // Some routes answer `{ error }` instead of `{ message }` (list sharing).
  it('reads the message from `error` when there is no `message`', async () => {
    respondJson(404, { error: 'User with this email not found.' });

    await expect(failure()).resolves.toMatchObject({
      status: 404,
      message: 'User with this email not found.',
    });
  });

  it.each([
    ['an empty body', null],
    ['an HTML page', '<h1>Bad gateway</h1>'],
    ['JSON null', 'null'],
    ['a JSON string', '"nope"'],
    ['no message field', '{"code":7}'],
    ['an empty message', '{"message":""}'],
    ['a message that is not text', '{"message":{"path":"amount"}}'],
  ])('keeps the status and uses a general message with %s', async (_name, body) => {
    respond(502, body);

    await expect(failure()).resolves.toMatchObject({ status: 502, message: 'API request failed' });
  });

  it('keeps the status of a 401 with an empty body', async () => {
    respond(401);

    await expect(failure()).resolves.toMatchObject({ status: 401, message: 'API request failed' });
  });
});

describe('fetchWithAuth with an empty body', () => {
  it.each([200, 201, 204])('resolves to undefined on %i', async (status) => {
    respond(status);

    await expect(fetchWithAuth(URL)).resolves.toBeUndefined();
  });

  it('resolves to undefined when the body is an empty string', async () => {
    respond(200, '');

    await expect(fetchWithAuth(URL)).resolves.toBeUndefined();
  });
});
