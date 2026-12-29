import { AlertCircle, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { budgetState, type BudgetState, type CategorySpend } from '../../utils/budget';
import { formatMoney } from '../../utils/money';
import { categoryColor } from './categoryColor';

const STATES: Record<BudgetState, { Icon: typeof CheckCircle2; style: string; label: string }> = {
  ok: { Icon: CheckCircle2, style: 'text-emerald-700', label: 'On track' },
  near: { Icon: AlertTriangle, style: 'text-amber-700', label: 'Almost used up' },
  over: { Icon: AlertCircle, style: 'text-red-700', label: 'Over budget' },
};

/** What is left of a budget, with a bar split by the categories that used it. */
export function BudgetMeter({ rows }: { rows: CategorySpend[] }) {
  const spent = rows.reduce((sum, row) => sum + row.spent, 0);
  const budget = rows.reduce((sum, row) => sum + row.budget, 0);
  const left = budget - spent;
  const { Icon, style, label } = STATES[budgetState(spent, budget)];
  const scale = Math.max(spent, budget) || 1;

  return (
    <div>
      <p className="text-3xl font-bold tracking-tight text-slate-900 tabular-nums">
        {formatMoney(Math.abs(left))}
        <span className="ml-2 text-base font-medium text-slate-500">{left < 0 ? 'over' : 'left'}</span>
      </p>
      <div className="mt-3 flex h-3 gap-0.5 overflow-hidden rounded-full bg-slate-100" aria-hidden="true">
        {rows.map((row, index) => row.spent > 0 && (
          <div key={row.name} className={categoryColor(index)} style={{ width: `${(row.spent / scale) * 100}%` }} />
        ))}
      </div>
      <div className="mt-2 flex flex-wrap justify-between gap-x-3 text-sm">
        <span className="text-slate-600 tabular-nums">{formatMoney(spent)} of {formatMoney(budget)}</span>
        <span className={`inline-flex items-center gap-1 font-medium ${style}`}>
          <Icon className="h-4 w-4" />{label}
        </span>
      </div>
    </div>
  );
}
