import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { captureApi } from '../api/captureApi';
import type { Capture, CaptureExpense } from '../types';
import { ApiError } from '../utils/api';

/** `handled`: the capture was accepted or ignored elsewhere, so nothing was done here. */
export type CaptureOutcome = 'done' | 'handled';

const hasStatus = (error: unknown, status: number) => error instanceof ApiError && error.status === status;

/** The answers that may mean the capture is no longer pending. */
const isStale = (error: unknown) => hasStatus(error, 404) || hasStatus(error, 409);

const UNCHECKED = 'We could not check what happened to this payment. Try again.';
/** A 409 on a capture that is still pending: another request holds it. */
const PROCESSING = 'This payment is being processed. Try again in a moment.';

function acceptFailure(error: unknown) {
  if (hasStatus(error, 409)) return PROCESSING;
  // A 404 on a capture that is still pending is about the list.
  if (hasStatus(error, 404)) return 'That list may no longer exist. Close this and try again.';
  if (hasStatus(error, 403)) return 'You no longer have access to that list.';
  if (error instanceof ApiError && error.status === 400) return error.message;
  return 'The expense could not be added. Try again.';
}

const ignoreFailure = (error: unknown) =>
  hasStatus(error, 409) ? PROCESSING : 'The payment could not be ignored. Try again.';

/** The pending captures, refreshed on each screen change and when the app is focused again. */
export function useCapturesState() {
  const [captures, setCaptures] = useState<Capture[] | null>(null);
  const [loadError, setLoadError] = useState('');
  const latestRequest = useRef(0);
  // Keeps a response that was already on its way from bringing a handled item back.
  const handledIds = useRef(new Set<string>());
  const { pathname } = useLocation();

  /** Resolves to what is pending now, or null if that could not be loaded. */
  const reload = useCallback(async () => {
    const request = ++latestRequest.current;
    setLoadError('');
    try {
      const fetched = (await captureApi.listPending()).filter(c => !handledIds.current.has(c._id));
      if (request === latestRequest.current) setCaptures(fetched);
      return fetched;
    } catch (error) {
      console.error('Failed to load captures:', error);
      if (request === latestRequest.current) setLoadError('Your payments to review could not be loaded.');
      return null;
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload, pathname]);

  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === 'visible') reload();
    };
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.removeEventListener('focus', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [reload]);

  const settle = useCallback(async (
    id: string,
    send: () => Promise<unknown>,
    failure: (error: unknown) => string
  ): Promise<CaptureOutcome> => {
    try {
      await send();
    } catch (error) {
      console.error('Failed to handle a capture:', error);
      if (isStale(error)) {
        const pending = await reload();
        if (!pending) throw new Error(UNCHECKED);
        if (!pending.some(c => c._id === id)) return 'handled';
      }
      throw new Error(failure(error));
    }
    handledIds.current.add(id);
    setCaptures(current => current && current.filter(c => c._id !== id));
    return 'done';
  }, [reload]);

  const accept = useCallback(
    (id: string, expense: CaptureExpense) => settle(id, () => captureApi.accept(id, expense), acceptFailure),
    [settle]
  );
  const ignore = useCallback(
    (id: string) => settle(id, () => captureApi.ignore(id), ignoreFailure),
    [settle]
  );

  return {
    captures,
    loadError,
    pendingCount: loadError ? 0 : captures?.length ?? 0,
    reload,
    accept,
    ignore,
  };
}

export const CapturesContext = createContext<ReturnType<typeof useCapturesState> | null>(null);

/** The captures shared by the inbox and the navigation count. */
export function useCaptures() {
  const captures = useContext(CapturesContext);
  if (!captures) throw new Error('useCaptures needs a CapturesProvider');
  return captures;
}
