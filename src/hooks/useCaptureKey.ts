import { useCallback, useEffect, useState } from 'react';
import { captureApi } from '../api/captureApi';
import type { CaptureKeyStatus } from '../types';

/** The signed-in user's capture key. A new key is held in memory only. */
export function useCaptureKey() {
  const [status, setStatus] = useState<CaptureKeyStatus | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [newKey, setNewKey] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setIsLoading(true);
    setLoadError('');
    try {
      setStatus(await captureApi.getKeyStatus());
    } catch {
      setStatus(null);
      setLoadError('Your capture key could not be loaded.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  const createKey = useCallback(async () => {
    const { key, createdAt } = await captureApi.createKey().catch(() => {
      throw new Error('The key could not be created. Try again.');
    });
    setNewKey(key);
    setStatus({ exists: true, createdAt });
  }, []);

  const revokeKey = useCallback(async () => {
    await captureApi.revokeKey().catch(() => {
      throw new Error('The key could not be revoked. Try again.');
    });
    setNewKey(null);
    setStatus({ exists: false });
  }, []);

  return { status, isLoading, loadError, newKey, createKey, revokeKey, reload };
}
