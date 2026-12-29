import type { Expense } from '../../types';
import { formatMoney } from '../../utils/money';

export function PaidBy({ expenses }: { expenses: Expense[] }) {
  const totals = new Map<string, number>();
  for (const { createdBy, amount } of expenses) {
    const person = createdBy?.name || createdBy?.email || 'Unknown';
    totals.set(person, (totals.get(person) ?? 0) + amount);
  }

  if (totals.size === 0) return <p className="text-sm text-slate-500">Nothing paid in this period.</p>;

  return (
    <ul className="space-y-2">
      {[...totals].map(([person, total]) => (
        <li key={person} className="flex items-center gap-3 text-sm">
          <span aria-hidden="true" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-100 font-semibold uppercase text-blue-800">
            {person[0]}
          </span>
          <span className="min-w-0 flex-1 truncate text-slate-700">{person}</span>
          <span className="font-semibold text-slate-900 tabular-nums">{formatMoney(total)}</span>
        </li>
      ))}
    </ul>
  );
}
