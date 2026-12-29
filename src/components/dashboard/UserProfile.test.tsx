import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { UserProfile } from './UserProfile';

const requestLogout = vi.fn();

vi.mock('../../hooks/useAuth', () => ({
  useAuth: () => ({ user: { _id: 'u1', name: 'Ana', email: 'ana@example.com' } }),
}));
vi.mock('../../hooks/useLogout', () => ({
  useLogout: () => ({ requestLogout, logoutDialog: null }),
}));

beforeEach(() => {
  vi.stubGlobal('localStorage', { getItem: () => 'login-token' });
  vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, status: 200, json: async () => ({ exists: false }) })));
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  vi.unstubAllGlobals();
});

describe('UserProfile', () => {
  it('shows who is signed in', () => {
    const view = render(<UserProfile />);

    expect(view.getByText('Ana')).toBeTruthy();
    expect(view.getByText('ana@example.com')).toBeTruthy();
  });

  it('asks to log out from its button', () => {
    const view = render(<UserProfile />);
    fireEvent.click(view.getByRole('button', { name: 'Log out' }));

    expect(requestLogout).toHaveBeenCalledTimes(1);
  });
});

describe('UserProfile capture key', () => {
  it('includes the capture key card next to the account details', async () => {
    const view = render(<UserProfile />);

    expect(view.getByRole('heading', { name: /capture/i })).toBeTruthy();
    expect(await view.findByRole('button', { name: 'Create key' })).toBeTruthy();
    expect(view.getByText('ana@example.com')).toBeTruthy();
  });
});
