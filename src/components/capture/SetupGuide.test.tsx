import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import { saysCopied, setClipboard } from '../../test/clipboard';
import { API_URL, fakeCaptureServer } from '../../test/captureServer';
import { SetupGuide } from './SetupGuide';

vi.hoisted(() => {
  vi.stubEnv('VITE_API_URL', 'http://api.test/api');
});

const URL_TEXT = `${API_URL}/captures`;
const HEADER_NAME = 'Authorization';
const HEADER_VALUE = 'Bearer <key>';

let server: ReturnType<typeof fakeCaptureServer>;

beforeEach(() => {
  server = fakeCaptureServer();
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  setClipboard(undefined);
});

const show = () => render(<SetupGuide />);
const text = () => show().container.textContent!;
const steps = () => [...show().container.querySelectorAll('ol > li')].map(step => step.textContent!);
const stepsAbout = (topic: RegExp) => steps().filter(step => topic.test(step));
/** The text of each element, to tell a value shown on its own from one inside a sentence. */
const shownAlone = (container: HTMLElement) =>
  [...container.querySelectorAll('*')].map(element => element.textContent!.trim());
const example = () => show().container.querySelector('pre')!.textContent!;

describe('SetupGuide steps', () => {
  it('gives numbered steps for iPhone', () => {
    const view = show();
    const list = view.container.querySelector('ol')!;

    // Tailwind removes list numbers unless they are asked for.
    expect(list.className).toContain('list-decimal');
    expect(list.querySelectorAll(':scope > li').length).toBeGreaterThanOrEqual(4);
    expect(view.container.textContent).toMatch(/iPhone/);
  });

  it('has no Android guide', () => {
    expect(text()).not.toMatch(/android/i);
  });

  it('marks every unconfirmed Shortcuts name "check on your phone"', () => {
    const unconfirmed = stepsAbout(/\bTransaction\b|\bWallet\b|Get Contents of URL|Current Date|Format Date|Request Body/);

    expect(stepsAbout(/\bTransaction\b|\bWallet\b/).length).toBeGreaterThan(0);
    for (const step of unconfirmed) expect(step).toMatch(/check on your phone/i);
  });

  it('says to send a fixed text, so a payment with no amount or merchant is still recorded', () => {
    expect(stepsAbout(/Apple Pay payment/).join(' ')).toMatch(/\btext\b/i);
  });

  it('says to send the current date and time, with seconds and the offset', () => {
    const step = stepsAbout(/occurredAt/).join(' ');

    expect(step).toMatch(/current date/i);
    expect(step).toMatch(/seconds/i);
    expect(step).toMatch(/offset|time ?zone/i);
    expect(step).toMatch(/check on your phone/i);
  });

  it('says how to test the setup, using "last contact"', () => {
    expect(stepsAbout(/last contact/i).join(' ')).toMatch(/test/i);
    expect(text()).not.toMatch(/last received/i);
  });

  it('says the test is saved as a payment to ignore, before reloading', () => {
    const step = stepsAbout(/last contact/i).join(' ');

    expect(step).toMatch(/check on your phone/i);
    expect(step).toMatch(/saved[\s\S]*payment waiting for (your )?review/i);
    expect(step).toMatch(/ignore[\s\S]*reload/i);
  });
});

describe('SetupGuide request details', () => {
  it('shows the intake URL and the method', () => {
    const content = text();

    expect(content).toContain(URL_TEXT);
    expect(content).toMatch(/\bPOST\b/);
  });

  // Shortcuts asks for a header's name and its value in two separate fields.
  it('shows the header name and its value separately', () => {
    const { container } = show();

    expect(shownAlone(container)).toContain(HEADER_NAME);
    expect(shownAlone(container)).toContain(HEADER_VALUE);
    expect(container.textContent).not.toContain(`${HEADER_NAME}: Bearer`);
  });

  it('shows a JSON example with the fields the intake accepts, and no event id', () => {
    const body = JSON.parse(example());

    expect(Object.keys(body).sort()).toEqual(['amount', 'merchant', 'occurredAt', 'text']);
    expect(body.text).toBe('Apple Pay payment');
    expect(text()).not.toMatch(/event ?id/i);
  });

  it('has no date or time that would be accepted if copied', () => {
    const { occurredAt } = JSON.parse(example());

    expect(Number.isNaN(Date.parse(occurredAt))).toBe(true);
    // An offset such as -04:00 may be shown; a date or a time of day may not.
    expect(text()).not.toMatch(/\d{4}-\d{2}-\d{2}|T\d{2}:\d{2}/);
  });
});

describe('SetupGuide warnings', () => {
  it.each([
    ['declined payments may appear', /declined[\s\S]{0,60}(appear|show)/i],
    ['declined payments can be ignored', /declined[\s\S]{0,100}ignore/i],
    ['some payments may be missed', /payments?[^.]{0,30}(may|might|can) be missed/i],
    ['automated payments are not captured', /automat(ed|ic)[^.]{0,40}(not|never) (be )?(captured|recorded)/i],
    ['adding expenses by hand stays', /manual|by hand/i],
    ['the key never goes in the URL', /never[^.]{0,40}key[^.]{0,40}(URL|address|link)/i],
  ])('says %s', (_statement, wording) => {
    expect(text()).toMatch(wording);
  });
});

describe('SetupGuide copying', () => {
  it.each([
    ['Copy URL', URL_TEXT],
    ['Copy header', HEADER_VALUE],
  ])('"%s" copies exactly that and says so', async (button, copied) => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    setClipboard({ writeText });
    const view = show();
    expect(saysCopied(view)).toBe(false);

    fireEvent.click(view.getByRole('button', { name: button }));

    await waitFor(() => expect(saysCopied(view)).toBe(true));
    expect(writeText).toHaveBeenCalledTimes(1);
    expect(writeText).toHaveBeenCalledWith(copied);
  });

  it.each([
    ['Copy URL', 'is refused', { writeText: () => Promise.reject(new Error('denied')) }],
    ['Copy URL', 'is not available', undefined],
    ['Copy header', 'is refused', { writeText: () => Promise.reject(new Error('denied')) }],
    ['Copy header', 'is not available', undefined],
  ])('"%s" says when copying %s', async (button, _case, clipboard) => {
    setClipboard(clipboard);
    const view = show();

    fireEvent.click(view.getByRole('button', { name: button }));

    expect((await view.findByRole('alert')).textContent).toMatch(/cop/i);
    expect(saysCopied(view)).toBe(false);
    expect(view.container.textContent).toContain(URL_TEXT);
    expect(shownAlone(view.container)).toContain(HEADER_VALUE);
  });
});

describe('SetupGuide is instructions only', () => {
  it('asks the server for nothing and stores nothing', () => {
    show();

    expect(server.requests).toHaveLength(0);
    expect(server.writes).toHaveLength(0);
  });
});
