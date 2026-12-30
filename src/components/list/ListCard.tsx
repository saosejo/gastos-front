import { Link } from 'react-router-dom';
import { Share2, Trash2, Users } from 'lucide-react';
import { spendByCategory } from '../../utils/budget';
import { categoriesInPeriod } from '../../utils/categories';
import { filterExpensesByPeriod, listPeriodLabel, shownDate, viewedPeriodStart } from '../../utils/period';
import type { ExpenseList } from '../../types';
import { BudgetMeter } from '../ui/BudgetMeter';
import { buttonStyles, cardStyle } from '../ui/styles';

interface ListCardProps {
  list: ExpenseList;
  currentDate?: string;
  onShare: (list: ExpenseList) => void;
  /** Only the owner of a list may delete it. */
  onDelete?: (list: ExpenseList) => void;
}

export function ListCard({ list, currentDate, onShare, onDelete }: ListCardProps) {
  const date = shownDate(list.recurrence, currentDate);
  const expenses = filterExpensesByPeriod(list.expenses, list.recurrence, date);
  const periodStart = viewedPeriodStart(list.recurrence, date);
  const count = `${expenses.length} ${expenses.length === 1 ? 'expense' : 'expenses'}`;

  return (
    <article className={`${cardStyle} relative flex flex-col p-5 transition-colors hover:border-blue-300 focus-within:border-blue-600`}>
      <h2 className="break-words text-lg font-semibold text-slate-900">
        {/* The link stretches over the whole card. */}
        <Link to={`/lists/${list._id}`} className="after:absolute after:inset-0 after:rounded-2xl focus:outline-none focus-visible:after:ring-2 focus-visible:after:ring-blue-600">
          {list.name}
        </Link>
      </h2>
      <p className="mb-4 text-sm text-slate-500">{listPeriodLabel(list.recurrence, date)}</p>

      <BudgetMeter rows={spendByCategory(categoriesInPeriod(list.categories, expenses, periodStart), expenses)} />

      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-2">
        <p className="flex items-center gap-3 text-sm text-slate-500">
          <span>{count}</span>
          {list.sharedWith.length > 0 && (
            <span className="inline-flex items-center gap-1"><Users className="h-4 w-4" />Shared</span>
          )}
        </p>
        <div className="relative z-10 flex">
          <button onClick={() => onShare(list)} aria-label={`Share ${list.name}`} className={buttonStyles.icon}>
            <Share2 className="h-5 w-5" />
          </button>
          {onDelete && (
            <button onClick={() => onDelete(list)} aria-label={`Delete ${list.name}`} className={buttonStyles.icon}>
              <Trash2 className="h-5 w-5" />
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
