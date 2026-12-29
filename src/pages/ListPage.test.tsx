import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { ListPage } from './ListPage';
import { api } from '../api/expenseApi';
import type { ExpenseList } from '../types';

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

const renderAt = (url: string, userId = 'u1', shown = list) => {
  signedInAs(userId);
  vi.mocked(api.getLists).mockResolvedValue([shown]);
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
