import { useState } from 'react';
import type { Category } from '../../types';
import { useSubmit } from '../../hooks/useSubmit';
import { todayDate } from '../../utils/date';
import { AmountField, ErrorMessage, SelectField, TextField } from '../ui/fields';
import { buttonStyles } from '../ui/styles';

export interface ExpenseValues {
  amount: number;
  description: string;
  categoryName: string;
  date: string;
}

interface ExpenseFormProps {
  categories: Category[];
  /** Narrows the categories to those usable on the chosen date. */
  isOffered?: (category: Category, date: string) => boolean;
  initial?: Partial<ExpenseValues>;
  submitLabel: string;
  /** A new value clears the message shown and keeps what was typed. */
  errorScope?: string;
  onSubmit: (values: ExpenseValues) => Promise<void>;
}

export function ExpenseForm({ categories, isOffered, initial, submitLabel, errorScope, onSubmit }: ExpenseFormProps) {
  const [amount, setAmount] = useState(initial?.amount === undefined ? '' : String(initial.amount));
  const [description, setDescription] = useState(initial?.description ?? '');
  const [chosenCategory, setCategoryName] = useState(initial?.categoryName ?? '');
  const [date, setDate] = useState(initial?.date ?? todayDate());

  const offered = isOffered ? categories.filter(category => isOffered(category, date)) : categories;
  // A choice that is not on offer (another list or date) falls back to what the select shows.
  const categoryName = offered.some(c => c.name === chosenCategory) ? chosenCategory : offered[0]?.name ?? '';

  const { submit, isSubmitting, error, setError } = useSubmit(() =>
    onSubmit({ amount: parseFloat(amount), description: description.trim(), categoryName, date })
  );

  const [shownScope, setShownScope] = useState(errorScope);
  if (errorScope !== shownScope) {
    setShownScope(errorScope);
    setError('');
  }

  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={event => {
        event.preventDefault();
        if (!(parseFloat(amount) > 0)) return setError('Enter an amount greater than 0.');
        if (!description.trim()) return setError('Enter a description.');
        if (!categoryName) return setError('Add a category to this list first.');
        if (!date) return setError('Enter a date.');
        return submit();
      }}
    >
      <AmountField label="Amount" value={amount} onChange={setAmount} data-autofocus />
      <TextField label="Description" value={description} onChange={e => setDescription(e.target.value)} placeholder="What was it for?" />
      <div className="grid grid-cols-2 gap-3">
        <SelectField label="Category" value={categoryName} onChange={e => setCategoryName(e.target.value)}>
          {offered.map(category => <option key={category.name}>{category.name}</option>)}
        </SelectField>
        <TextField label="Date" type="date" value={date} onChange={e => setDate(e.target.value)} />
      </div>
      <ErrorMessage>{error}</ErrorMessage>
      <button type="submit" disabled={isSubmitting} className={`${buttonStyles.primary} w-full`}>
        {isSubmitting ? 'Saving…' : submitLabel}
      </button>
    </form>
  );
}
