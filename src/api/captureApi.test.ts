import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchWithAuth } from '../utils/api';
import { captureApi } from './captureApi';

vi.hoisted(() => {
  vi.stubEnv('VITE_API_URL', 'http://api.test/api');
});
vi.mock('../utils/api', () => ({ fetchWithAuth: vi.fn() }));

const url = 'http://api.test/api/capture-key';

afterEach(() => {
  vi.resetAllMocks();
});

describe('captureApi', () => {
  it('builds the intake URL from VITE_API_URL', () => {
    expect(captureApi.intakeUrl).toBe('http://api.test/api/captures');
  });

  it('reads the key status through fetchWithAuth', async () => {
    vi.mocked(fetchWithAuth).mockResolvedValue({ exists: false });

    expect(await captureApi.getKeyStatus()).toEqual({ exists: false });
    expect(vi.mocked(fetchWithAuth).mock.calls[0][0]).toBe(url);
    expect(vi.mocked(fetchWithAuth).mock.calls[0][1]?.method ?? 'GET').toBe('GET');
  });

  it('creates a key with POST', async () => {
    const created = { key: 'gck_secret', createdAt: '2026-12-29T10:00:00.000Z' };
    vi.mocked(fetchWithAuth).mockResolvedValue(created);

    expect(await captureApi.createKey()).toEqual(created);
    expect(fetchWithAuth).toHaveBeenCalledWith(url, expect.objectContaining({ method: 'POST' }));
  });

  it('revokes the key with DELETE', async () => {
    vi.mocked(fetchWithAuth).mockResolvedValue({ message: 'ok' });

    await captureApi.revokeKey();
    expect(fetchWithAuth).toHaveBeenCalledWith(url, expect.objectContaining({ method: 'DELETE' }));
  });

  it('passes a failed request on to the caller', async () => {
    vi.mocked(fetchWithAuth).mockRejectedValue(new Error('API request failed'));

    await expect(captureApi.getKeyStatus()).rejects.toThrow('API request failed');
    await expect(captureApi.createKey()).rejects.toThrow('API request failed');
    await expect(captureApi.revokeKey()).rejects.toThrow('API request failed');
  });
});
