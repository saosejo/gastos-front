import type { Capture, CaptureExpense, CaptureKey, CaptureKeyStatus, Expense } from '../types';
import { fetchWithAuth } from '../utils/api';

const KEY_URL = `${import.meta.env.VITE_API_URL}/capture-key`;
const CAPTURES_URL = `${import.meta.env.VITE_API_URL}/captures`;

export const captureApi = {
  /** Where the phone sends payments, using the capture key. */
  intakeUrl: CAPTURES_URL,

  listPending: () => fetchWithAuth<Capture[]>(CAPTURES_URL),
  accept: (id: string, expense: CaptureExpense) =>
    fetchWithAuth<Expense>(`${CAPTURES_URL}/${id}/accept`, { method: 'POST', body: JSON.stringify(expense) }),
  ignore: (id: string) => fetchWithAuth<{ message: string }>(`${CAPTURES_URL}/${id}/ignore`, { method: 'POST' }),

  getKeyStatus: () => fetchWithAuth<CaptureKeyStatus>(KEY_URL),
  createKey: () => fetchWithAuth<CaptureKey>(KEY_URL, { method: 'POST' }),
  revokeKey: () => fetchWithAuth<{ message: string }>(KEY_URL, { method: 'DELETE' }),
};
