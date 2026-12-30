import type { RenderResult } from '@testing-library/react';

/** jsdom has no clipboard. Pass undefined to make it unavailable. */
export const setClipboard = (clipboard: unknown) =>
  Object.defineProperty(navigator, 'clipboard', { value: clipboard, configurable: true });

/** Looks only at status messages, so an error may say "could not be copied". */
export const saysCopied = (view: RenderResult) =>
  view.queryAllByRole('status').some(status => /copied/i.test(status.textContent!));
