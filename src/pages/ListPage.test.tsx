import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { ListPage } from './ListPage';
import { api } from '../api/expenseApi';
import type { ExpenseList, RecurrencePeriod } from '../types';

vi.mock('../api/expenseApi', () => ({
  api: { getLists: vi.fn(), addExpense: vi.fn(), shareList: vi.fn(), deleteList: vi.fn(), deleteCategory: vi.fn(), updateCategory: vi.fn() },
}));

const list: ExpenseList = {
  _id: 'l1',
  name: 'Household',
  budget: 0,
  categories: [{ _id: 'c1', name: 'Food', budget: 100 }],
  expenses: [],
  sharedWith: [],
  createdBy: { _id: 'u1', name: 'Ana', email: 'ana@example.com' },
  recurrence: { type: 'One-time' },
};

// The test environment has no working localStorage.
const signedInAs = (userId: string) => vi.stubGlobal('localStorage', { getItem: () => userId });

const renderAt = (url: string, userId = 'u1', shown: ExpenseList | ExpenseList[] = list) => {
  signedInAs(userId);
  vi.mocked(api.getLists).mockResolvedValue([shown].flat());
  return render(
    <MemoryRouter initialEntries={[url]}>
      <Routes>
        <Route path="/lists" element={<ListPage />} />
        <Route path="/lists/:listId" element={<ListPage />} />
      </Routes>
    </MemoryRouter>
  );
};

const addExpense = async (view: ReturnType<typeof renderAt>) => {
  fireEvent.click((await view.findAllByText('Add expense'))[0]);
  const form = within(view.container.querySelector('dialog')!);
  fireEvent.change(form.getByLabelText('Amount'), { target: { value: '12.50' } });
  fireEvent.change(form.getByLabelText('Description'), { target: { value: 'Bread' } });
  fireEvent.click(form.getByRole('button', { name: 'Add expense', hidden: true }));
  return form;
};

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.resetAllMocks();
  vi.unstubAllGlobals();
});

const confirm = (view: ReturnType<typeof renderAt>, label: string) =>
  fireEvent.click(view.getByRole('button', { name: label, hidden: true }));

describe('ListPage', () => {
  it('deletes a list on the server before hiding it', async () => {
    vi.mocked(api.deleteList).mockResolvedValue(undefined);
    const view = renderAt('/lists');
    fireEvent.click(await view.findByLabelText('Delete Household'));
    confirm(view, 'Delete list');

    expect(await view.findByText('No lists yet')).toBeTruthy();
    expect(api.deleteList).toHaveBeenCalledWith('l1');
  });

  it('keeps the list when the server refuses to delete it', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.mocked(api.deleteList).mockRejectedValue(new Error('403'));
    const view = renderAt('/lists');
    fireEvent.click(await view.findByLabelText('Delete Household'));
    confirm(view, 'Delete list');

    expect(await view.findByText('The list could not be deleted.')).toBeTruthy();
    expect(view.getByLabelText('Share Household')).toBeTruthy();
  });

  it('does not offer to delete a list owned by someone else', async () => {
    const view = renderAt('/lists', 'u2');
    await view.findByLabelText('Share Household');

    expect(view.queryByLabelText('Delete Household')).toBeNull();
  });

  it('refuses to rename a category to a name already in use', async () => {
    const categories = [...list.categories, { _id: 'c2', name: 'Fun', budget: 10 }];
    const view = renderAt('/lists/l1', 'u1', { ...list, categories });
    fireEvent.click(await view.findByText('Edit categories'));
    fireEvent.click(view.getByLabelText('Edit Fun'));
    fireEvent.change(view.getByLabelText('Name'), { target: { value: 'food' } });
    fireEvent.click(view.getByLabelText('Save category'));

    expect(await view.findByText('A category with this name already exists.')).toBeTruthy();
    expect(api.updateCategory).not.toHaveBeenCalled();
  });

  it('deletes a category on the server and reloads the list', async () => {
    vi.mocked(api.deleteCategory).mockResolvedValue(undefined);
    const view = renderAt('/lists/l1');
    fireEvent.click(await view.findByText('Edit categories'));
    fireEvent.click(view.getByLabelText('Delete Food'));
    confirm(view, 'Delete category');

    await vi.waitFor(() => expect(api.getLists).toHaveBeenCalledTimes(2));
    expect(api.deleteCategory).toHaveBeenCalledWith('l1', 'c1', expect.stringMatching(/^\d{4}-\d{2}-01$/));
  });

  it('closes the form and shows the expense once it is saved', async () => {
    vi.mocked(api.addExpense).mockImplementation(async expense => ({ ...expense, _id: 'e1' }));
    const view = renderAt('/lists/l1');
    await addExpense(view);

    expect(await view.findByText('Bread')).toBeTruthy();
    expect(view.container.querySelector('dialog')).toBeNull();
    expect(api.addExpense).toHaveBeenCalledWith(
      expect.objectContaining({ amount: 12.5, listId: 'l1', category: expect.objectContaining({ name: 'Food' }) })
    );
  });

  it('keeps what was typed and says why when saving fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.mocked(api.addExpense).mockRejectedValue(new Error('offline'));
    const view = renderAt('/lists/l1');
    const form = await addExpense(view);

    expect(await view.findByText('The expense could not be added.')).toBeTruthy();
    expect((form.getByLabelText('Description') as HTMLInputElement).value).toBe('Bread');
  });

  it('shares the list whose card was used', async () => {
    vi.mocked(api.shareList).mockResolvedValue(undefined);
    const view = renderAt('/lists');
    fireEvent.click(await view.findByLabelText('Share Household'));
    const dialog = within(view.container.querySelector('dialog')!);
    fireEvent.change(dialog.getByLabelText('Their email'), { target: { value: 'luis@example.com' } });
    fireEvent.click(dialog.getByRole('button', { name: 'Share list', hidden: true }));

    expect(await view.findByText('Shared with luis@example.com')).toBeTruthy();
    expect(api.shareList).toHaveBeenCalledWith('l1', 'luis@example.com');
  });
});

// Fakes the clock only, so that findBy and waitFor keep working.
const setToday = (hour = 12, minute = 0) => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2026, 2, 18, hour, minute)); // Wednesday, March 18
};

const recurringList = (period: RecurrencePeriod, days: string[], id: string = period): ExpenseList => ({
  ...list,
  _id: id,
  name: `${period} list`,
  recurrence: { type: 'Recurring', period },
  expenses: days.map(day => ({
    _id: `${id}-${day}`,
    amount: 1,
    description: `spent ${day}`,
    category: list.categories[0],
    date: `${day}T12:00:00.000Z`,
    createdBy: list.createdBy,
    listId: id,
  })),
});

const DAYS = ['2025-12-31', '2026-01-01', '2026-02-28', '2026-03-01', '2026-03-14', '2026-03-15',
  '2026-03-17', '2026-03-18', '2026-03-21', '2026-03-22', '2026-03-31', '2026-04-01'];

// The period a recurring list opens on, today being March 18, 2026.
const CURRENT = {
  daily: { label: 'Mar 18, 2026', previous: 'Mar 17, 2026', days: ['2026-03-18'] },
  weekly: {
    label: 'Mar 15 to Mar 21, 2026',
    previous: 'Mar 8 to Mar 14, 2026',
    days: ['2026-03-15', '2026-03-17', '2026-03-18', '2026-03-21'],
  },
  monthly: {
    label: 'March 2026',
    previous: 'February 2026',
    days: ['2026-03-01', '2026-03-14', '2026-03-15', '2026-03-17', '2026-03-18', '2026-03-21', '2026-03-22', '2026-03-31'],
  },
  yearly: { label: '2026', previous: '2025', days: DAYS.filter(day => day.startsWith('2026')) },
};

const shownDays = (view: ReturnType<typeof renderAt>) =>
  view.queryAllByText(/^spent /).map(element => element.textContent!.replace('spent ', '')).sort();

describe.each(['daily', 'weekly', 'monthly', 'yearly'] as const)('ListPage, %s list', period => {
  const { label, previous, days } = CURRENT[period];

  it('opens on the current period with only its expenses', async () => {
    setToday();
    const view = renderAt(`/lists/${period}`, 'u1', recurringList(period, DAYS));

    expect(await view.findByText(label)).toBeTruthy();
    expect(shownDays(view)).toEqual(days);
    expect(view.queryByRole('button', { name: 'Back to today' })).toBeNull();
  });

  it('shows the current period on its card', async () => {
    setToday();
    const view = renderAt('/lists', 'u1', recurringList(period, DAYS));

    expect(await view.findByText(label)).toBeTruthy();
    expect(view.getByText(new RegExp(`^${days.length} expenses?$`))).toBeTruthy();
  });

  it('goes to the previous period and back to today', async () => {
    setToday();
    const view = renderAt(`/lists/${period}`, 'u1', recurringList(period, DAYS));
    fireEvent.click(await view.findByLabelText('Previous period'));

    expect(await view.findByText(previous)).toBeTruthy();
    fireEvent.click(await view.findByRole('button', { name: 'Back to today' }));
    expect(await view.findByText(label)).toBeTruthy();
    expect(shownDays(view)).toEqual(days);
  });
});

describe('ListPage, current period', () => {
  // Either side of midnight, where a UTC date differs from the local one.
  it.each([[0, 30], [23, 30]])('uses the local date at %i:%i', async (hour, minute) => {
    setToday(hour, minute);
    const view = renderAt('/lists/daily', 'u1', recurringList('daily', DAYS));

    expect(await view.findByText('Mar 18, 2026')).toBeTruthy();
  });

  it('opens a daily list on today after "Back to today" on a monthly one', async () => {
    setToday();
    const view = renderAt('/lists/monthly', 'u1', [recurringList('monthly', DAYS), recurringList('daily', DAYS)]);
    fireEvent.click(await view.findByLabelText('Previous period'));
    fireEvent.click(await view.findByRole('button', { name: 'Back to today' }));
    fireEvent.click(await view.findByRole('link', { name: 'All lists' }));
    fireEvent.click(await view.findByRole('link', { name: 'daily list' }));

    expect(await view.findByText('Mar 18, 2026')).toBeTruthy();
    expect(shownDays(view)).toEqual(['2026-03-18']);
  });

  it('keeps every expense of a one-time list', async () => {
    setToday();
    const oneTime: ExpenseList = { ...recurringList('daily', DAYS), recurrence: { type: 'One-time' } };
    const view = renderAt('/lists/daily', 'u1', oneTime);

    await view.findByText('spent 2026-03-18');
    expect(shownDays(view)).toEqual(DAYS);
  });
});
