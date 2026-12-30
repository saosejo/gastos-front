import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { fakeCaptureServer } from '../test/captureServer';
import { useCaptureKey } from './useCaptureKey';

vi.hoisted(() => {
  vi.stubEnv('VITE_API_URL', 'http://api.test/api');
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const loaded = async () => {
  const hook = renderHook(() => useCaptureKey());
  await waitFor(() => expect(hook.result.current.isLoading).toBe(false));
  return hook;
};

describe('useCaptureKey', () => {
  it('starts loading, then holds the status and no key', async () => {
    const server = fakeCaptureServer({ exists: true, lastUsedAt: '2026-06-15T12:00:00.000Z' });
    const hook = renderHook(() => useCaptureKey());

    expect(hook.result.current.isLoading).toBe(true);
    expect(hook.result.current.status).toBeNull();
    await waitFor(() => expect(hook.result.current.isLoading).toBe(false));
    expect(hook.result.current.status).toMatchObject({ exists: true, lastUsedAt: '2026-06-15T12:00:00.000Z' });
    expect(hook.result.current.newKey).toBeNull();
    expect(hook.result.current.loadError).toBe('');
    expect(server.sent('POST')).toHaveLength(0);
  });

  it('reports a failed load and can try again', async () => {
    const server = fakeCaptureServer();
    server.fail('GET');
    const hook = await loaded();

    expect(hook.result.current.status).toBeNull();
    expect(hook.result.current.loadError).not.toBe('');

    server.recover('GET');
    await act(() => hook.result.current.reload());
    expect(hook.result.current.status).toMatchObject({ exists: false });
    expect(hook.result.current.loadError).toBe('');
  });

  it('holds a new key and marks the key as existing', async () => {
    fakeCaptureServer();
    const hook = await loaded();
    await act(() => hook.result.current.createKey());

    expect(hook.result.current.newKey).toBe('gck_secret_1');
    expect(hook.result.current.status).toMatchObject({ exists: true });
  });

  it('keeps the new key when the status cannot be read afterwards', async () => {
    const server = fakeCaptureServer();
    const hook = await loaded();
    server.fail('GET');
    await act(() => hook.result.current.createKey());

    expect(hook.result.current.newKey).toBe('gck_secret_1');
    expect(hook.result.current.status).toMatchObject({ exists: true });
  });

  it('forgets the last received time of a replaced key', async () => {
    fakeCaptureServer({ exists: true, lastUsedAt: '2026-06-15T12:00:00.000Z' });
    const hook = await loaded();
    await act(() => hook.result.current.createKey());

    expect(hook.result.current.status?.lastUsedAt).toBeUndefined();
  });

  it('rejects and changes nothing when creating fails', async () => {
    const server = fakeCaptureServer();
    const hook = await loaded();
    server.fail('POST');

    await act(() => expect(hook.result.current.createKey()).rejects.toThrow());
    expect(hook.result.current.newKey).toBeNull();
    expect(hook.result.current.status).toMatchObject({ exists: false });
  });

  it('drops the key it was holding when the key is revoked', async () => {
    fakeCaptureServer();
    const hook = await loaded();
    await act(() => hook.result.current.createKey());
    await act(() => hook.result.current.revokeKey());

    expect(hook.result.current.newKey).toBeNull();
    expect(hook.result.current.status).toMatchObject({ exists: false });
  });

  it('rejects and keeps the key when revoking fails', async () => {
    const server = fakeCaptureServer();
    const hook = await loaded();
    await act(() => hook.result.current.createKey());
    server.fail('DELETE');

    await act(() => expect(hook.result.current.revokeKey()).rejects.toThrow());
    expect(hook.result.current.newKey).toBe('gck_secret_1');
    expect(hook.result.current.status).toMatchObject({ exists: true });
  });
});
