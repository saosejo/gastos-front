import type { CaptureKey, CaptureKeyStatus } from '../types';
import { fetchWithAuth } from '../utils/api';

const KEY_URL = `${import.meta.env.VITE_API_URL}/capture-key`;

export const captureApi = {
  /** Where the phone sends payments, using the capture key. */
  intakeUrl: `${import.meta.env.VITE_API_URL}/captures`,

  getKeyStatus: () => fetchWithAuth<CaptureKeyStatus>(KEY_URL),
  createKey: () => fetchWithAuth<CaptureKey>(KEY_URL, { method: 'POST' }),
  revokeKey: () => fetchWithAuth<{ message: string }>(KEY_URL, { method: 'DELETE' }),
};
