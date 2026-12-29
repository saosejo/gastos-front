import { budgetState, spendByCategory } from '../../utils/budget';
import { formatMoney } from '../../utils/money';
import type { Category, Expense } from '../../types';
import { BudgetMeter } from '../ui/BudgetMeter';
import { categoryColor } from '../ui/categoryColor';

interface BudgetStatusProps {
  categories: Category[];
  expenses: Expense[];
}

export function BudgetStatus({ categories, expenses }: BudgetStatusProps) {
  const rows = spendByCategory(categories, expenses);

  return (
    <>
      <BudgetMeter rows={rows} />
      <ul className="mt-4 space-y-3 border-t border-slate-100 pt-4">
        {rows.map((row, index) => {
          const state = budgetState(row.spent, row.budget);
          const left = formatMoney(Math.abs(row.budget - row.spent));
          return (
            <li key={row.name} className="flex items-start gap-2 text-sm">
              <span className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${categoryColor(index)}`} />
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-slate-900">{row.name}</p>
                <p className="text-slate-500 tabular-nums">{formatMoney(row.spent)} of {formatMoney(row.budget)}</p>
              </div>
              <p className={`text-right font-medium tabular-nums ${state === 'over' ? 'text-red-700' : state === 'near' ? 'text-amber-700' : 'text-slate-700'}`}>
                {left} {state === 'over' ? 'over' : 'left'}
              </p>
            </li>
          );
        })}
      </ul>
    </>
  );
}
