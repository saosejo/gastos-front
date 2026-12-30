import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useExpenseLists } from '../../hooks/useExpenseLists';
import type { CaptureExpense } from '../../types';
import { isActiveOn } from '../../utils/categories';
import { ExpenseForm, type ExpenseValues } from '../expense/ExpenseForm';
import { ErrorMessage, SelectField } from '../ui/fields';
import { buttonStyles } from '../ui/styles';

interface CaptureExpenseFormProps {
  initial: Partial<ExpenseValues>;
  isSaving: boolean;
  onAccept: (expense: CaptureExpense, listName: string) => Promise<void>;
  onRetry: () => void;
}

/** Moves focus to what replaces the list select, so the keyboard is not left nowhere. */
const focusOnMount = (node: HTMLElement | null) => node?.focus();

/** Asks which list the payment belongs to, then for the expense. No list is preselected. */
export function CaptureExpenseForm({ initial, isSaving, onAccept, onRetry }: CaptureExpenseFormProps) {
  const { lists, isLoading, error, loadLists } = useExpenseLists();
  const [listId, setListId] = useState('');
  const list = lists.find(candidate => candidate._id === listId);

  useEffect(() => {
    loadLists();
  }, [loadLists]);

  if (error) {
    return (
      <div className="space-y-3">
        <ErrorMessage>{error}</ErrorMessage>
        <button type="button" ref={focusOnMount} onClick={onRetry} className={`${buttonStyles.secondary} w-full`}>Try again</button>
      </div>
    );
  }

  if (!isLoading && lists.length === 0) {
    return (
      <p className="text-sm text-slate-600">
        You have no lists yet. <Link to="/lists" ref={focusOnMount} className="font-medium text-blue-700">Create a list</Link> first.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <SelectField
        label="List"
        value={listId}
        onChange={event => setListId(event.target.value)}
        disabled={isSaving}
        // `autoFocus` covers a retry; the attribute covers the dialog opening.
        autoFocus
        data-autofocus
      >
        <option value="" disabled>Choose a list</option>
        {lists.map(({ _id, name }) => <option key={_id} value={_id}>{name}</option>)}
      </SelectField>
      {isLoading && <p role="status" className="text-sm text-slate-500">Loading your lists…</p>}
      {list && (
        <ExpenseForm
          categories={list.categories}
          isOffered={isActiveOn}
          initial={initial}
          submitLabel="Add expense"
          errorScope={list._id}
          onSubmit={({ categoryName, ...values }) =>
            onAccept({ ...values, listId: list._id, category: { name: categoryName } }, list.name)
          }
        />
      )}
    </div>
  );
}
