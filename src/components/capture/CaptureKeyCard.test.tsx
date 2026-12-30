import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor, within } from '@testing-library/react';
import { API_URL, LOGIN_TOKEN, fakeCaptureServer } from '../../test/captureServer';
import { saysCopied, setClipboard } from '../../test/clipboard';
import { CaptureKeyCard } from './CaptureKeyCard';

vi.hoisted(() => {
  vi.stubEnv('VITE_API_URL', 'http://api.test/api');
});

const KEY = 'gck_secret_1';
const USED = '2026-06-15T12:00:00.000Z';

type View = ReturnType<typeof render>;

/** The key may be shown as text or in a read-only field. */
const shows = (view: View, key: string) =>
  view.container.textContent!.includes(key) ||
  [...view.container.querySelectorAll('input, textarea')].some(field => (field as HTMLInputElement).value === key);

const press = async (view: View, name: string) => fireEvent.click(await view.findByRole('button', { name }));

// jsdom does not implement showModal, so the dialog counts as hidden.
const dialog = (view: View) => within(view.container.querySelector('dialog')!);
const dialogButton = (view: View, name: RegExp) => dialog(view).getByRole('button', { name, hidden: true });
const dialogIsClosed = (view: View) => waitFor(() => expect(view.container.querySelector('dialog')).toBeNull());

const createKey = async (view: View) => {
  await press(view, 'Create key');
  await waitFor(() => expect(shows(view, KEY)).toBe(true));
};

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  setClipboard(undefined);
  sessionStorage.clear();
});

describe('CaptureKeyCard loading and status', () => {
  it('shows that it is loading and offers no action yet', () => {
    fakeCaptureServer().fetchMock.mockImplementation(() => new Promise<Response>(() => {}));
    const view = render(<CaptureKeyCard />);

    expect(view.getAllByRole('status').map(status => status.textContent).join(' ')).toMatch(/loading/i);
    expect(view.queryByRole('button', { name: /create key|replace key|revoke key/i })).toBeNull();
  });

  it('offers to create a key when there is none', async () => {
    fakeCaptureServer();
    const view = render(<CaptureKeyCard />);

    expect(await view.findByRole('button', { name: 'Create key' })).toBeTruthy();
    expect(view.queryByRole('button', { name: 'Replace key' })).toBeNull();
    expect(view.queryByRole('button', { name: 'Revoke key' })).toBeNull();
    expect(view.queryByRole('button', { name: 'Copy key' })).toBeNull();
  });

  it('offers to replace or revoke an existing key, without showing it', async () => {
    fakeCaptureServer({ exists: true });
    const view = render(<CaptureKeyCard />);

    expect(await view.findByRole('button', { name: 'Replace key' })).toBeTruthy();
    expect(view.getByRole('button', { name: 'Revoke key' })).toBeTruthy();
    expect(view.queryByRole('button', { name: 'Create key' })).toBeNull();
    expect(view.queryByRole('button', { name: 'Copy key' })).toBeNull();
    expect(shows(view, 'gck_')).toBe(false);
  });

  it.each([false, true])('shows the intake URL (key exists: %s)', async exists => {
    fakeCaptureServer({ exists });
    const view = render(<CaptureKeyCard />);
    await view.findByRole('button', { name: exists ? 'Replace key' : 'Create key' });

    expect(view.container.textContent).toContain(`${API_URL}/captures`);
  });

  it('says there was no contact by a key that has not been used', async () => {
    fakeCaptureServer({ exists: true });
    const view = render(<CaptureKeyCard />);
    await view.findByRole('button', { name: 'Replace key' });

    expect(view.container.textContent).toMatch(/last contact:\s*never/i);
  });

  it('shows when the key was last used, as "last contact"', async () => {
    fakeCaptureServer({ exists: true, lastUsedAt: USED });
    const view = render(<CaptureKeyCard />);
    await view.findByRole('button', { name: 'Replace key' });

    expect(view.container.textContent).not.toMatch(/last contact:\s*never|last received/i);
    const time = view.container.querySelector(`time[datetime="${USED}"]`);
    expect(time?.textContent).toContain('2026');
    expect(time?.parentElement?.textContent).toMatch(/last contact/i);
  });

  it('says the status failed to load, offers no key action, and can retry', async () => {
    const server = fakeCaptureServer({ exists: true });
    server.fail('GET');
    const view = render(<CaptureKeyCard />);

    expect(await view.findByRole('alert')).toBeTruthy();
    // Offering "Create key" here would silently replace a working key.
    expect(view.queryByRole('button', { name: /create key|replace key|revoke key/i })).toBeNull();

    server.recover('GET');
    await press(view, 'Try again');
    expect(await view.findByRole('button', { name: 'Replace key' })).toBeTruthy();
    expect(view.queryByRole('alert')).toBeNull();
  });
});

describe('CaptureKeyCard create and copy', () => {
  it('creates a key only when asked, without a confirmation, and shows it once', async () => {
    const server = fakeCaptureServer();
    const view = render(<CaptureKeyCard />);
    await view.findByRole('button', { name: 'Create key' });
    expect(server.sent('POST')).toHaveLength(0);

    await createKey(view);

    expect(server.sent('POST')).toHaveLength(1);
    expect(view.container.querySelector('dialog')).toBeNull();
    expect(view.container.textContent).toMatch(/shown (only )?once/i);
    expect(await view.findByRole('button', { name: 'Replace key' })).toBeTruthy();
    expect(view.getByRole('button', { name: 'Revoke key' })).toBeTruthy();
  });

  it('sends every request with the login token', async () => {
    const server = fakeCaptureServer();
    const view = render(<CaptureKeyCard />);
    await createKey(view);

    for (const request of server.requests) {
      expect(request.headers.Authorization).toBe(`Bearer ${LOGIN_TOKEN}`);
    }
  });

  it('does not send a second request while one is running', async () => {
    const server = fakeCaptureServer();
    const view = render(<CaptureKeyCard />);
    const button = await view.findByRole('button', { name: 'Create key' });
    server.fetchMock.mockClear();
    server.fetchMock.mockImplementation(() => new Promise<Response>(() => {}));

    fireEvent.click(button);
    fireEvent.click(button);

    expect(server.fetchMock).toHaveBeenCalledTimes(1);
    expect((button as HTMLButtonElement).disabled).toBe(true);
  });

  it('says when a key could not be created, and lets the user try again', async () => {
    const server = fakeCaptureServer();
    server.fail('POST');
    const view = render(<CaptureKeyCard />);
    await press(view, 'Create key');

    expect(await view.findByRole('alert')).toBeTruthy();
    expect(view.queryByRole('button', { name: 'Copy key' })).toBeNull();

    server.recover('POST');
    await createKey(view);
    expect(view.queryByRole('alert')).toBeNull();
  });

  it('copies the key and says so', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    setClipboard({ writeText });
    fakeCaptureServer();
    const view = render(<CaptureKeyCard />);
    await createKey(view);
    await press(view, 'Copy key');

    await waitFor(() => expect(saysCopied(view)).toBe(true));
    expect(writeText).toHaveBeenCalledWith(KEY);
  });

  it.each([
    ['is refused', { writeText: () => Promise.reject(new Error('denied')) }],
    ['is not available', undefined],
  ])('says when copying %s, and keeps the key on screen', async (_case, clipboard) => {
    setClipboard(clipboard);
    fakeCaptureServer();
    const view = render(<CaptureKeyCard />);
    await createKey(view);
    await press(view, 'Copy key');

    expect((await view.findByRole('alert')).textContent).toMatch(/cop/i);
    expect(saysCopied(view)).toBe(false);
    expect(shows(view, KEY)).toBe(true);
  });
});

describe('CaptureKeyCard keeps the key private', () => {
  it('never puts the key in storage, the URL, the console or a later request', async () => {
    const logs = (['log', 'info', 'warn', 'error', 'debug'] as const).map(level =>
      vi.spyOn(console, level).mockImplementation(() => {})
    );
    setClipboard({ writeText: () => Promise.reject(new Error('denied')) });
    const server = fakeCaptureServer();
    const view = render(<CaptureKeyCard />);
    await createKey(view);
    await press(view, 'Copy key');
    await view.findByRole('alert');
    await press(view, 'Revoke key');
    fireEvent.click(dialogButton(view, /revoke/i));
    await dialogIsClosed(view);

    const leaked = JSON.stringify([
      server.writes,
      server.requests,
      Object.entries(sessionStorage),
      window.location.href,
      window.history.state,
      document.cookie,
      logs.flatMap(spy => spy.mock.calls.map(call => call.map(String))),
    ]);
    expect(leaked).not.toContain('gck_secret');
  });

  it('cannot show the key again after the card is closed', async () => {
    fakeCaptureServer();
    const first = render(<CaptureKeyCard />);
    await createKey(first);
    first.unmount();

    const second = render(<CaptureKeyCard />);
    await second.findByRole('button', { name: 'Replace key' });

    expect(shows(second, KEY)).toBe(false);
  });
});

describe('CaptureKeyCard replace', () => {
  it('asks first, saying the phone will stop sending', async () => {
    const server = fakeCaptureServer({ exists: true });
    const view = render(<CaptureKeyCard />);
    await press(view, 'Replace key');

    expect(view.container.querySelector('dialog')!.textContent).toMatch(/phone will stop sending/i);
    expect(server.sent('POST')).toHaveLength(0);

    fireEvent.click(dialogButton(view, /^cancel$/i));
    await dialogIsClosed(view);
    expect(server.sent('POST')).toHaveLength(0);
  });

  it('shows the new key once confirmed, and resets "last contact"', async () => {
    const server = fakeCaptureServer({ exists: true, lastUsedAt: USED });
    const view = render(<CaptureKeyCard />);
    await press(view, 'Replace key');
    fireEvent.click(dialogButton(view, /replace/i));

    await dialogIsClosed(view);
    expect(shows(view, KEY)).toBe(true);
    expect(server.sent('POST')).toHaveLength(1);
    expect(view.container.textContent).toMatch(/last contact:\s*never/i);
  });

  it('replaces the key on screen and forgets that the old one was copied', async () => {
    setClipboard({ writeText: () => Promise.resolve() });
    fakeCaptureServer();
    const view = render(<CaptureKeyCard />);
    await createKey(view);
    await press(view, 'Copy key');
    await waitFor(() => expect(saysCopied(view)).toBe(true));

    await press(view, 'Replace key');
    fireEvent.click(dialogButton(view, /replace/i));
    await dialogIsClosed(view);

    expect(shows(view, 'gck_secret_2')).toBe(true);
    expect(shows(view, KEY)).toBe(false);
    expect(saysCopied(view)).toBe(false);
  });

  it('stays open and says why when replacing fails', async () => {
    const server = fakeCaptureServer({ exists: true, lastUsedAt: USED });
    server.fail('POST');
    const view = render(<CaptureKeyCard />);
    await press(view, 'Replace key');
    fireEvent.click(dialogButton(view, /replace/i));

    await waitFor(() => expect(dialog(view).getByRole('alert', { hidden: true })).toBeTruthy());
    expect(view.container.querySelector(`time[datetime="${USED}"]`)).not.toBeNull();
    expect(shows(view, 'gck_')).toBe(false);
  });
});

describe('CaptureKeyCard revoke', () => {
  it('asks first, saying the phone will stop sending', async () => {
    const server = fakeCaptureServer({ exists: true });
    const view = render(<CaptureKeyCard />);
    await press(view, 'Revoke key');

    expect(view.container.querySelector('dialog')!.textContent).toMatch(/phone will stop sending/i);
    fireEvent.click(dialogButton(view, /^cancel$/i));
    await dialogIsClosed(view);
    expect(server.sent('DELETE')).toHaveLength(0);
  });

  it('revokes once confirmed and removes the key from the screen', async () => {
    const server = fakeCaptureServer();
    const view = render(<CaptureKeyCard />);
    await createKey(view);
    await press(view, 'Revoke key');
    fireEvent.click(dialogButton(view, /revoke/i));

    await dialogIsClosed(view);
    expect(server.sent('DELETE')).toHaveLength(1);
    expect(await view.findByRole('button', { name: 'Create key' })).toBeTruthy();
    expect(view.queryByRole('button', { name: 'Revoke key' })).toBeNull();
    expect(shows(view, KEY)).toBe(false);
  });

  it('keeps the key and says why when revoking fails', async () => {
    const server = fakeCaptureServer({ exists: true });
    server.fail('DELETE');
    const view = render(<CaptureKeyCard />);
    await press(view, 'Revoke key');
    fireEvent.click(dialogButton(view, /revoke/i));

    await waitFor(() => expect(dialog(view).getByRole('alert', { hidden: true })).toBeTruthy());
    fireEvent.click(dialogButton(view, /^cancel$/i));
    expect(view.getByRole('button', { name: 'Replace key' })).toBeTruthy();
    expect(view.queryByRole('button', { name: 'Create key' })).toBeNull();
  });
});

describe('CaptureKeyCard setup guide', () => {
  const guide = (view: View) => view.container.querySelector('ol');
  const timesShown = (view: View, value: string) => view.container.textContent!.split(value).length - 1;

  it.each([false, true])('includes the iPhone steps and shows the URL once (key exists: %s)', async exists => {
    fakeCaptureServer({ exists });
    const view = render(<CaptureKeyCard />);
    await view.findByRole('button', { name: exists ? 'Replace key' : 'Create key' });

    expect(guide(view)).not.toBeNull();
    expect(view.getByRole('button', { name: 'Copy URL' })).toBeTruthy();
    expect(timesShown(view, `${API_URL}/captures`)).toBe(1);
  });

  it('never puts a new key into the guide or what it copies', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    setClipboard({ writeText });
    fakeCaptureServer();
    const view = render(<CaptureKeyCard />);
    await createKey(view);
    await press(view, 'Copy URL');
    await press(view, 'Copy header');

    await waitFor(() => expect(writeText).toHaveBeenCalledTimes(2));
    expect(writeText.mock.calls).toEqual([[`${API_URL}/captures`], ['Authorization: Bearer <key>']]);
    expect(guide(view)!.textContent).not.toContain(KEY);
    expect(view.container.querySelector('pre')!.textContent).not.toContain(KEY);
  });
});
