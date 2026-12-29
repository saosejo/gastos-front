import { useState } from 'react';
import moment from 'moment';
import { Pencil, Trash2 } from 'lucide-react';
import type { Category, Expense } from '../../types';
import { formatMoney } from '../../utils/money';
import { categoryColor } from '../ui/categoryColor';
import { SelectField } from '../ui/fields';
import { buttonStyles, cardStyle } from '../ui/styles';

interface ExpenseFeedProps {
  expenses: Expense[];
  categories: Category[];
  onEdit: (expense: Expense) => void;
  onDelete: (expense: Expense) => void;
}

const SORTS = {
  newest: { label: 'Newest first', compare: (a: Expense, b: Expense) => b.date.localeCompare(a.date) },
  oldest: { label: 'Oldest first', compare: (a: Expense, b: Expense) => a.date.localeCompare(b.date) },
  highest: { label: 'Highest amount', compare: (a: Expense, b: Expense) => b.amount - a.amount },
  lowest: { label: 'Lowest amount', compare: (a: Expense, b: Expense) => a.amount - b.amount },
};
type Sort = keyof typeof SORTS;

export function ExpenseFeed({ expenses, categories, onEdit, onDelete }: ExpenseFeedProps) {
  const [sort, setSort] = useState<Sort>('newest');
  const [category, setCategory] = useState('');
  const [person, setPerson] = useState('');

  const people = [...new Set(expenses.map(e => e.createdBy?.email).filter(Boolean))];
  const shown = expenses
    .filter(e => (!category || e.category?.name === category) && (!person || e.createdBy?.email === person))
    .sort(SORTS[sort].compare);

  return (
    <section>
      <div className="mb-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
        <SelectField label="Category" value={category} onChange={e => setCategory(e.target.value)}>
          <option value="">All categories</option>
          {categories.map(c => <option key={c.name}>{c.name}</option>)}
        </SelectField>
        <SelectField label="Paid by" value={person} onChange={e => setPerson(e.target.value)}>
          <option value="">Everyone</option>
          {people.map(email => <option key={email}>{email}</option>)}
        </SelectField>
        <div className="col-span-2 sm:col-span-1">
          <SelectField label="Sort by" value={sort} onChange={e => setSort(e.target.value as Sort)}>
            {Object.entries(SORTS).map(([key, { label }]) => <option key={key} value={key}>{label}</option>)}
          </SelectField>
        </div>
      </div>

      {shown.length === 0 ? (
        <p className={`${cardStyle} px-4 py-8 text-center text-sm text-slate-600`}>
          {expenses.length === 0 ? 'No expenses in this period. Use “Add expense” to record the first one.' : 'No expenses match these filters.'}
        </p>
      ) : (
        <ul className={`${cardStyle} divide-y divide-slate-100`}>
          {shown.map(expense => {
            const colorIndex = categories.findIndex(c => c.name === expense.category?.name);
            return (
              <li key={expense._id} className="flex items-center gap-3 py-3 pl-4 pr-2">
                <div className="w-9 shrink-0 text-center leading-tight text-slate-500">
                  <div className="text-xs">{moment(expense.date.split('T')[0]).format('MMM')}</div>
                  <div className="text-lg font-bold text-slate-800 tabular-nums">{moment(expense.date.split('T')[0]).format('D')}</div>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="min-w-0 truncate font-medium text-slate-900">{expense.description}</p>
                    <p className="font-semibold text-slate-900 tabular-nums">{formatMoney(expense.amount)}</p>
                  </div>
                  <p className="flex items-center gap-1.5 text-sm text-slate-500">
                    <span className={`h-2 w-2 shrink-0 rounded-full ${categoryColor(Math.max(colorIndex, 0))}`} />
                    <span className="truncate">{expense.category?.name}, paid by {expense.createdBy?.name || expense.createdBy?.email || 'unknown'}</span>
                  </p>
                </div>
                <div className="flex shrink-0 flex-col sm:flex-row">
                  <button onClick={() => onEdit(expense)} aria-label={`Edit ${expense.description}`} className={buttonStyles.icon}>
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button onClick={() => onDelete(expense)} aria-label={`Delete ${expense.description}`} className={buttonStyles.icon}>
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
