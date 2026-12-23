import { StrictMode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AuthPage } from './AuthPage';

const handleGoogleCallback = vi.fn();

// A new function on every render, like the real hook, which is what used to re-run the effect.
vi.mock('../hooks/useAuth', () => ({
  useAuth: () => ({
    signInWithEmail: vi.fn(),
    signInWithGoogle: vi.fn(),
    signUp: vi.fn(),
    handleGoogleCallback: (code: string, state: string) => handleGoogleCallback(code, state),
    error: null,
  }),
}));

const renderAt = (url: string) =>
  render(
    <StrictMode>
      <MemoryRouter initialEntries={[url]}>
        <Routes>
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/auth/callback" element={<AuthPage />} />
          <Route path="/lists" element={<p>lists page</p>} />
        </Routes>
      </MemoryRouter>
    </StrictMode>
  );

afterEach(() => {
  cleanup();
  handleGoogleCallback.mockReset();
});

describe('AuthPage Google callback', () => {
  it('sends the Google code once, even though the page renders more than once', async () => {
    handleGoogleCallback.mockResolvedValue(undefined);

    const view = renderAt('/auth/callback?code=abc&state=xyz');
    await waitFor(() => expect(view.getByText('lists page')).toBeTruthy());

    expect(handleGoogleCallback).toHaveBeenCalledTimes(1);
    expect(handleGoogleCallback).toHaveBeenCalledWith('abc', 'xyz');
  });

  it('goes back to the sign-in page when sign-in fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    handleGoogleCallback.mockRejectedValue(new Error('Invalid state parameter'));

    const view = renderAt('/auth/callback?code=abc&state=xyz');
    await waitFor(() => expect(view.getByText('Welcome back')).toBeTruthy());

    expect(handleGoogleCallback).toHaveBeenCalledTimes(1);
  });

  it('does not call the backend when Google returns an error', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});

    const view = renderAt('/auth/callback?error=access_denied');
    await waitFor(() => expect(view.getByText('Welcome back')).toBeTruthy());

    expect(handleGoogleCallback).not.toHaveBeenCalled();
  });
});
