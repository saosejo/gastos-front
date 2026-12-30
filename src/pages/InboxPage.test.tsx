import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { Layout } from '../components/layout/Layout';
import { capture, expenseList, fakeInboxServer } from '../test/inboxServer';
import { LOGIN_TOKEN } from '../test/fakeBrowser';
import { formatMoney } from '../utils/money';
import { InboxPage } from './InboxPage';

vi.hoisted(() => {
  vi.stubEnv('VITE_API_URL', 'http://api.test/api');
});

const household = expenseList('l1', 'Household', [
  { _id: 'c1', name: 'Food', budget: 100 },
  { _id: 'c2', name: 'Fun', budget: 50 },
]);
const trip = expenseList('l2', 'Trip', [{ _id: 'c3', name: 'Fuel', budget: 80 }]);
const lists = [household, trip];

beforeEach(() => {
  vi.stubEnv('TZ', 'America/Toronto');
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.stubEnv('VITE_API_URL', 'http://api.test/api');
});

/** The page inside the real app shell, so the nav count is checked with it. */
const open = (at = '/inbox') => {
  const view = render(
    <MemoryRouter initialEntries={[at]}>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/inbox" element={<InboxPage />} />
          <Route path="/lists" element={<p>Lists screen</p>} />
          <Route path="/profile" element={<p>Profile screen</p>} />
        </Route>
      </Routes>
    </MemoryRouter>
  );
  return view;
};

type View = ReturnType<typeof open>;

const main = (view: View) => within(view.getByRole('main'));
const items = (view: View) => main(view).queryAllByRole('listitem');
// The first render of a run can take longer than waitFor's default second.
const SLOW = { timeout: 4000 };
const findItems = async (view: View, count: number) => {
  await waitFor(() => expect(items(view)).toHaveLength(count), SLOW);
  return items(view);
};
const navLink = (view: View, name: RegExp) => within(view.getByRole('navigation')).getByRole('link', { name });
const navCount = (view: View) => navLink(view, /inbox/i).textContent!.match(/\d+/)?.[0];
const says = (view: View, text: RegExp) => text.test(view.container.textContent!);

// jsdom does not implement showModal, so a dialog counts as hidden.
const dialogElement = (view: View) => view.container.querySelector('dialog');
const dialog = (view: View) => within(dialogElement(view)!);
const dialogButton = (view: View, name: RegExp | string) => dialog(view).getByRole('button', { name, hidden: true });
const dialogAlert = (view: View) => dialog(view).queryByRole('alert', { hidden: true });
const dialogClosed = (view: View) => waitFor(() => expect(dialogElement(view)).toBeNull());

const field = (view: View, label: string) => dialog(view).getByLabelText(label) as HTMLInputElement;
const type = (view: View, label: string, value: string) => fireEvent.change(field(view, label), { target: { value } });
const options = (view: View, label: string) =>
  [...(dialog(view).getByLabelText(label) as HTMLSelectElement).options].map(option => option.textContent);

const press = (item: HTMLElement, name: RegExp) => fireEvent.click(within(item).getByRole('button', { name }));

const openAdd = async (view: View, index = 0) => {
  await waitFor(() => expect(items(view).length).toBeGreaterThan(index), SLOW);
  press(items(view)[index], /^add\b/i);
  expect(dialogElement(view)).not.toBeNull();
};

const chooseList = async (view: View, name: string) => {
  const select = () => dialog(view).getByLabelText('List') as HTMLSelectElement;
  await waitFor(() => expect(options(view, 'List')).toContain(name));
  const option = [...select().options].find(candidate => candidate.textContent === name)!;
  fireEvent.change(select(), { target: { value: option.value } });
};

const addTo = async (view: View, list = 'Household') => {
  await openAdd(view);
  await chooseList(view, list);
};

const save = (view: View) => fireEvent.click(dialogButton(view, 'Add expense'));

const openIgnore = async (view: View) => {
  const [item] = await waitFor(() => {
    expect(items(view).length).toBeGreaterThan(0);
    return items(view);
  }, SLOW);
  press(item, /^ignore/i);
};

const comeBack = () => {
  fireEvent(document, new Event('visibilitychange'));
  fireEvent.focus(window);
};

describe('inbox items', () => {
  it('shows the merchant, amount, date and raw text', async () => {
    fakeInboxServer({ captures: [capture({ text: 'Paid 12.50 at COSTCO #4' })] });
    const [item] = await findItems(open(), 1);

    expect(item.textContent).toContain('Costco');
    expect(item.textContent).toContain(formatMoney(12.5));
    expect(item.textContent).toContain('Paid 12.50 at COSTCO #4');
    expect(item.textContent).toMatch(/Dec(ember)?\s*20(?!\d)/);
  });

  it('keeps the order of the server, newest first', async () => {
    fakeInboxServer({ captures: [capture({ _id: 'p2', merchant: 'Bakery' }), capture({ _id: 'p1', merchant: 'Cinema', occurredOn: '2026-12-25' })] });
    const [first, second] = await findItems(open(), 2);

    expect(first.textContent).toContain('Bakery');
    expect(second.textContent).toContain('Cinema');
  });

  it('copes with no amount and no merchant', async () => {
    fakeInboxServer({ captures: [capture({ amount: null, merchant: null, text: 'Card used' })] });
    const [item] = await findItems(open(), 1);

    expect(item.textContent).toContain('Card used');
    expect(item.textContent).not.toMatch(/null|NaN|undefined/);
    expect(item.textContent).not.toContain(formatMoney(0));
  });

  it('shows raw text as text, never as markup', async () => {
    const text = '<img src=x onerror=alert(1)>';
    fakeInboxServer({ captures: [capture({ text })] });
    const view = open();
    const [item] = await findItems(view, 1);

    expect(item.textContent).toContain(text);
    expect(view.container.querySelector('img')).toBeNull();
  });

  it('marks only a likely duplicate', async () => {
    fakeInboxServer({ captures: [capture({ possibleDuplicate: true }), capture({ _id: 'p2' })] });
    const [flagged, plain] = await findItems(open(), 2);

    expect(flagged.textContent).toMatch(/possible duplicate/i);
    expect(plain.textContent).not.toMatch(/possible duplicate/i);
  });

  it('says how many times a payment was received again', async () => {
    fakeInboxServer({ captures: [capture({ duplicateCount: 3 }), capture({ _id: 'p2', duplicateCount: 1 }), capture({ _id: 'p3' })] });
    const [thrice, once, never] = await findItems(open(), 3);

    expect(thrice.textContent).toMatch(/received again 3 times/i);
    expect(once.textContent).toMatch(/received again (1 time(?!s)|once)/i);
    expect(never.textContent).not.toMatch(/received again/i);
  });

  it('reads the captures with the login token', async () => {
    const server = fakeInboxServer({ captures: [capture()] });
    await findItems(open(), 1);

    expect(server.sent('captures')[0].authorization).toBe(`Bearer ${LOGIN_TOKEN}`);
  });
});

describe('inbox states', () => {
  it('says it is loading, not that there is nothing', async () => {
    fakeInboxServer().fail('captures', 'hang');
    const view = open();

    await waitFor(() => expect(main(view).queryAllByRole('status').some(status => /loading/i.test(status.textContent!))).toBe(true));
    expect(says(view, /nothing to review|no (new |pending )?(payments|captures)/i)).toBe(false);
  });

  it('says when there is nothing to review', async () => {
    fakeInboxServer();
    const view = open();

    await waitFor(() => expect(says(view, /nothing to review|no (new |pending )?(payments|captures)/i)).toBe(true));
    expect(items(view)).toHaveLength(0);
  });

  it.each([500, 'offline'] as const)('reports a failed load (%s) and can try again', async fault => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const server = fakeInboxServer({ captures: [capture()] });
    server.fail('captures', fault);
    const view = open();

    await waitFor(() => expect(main(view).getByRole('alert').textContent).toBeTruthy());
    expect(says(view, /nothing to review|no (new |pending )?(payments|captures)/i)).toBe(false);

    server.recover('captures');
    fireEvent.click(main(view).getByRole('button', { name: /try again/i }));

    await findItems(view, 1);
    expect(main(view).queryByRole('alert')).toBeNull();
  });
});

describe('adding a capture to a list', () => {
  it('preselects no list and adds nothing until one is chosen', async () => {
    const server = fakeInboxServer({ captures: [capture()], lists });
    const view = open();
    await openAdd(view);
    await waitFor(() => expect(options(view, 'List')).toContain('Household'));

    expect(field(view, 'List').value).toBe('');
    expect(dialog(view).queryByLabelText('Amount')).toBeNull();
    expect(server.sent('accept')).toHaveLength(0);
  });

  it('does not preselect the only list', async () => {
    fakeInboxServer({ captures: [capture()], lists: [household] });
    const view = open();
    await openAdd(view);
    await waitFor(() => expect(options(view, 'List')).toContain('Household'));

    expect(field(view, 'List').value).toBe('');
  });

  it('fills the form from the capture', async () => {
    fakeInboxServer({ captures: [capture()], lists });
    const view = open();
    await addTo(view);

    expect(field(view, 'Amount').value).toBe('12.5');
    expect(field(view, 'Description').value).toBe('Costco');
    expect(field(view, 'Date').value).toBe('2026-12-20');
  });

  it('leaves the amount and description empty when the capture has none', async () => {
    const server = fakeInboxServer({ captures: [capture({ amount: null, merchant: null })], lists });
    const view = open();
    await addTo(view);

    expect(field(view, 'Amount').value).toBe('');
    expect(field(view, 'Description').value).toBe('');

    save(view);
    await waitFor(() => expect(dialogAlert(view)?.textContent).toMatch(/amount/i));
    expect(server.sent('accept')).toHaveLength(0);
  });

  it.each([
    ['the day the sender gave', { occurredOn: '2026-12-18', occurredAt: '2026-12-20T17:00:00.000Z' }, '2026-12-18'],
    ['the local day of the payment time', { occurredOn: null, occurredAt: '2027-01-01T02:30:00.000Z' }, '2026-12-31'],
    ['the local day it was received', { occurredOn: null, occurredAt: null, receivedAt: '2026-12-25T03:00:00.000Z' }, '2026-12-24'],
  ])('dates the expense on %s', async (_, fields, date) => {
    fakeInboxServer({ captures: [capture(fields)], lists });
    const view = open();
    await addTo(view);

    expect(field(view, 'Date').value).toBe(date);
  });

  it('sends exactly what the form shows to the accept route', async () => {
    const server = fakeInboxServer({ captures: [capture({ _id: 'p9' })], lists });
    const view = open();
    await addTo(view);
    type(view, 'Amount', '14.25');
    type(view, 'Description', 'Groceries');
    type(view, 'Category', 'Fun');
    type(view, 'Date', '2026-12-21');
    save(view);
    await dialogClosed(view);

    expect(server.sent('accept')).toHaveLength(1);
    expect(server.sent('accept')[0]).toMatchObject({ id: 'p9', authorization: `Bearer ${LOGIN_TOKEN}` });
    expect(server.sent('accept')[0].body).toEqual({
      listId: 'l1',
      category: { name: 'Fun' },
      amount: 14.25,
      description: 'Groceries',
      date: '2026-12-21',
    });
  });

  it('removes the item, says it was added and updates the count', async () => {
    fakeInboxServer({ captures: [capture(), capture({ _id: 'p2', merchant: 'Bakery' })], lists });
    const view = open();
    await findItems(view, 2);
    await waitFor(() => expect(navCount(view)).toBe('2'));
    await addTo(view);
    save(view);

    const [left] = await findItems(view, 1);
    expect(left.textContent).toContain('Bakery');
    await dialogClosed(view);
    await waitFor(() => expect(navCount(view)).toBe('1'));
    expect(says(view, /added/i)).toBe(true);
  });

  it('keeps the typed values when the list changes, and uses a category of the new list', async () => {
    const server = fakeInboxServer({ captures: [capture()], lists });
    const view = open();
    await addTo(view);
    type(view, 'Amount', '30');
    type(view, 'Description', 'Gas');
    type(view, 'Date', '2026-12-22');

    await chooseList(view, 'Trip');

    expect(field(view, 'Amount').value).toBe('30');
    expect(field(view, 'Description').value).toBe('Gas');
    expect(field(view, 'Date').value).toBe('2026-12-22');
    expect(options(view, 'Category')).toEqual(['Fuel']);

    save(view);
    await dialogClosed(view);
    expect(server.sent('accept')[0].body).toEqual({
      listId: 'l2', category: { name: 'Fuel' }, amount: 30, description: 'Gas', date: '2026-12-22',
    });
  });

  it('starts over for another item', async () => {
    fakeInboxServer({ captures: [capture(), capture({ _id: 'p2', merchant: 'Bakery', amount: 4 })], lists });
    const view = open();
    await addTo(view);
    type(view, 'Description', 'Typed for the first one');
    fireEvent.click(dialogButton(view, 'Close'));
    await dialogClosed(view);

    await openAdd(view, 1);
    expect(field(view, 'List').value).toBe('');
    await chooseList(view, 'Household');
    expect(field(view, 'Description').value).toBe('Bakery');
    expect(field(view, 'Amount').value).toBe('4');
  });

  it('sends one request while saving', async () => {
    const server = fakeInboxServer({ captures: [capture()], lists });
    server.fail('accept', 'hang');
    const view = open();
    await addTo(view);
    const button = dialogButton(view, 'Add expense') as HTMLButtonElement;
    fireEvent.click(button);
    await waitFor(() => expect(button.disabled).toBe(true));
    fireEvent.click(button);

    expect(server.sent('accept')).toHaveLength(1);
  });

  it.each([400, 403, 500, 'offline'] as const)('keeps the form and the item when accepting fails (%s)', async fault => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const server = fakeInboxServer({ captures: [capture()], lists });
    server.fail('accept', fault);
    const view = open();
    await addTo(view);
    type(view, 'Description', 'Groceries');
    save(view);

    await waitFor(() => expect(dialogAlert(view)?.textContent).toBeTruthy());
    expect(field(view, 'Description').value).toBe('Groceries');
    expect(items(view)).toHaveLength(1);
    expect(says(view, /already (been )?handled/i)).toBe(false);
  });

  it.each([409, 404])('refreshes and says it was already handled on %s', async status => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const server = fakeInboxServer({ captures: [capture(), capture({ _id: 'p2', merchant: 'Bakery' })], lists });
    server.fail('accept', status);
    const view = open();
    await addTo(view);
    server.remove('p1');
    const loads = server.sent('captures').length;
    save(view);

    await waitFor(() => expect(says(view, /already (been )?handled/i)).toBe(true));
    await findItems(view, 1);
    await dialogClosed(view);
    expect(server.sent('captures').length).toBeGreaterThan(loads);
    await waitFor(() => expect(navCount(view)).toBe('1'));
  });
});

describe('lists and categories', () => {
  it('says to create a list when there is none', async () => {
    const server = fakeInboxServer({ captures: [capture()] });
    const view = open();
    await openAdd(view);

    await waitFor(() => expect(dialogElement(view)!.textContent).toMatch(/no lists|create a list/i));
    expect(dialog(view).queryByLabelText('Amount')).toBeNull();
    expect(server.sent('accept')).toHaveLength(0);
  });

  it('reports lists that could not be loaded, without saying there are none', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const server = fakeInboxServer({ captures: [capture()], lists });
    server.fail('lists', 500);
    const view = open();
    await findItems(view, 1);
    press(items(view)[0], /^add\b/i);

    await waitFor(() => expect(view.queryAllByRole('alert', { hidden: true }).length).toBeGreaterThan(0));
    expect(says(view, /no lists|create a list/i)).toBe(false);
  });

  it('explains a list with no categories and adds nothing', async () => {
    const server = fakeInboxServer({ captures: [capture()], lists: [expenseList('l3', 'Empty', []), household] });
    const view = open();
    await addTo(view, 'Empty');
    const submit = dialog(view).queryByRole('button', { name: 'Add expense', hidden: true });
    if (submit) fireEvent.click(submit);

    await waitFor(() => expect(dialogElement(view)!.textContent).toMatch(/add a category|no categories/i));
    expect(server.sent('accept')).toHaveLength(0);

    await chooseList(view, 'Household');
    save(view);
    await dialogClosed(view);
    expect(server.sent('accept')[0].body).toMatchObject({ listId: 'l1', category: { name: 'Food' } });
  });

  const seasonal = expenseList('l4', 'Seasonal', [
    { _id: 'a', name: 'Food', budget: 0 },
    { _id: 'b', name: 'Old', budget: 0, removedFrom: '2026-12-01T00:00:00.000Z' },
    { _id: 'c', name: 'Gifts', budget: 0, removedFrom: '2027-01-01T00:00:00.000Z' },
  ]);

  it('offers the categories active on the date of the expense', async () => {
    fakeInboxServer({ captures: [capture()], lists: [seasonal] });
    const view = open();
    await addTo(view, 'Seasonal');

    expect(options(view, 'Category')).toEqual(['Food', 'Gifts']);
    type(view, 'Date', '2027-01-05');
    expect(options(view, 'Category')).toEqual(['Food']);
  });

  it('does not send a category that the new date rules out', async () => {
    const server = fakeInboxServer({ captures: [capture()], lists: [seasonal] });
    const view = open();
    await addTo(view, 'Seasonal');
    type(view, 'Category', 'Gifts');
    type(view, 'Date', '2027-01-05');
    save(view);

    await waitFor(() => expect(server.sent('accept').length > 0 || dialogAlert(view) !== null).toBe(true));
    for (const request of server.sent('accept')) {
      expect(request.body).toMatchObject({ category: { name: 'Food' } });
    }
  });
});

describe('ignoring a capture', () => {
  it('asks first, and does nothing when cancelled', async () => {
    const server = fakeInboxServer({ captures: [capture()] });
    const view = open();
    await openIgnore(view);

    expect(dialogElement(view)).not.toBeNull();
    expect(server.sent('ignore')).toHaveLength(0);
    fireEvent.click(dialogButton(view, /cancel/i));
    await dialogClosed(view);
    expect(server.sent('ignore')).toHaveLength(0);
    expect(items(view)).toHaveLength(1);
  });

  it('ignores the chosen item once confirmed', async () => {
    const server = fakeInboxServer({ captures: [capture(), capture({ _id: 'p2', merchant: 'Bakery' })] });
    const view = open();
    await openIgnore(view);
    fireEvent.click(dialogButton(view, /^ignore/i));

    const [left] = await findItems(view, 1);
    expect(left.textContent).toContain('Bakery');
    await dialogClosed(view);
    expect(server.sent('ignore')).toHaveLength(1);
    expect(server.sent('ignore')[0]).toMatchObject({ id: 'p1', authorization: `Bearer ${LOGIN_TOKEN}` });
    expect(server.sent('accept')).toHaveLength(0);
    await waitFor(() => expect(navCount(view)).toBe('1'));
    expect(says(view, /ignored/i)).toBe(true);
  });

  it.each([500, 'offline'] as const)('keeps the item and says why when ignoring fails (%s)', async fault => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const server = fakeInboxServer({ captures: [capture()] });
    server.fail('ignore', fault);
    const view = open();
    await openIgnore(view);
    fireEvent.click(dialogButton(view, /^ignore/i));

    await waitFor(() => expect(dialogAlert(view)?.textContent).toBeTruthy());
    expect(items(view)).toHaveLength(1);
    expect(says(view, /already (been )?handled/i)).toBe(false);
  });

  it.each([409, 404])('refreshes and says it was already handled on %s', async status => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const server = fakeInboxServer({ captures: [capture()] });
    server.fail('ignore', status);
    const view = open();
    await openIgnore(view);
    server.remove('p1');
    fireEvent.click(dialogButton(view, /^ignore/i));

    await waitFor(() => expect(says(view, /already (been )?handled/i)).toBe(true));
    await findItems(view, 0);
    await dialogClosed(view);
  });
});

describe('pending count and new items', () => {
  it('shows the pending count in the nav on other screens', async () => {
    fakeInboxServer({ captures: [capture(), capture({ _id: 'p2' }), capture({ _id: 'p3' })] });
    const view = open('/lists');

    await waitFor(() => expect(navCount(view)).toBe('3'));
    expect(navLink(view, /inbox/i).getAttribute('href')).toBe('/inbox');
  });

  it('shows no number when nothing is pending', async () => {
    const server = fakeInboxServer();
    const view = open('/lists');

    await waitFor(() => expect(server.sent('captures').length).toBeGreaterThan(0));
    await waitFor(() => expect(navCount(view)).toBeUndefined());
  });

  it('keeps the app usable when the count cannot be loaded', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const server = fakeInboxServer();
    server.fail('captures', 500);
    const view = open('/lists');

    await waitFor(() => expect(server.sent('captures').length).toBeGreaterThan(0));
    expect(view.getByText('Lists screen')).toBeTruthy();
    expect(navCount(view)).toBeUndefined();
  });

  it('shows new items and the new count when the app is focused again', async () => {
    const server = fakeInboxServer({ captures: [capture()] });
    const view = open();
    await findItems(view, 1);

    server.state.captures = [capture({ _id: 'p2', merchant: 'Bakery' }), ...server.state.captures];
    comeBack();

    await findItems(view, 2);
    await waitFor(() => expect(navCount(view)).toBe('2'));
  });

  it('shows new items on the next visit', async () => {
    const server = fakeInboxServer({ captures: [capture()] });
    const view = open();
    await findItems(view, 1);
    fireEvent.click(navLink(view, /lists/i));

    server.state.captures = [capture({ _id: 'p2', merchant: 'Bakery' }), ...server.state.captures];
    fireEvent.click(navLink(view, /inbox/i));

    await findItems(view, 2);
  });

  it('keeps what is being typed when the app is focused again', async () => {
    const server = fakeInboxServer({ captures: [capture()], lists });
    const view = open();
    await addTo(view);
    type(view, 'Description', 'Half typed');
    const loads = server.sent('captures').length;

    server.state.captures = [capture({ _id: 'p2', merchant: 'Bakery' }), ...server.state.captures];
    comeBack();

    await findItems(view, 2);
    expect(server.sent('captures').length).toBeGreaterThan(loads);
    expect(field(view, 'Description').value).toBe('Half typed');
    expect(field(view, 'List').value).not.toBe('');
  });
});

const HANDLED = /already (been )?handled/i;
const NOT_CHECKED = /(could not|couldn't|unable to)\b[^.]*\bcheck|\bcheck[^.]*\b(could not|couldn't)/i;
const PROCESSING = /being processed/i;
const LIST_GONE = /list[^.]*(no longer|not found)|no longer[^.]*list/i;

/** Sends the accept or ignore request for the first item. */
const send = {
  accept: async (view: View) => {
    await addTo(view);
    save(view);
  },
  ignore: async (view: View) => {
    await openIgnore(view);
    fireEvent.click(dialogButton(view, /^ignore/i));
  },
};

const submitButton = { accept: /add expense|saving/i, ignore: /^ignore/i };

/** What the browser fires on a modal dialog for Escape. False if it was stopped. */
const pressEscape = (view: View) => fireEvent(dialogElement(view)!, new Event('cancel', { cancelable: true }));

describe('when the outcome cannot be checked', () => {
  it.each([
    ['accept', 404],
    ['accept', 409],
    ['ignore', 404],
    ['ignore', 409],
  ] as const)('does not claim %s was already handled after a %s and a failed reload', async (action, status) => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const server = fakeInboxServer({ captures: [capture()], lists });
    server.fail(action, status);
    const view = open();
    await findItems(view, 1);
    server.fail('captures', 500);
    await send[action](view);

    await waitFor(() => expect(says(view, NOT_CHECKED)).toBe(true));
    expect(says(view, HANDLED)).toBe(false);
    expect(says(view, /expense added|payment ignored/i)).toBe(false);
  });
});

describe('a 404 or 409 while the capture is still pending', () => {
  it.each(['accept', 'ignore'] as const)('says the payment is being processed when %s answers 409', async action => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const server = fakeInboxServer({ captures: [capture()], lists });
    server.fail(action, 409);
    const view = open();
    await send[action](view);

    await waitFor(() => expect(dialogAlert(view)?.textContent).toMatch(PROCESSING));
    expect(dialogAlert(view)!.textContent).toMatch(/try again/i);
    expect(dialogAlert(view)!.textContent).not.toMatch(LIST_GONE);
    expect(says(view, HANDLED)).toBe(false);
    expect(items(view)).toHaveLength(1);
  });

  it('blames the list only for a 404', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const server = fakeInboxServer({ captures: [capture()], lists });
    server.fail('accept', 404);
    const view = open();
    await send.accept(view);

    await waitFor(() => expect(dialogAlert(view)?.textContent).toMatch(LIST_GONE));
    expect(dialogAlert(view)!.textContent).not.toMatch(PROCESSING);
  });
});

describe('dialogs while submitting', () => {
  const start = async (action: 'accept' | 'ignore') => {
    const server = fakeInboxServer({ captures: [capture()], lists });
    server.fail(action, 'hang');
    const view = open();
    await send[action](view);
    await waitFor(() => expect((dialogButton(view, submitButton[action]) as HTMLButtonElement).disabled).toBe(true));
    return view;
  };

  it.each(['accept', 'ignore'] as const)('cannot close the %s dialog with the Close button', async action => {
    const view = await start(action);
    fireEvent.click(dialogButton(view, 'Close'));

    expect(dialogElement(view)).not.toBeNull();
  });

  it.each(['accept', 'ignore'] as const)('cannot close the %s dialog with Escape', async action => {
    const view = await start(action);

    expect(pressEscape(view)).toBe(false);
    expect(dialogElement(view)).not.toBeNull();
  });

  it('cannot cancel the ignore dialog', async () => {
    const view = await start('ignore');
    fireEvent.click(dialogButton(view, /cancel/i));

    expect(dialogElement(view)).not.toBeNull();
  });

  it.each(['accept', 'ignore'] as const)('closes the %s dialog with Escape before submitting', async action => {
    fakeInboxServer({ captures: [capture()], lists });
    const view = open();
    if (action === 'accept') await openAdd(view);
    else await openIgnore(view);
    pressEscape(view);

    await dialogClosed(view);
  });

  it.each(['accept', 'ignore'] as const)('can close the %s dialog again after a failure', async action => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const server = fakeInboxServer({ captures: [capture()], lists });
    server.fail(action, 500);
    const view = open();
    await send[action](view);
    await waitFor(() => expect(dialogAlert(view)).not.toBeNull());
    fireEvent.click(dialogButton(view, 'Close'));

    await dialogClosed(view);
  });

  it('does not let the list change while saving', async () => {
    const view = await start('accept');

    expect(field(view, 'List').disabled).toBe(true);
  });

  it('lets the list change again after a failure', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    fakeInboxServer({ captures: [capture()], lists }).fail('accept', 500);
    const view = open();
    await send.accept(view);
    await waitFor(() => expect(dialogAlert(view)).not.toBeNull());

    expect(field(view, 'List').disabled).toBe(false);
  });
});

describe('changing list after an error', () => {
  it('clears a failed save and keeps what was typed', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    fakeInboxServer({ captures: [capture()], lists }).fail('accept', 500);
    const view = open();
    await addTo(view);
    type(view, 'Amount', '30');
    type(view, 'Description', 'Gas');
    type(view, 'Date', '2026-12-22');
    save(view);
    await waitFor(() => expect(dialogAlert(view)).not.toBeNull());

    await chooseList(view, 'Trip');

    expect(dialogAlert(view)).toBeNull();
    expect(field(view, 'Amount').value).toBe('30');
    expect(field(view, 'Description').value).toBe('Gas');
    expect(field(view, 'Date').value).toBe('2026-12-22');
  });

  it('clears a validation message', async () => {
    fakeInboxServer({ captures: [capture({ amount: null })], lists });
    const view = open();
    await addTo(view);
    type(view, 'Description', 'Gas');
    save(view);
    await waitFor(() => expect(dialogAlert(view)).not.toBeNull());

    await chooseList(view, 'Trip');

    expect(dialogAlert(view)).toBeNull();
    expect(field(view, 'Description').value).toBe('Gas');
  });
});

describe('focus when there is no list to choose', () => {
  const retryButton = (view: View) => dialog(view).queryByRole('button', { name: /try again/i, hidden: true });
  const createLink = (view: View) => dialog(view).queryByRole('link', { name: /create a list/i, hidden: true });
  const isFocused = (element: () => Element | null) =>
    waitFor(() => {
      expect(element()).not.toBeNull();
      expect(document.activeElement).toBe(element());
    });
  const listSelect = (view: View) => dialog(view).queryByLabelText('List');

  const openWithFailedLists = async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const server = fakeInboxServer({ captures: [capture()], lists });
    server.fail('lists', 500);
    const view = open();
    await openAdd(view);
    return { server, view };
  };

  it('moves to "Try again" when the lists fail to load', async () => {
    const { view } = await openWithFailedLists();

    await isFocused(() => retryButton(view));
  });

  it('returns to "Try again" when the retry fails too', async () => {
    const { server, view } = await openWithFailedLists();
    await isFocused(() => retryButton(view));
    fireEvent.click(retryButton(view)!);

    await waitFor(() => expect(server.sent('lists')).toHaveLength(2));
    await isFocused(() => retryButton(view));
  });

  it('moves to the list select once a retry works', async () => {
    const { server, view } = await openWithFailedLists();
    await isFocused(() => retryButton(view));
    server.recover('lists');
    fireEvent.click(retryButton(view)!);

    await waitFor(() => expect(options(view, 'List')).toContain('Household'));
    await isFocused(() => listSelect(view));
  });

  it('moves to "Create a list" when there are none', async () => {
    fakeInboxServer({ captures: [capture()] });
    const view = open();
    await openAdd(view);

    await isFocused(() => createLink(view));
  });
});
