import moment from 'moment';
import type { Expense, Recurrence } from '../types';

type PeriodRange = { start: moment.Moment; end: moment.Moment };

const CUSTOM_PERIOD_DAYS = 7;

function getPeriodRange(recurrence: Recurrence, currentDate: string): PeriodRange | null {
  const reference = moment(currentDate);

  switch (recurrence.period) {
    case 'daily':
      return { start: reference.clone().startOf('day'), end: reference.clone().endOf('day') };
    case 'weekly':
      return { start: reference.clone().startOf('week'), end: reference.clone().endOf('week') };
    case 'monthly':
      return { start: reference.clone().startOf('month'), end: reference.clone().endOf('month') };
    case 'yearly':
      return { start: reference.clone().startOf('year'), end: reference.clone().endOf('year') };
    case 'custom': {
      if (!recurrence.interval) {
        return { start: moment().startOf('day'), end: moment().endOf('day') };
      }
      const start = reference.clone().startOf('day');
      return { start, end: start.clone().add(CUSTOM_PERIOD_DAYS - 1, 'days').endOf('day') };
    }
    default:
      return null;
  }
}

/**
 * Keeps the expenses that fall inside the period of `currentDate`.
 * One-time lists, or a missing date, return every expense.
 */
export function filterExpensesByPeriod(
  expenses: Expense[],
  recurrence: Recurrence | undefined,
  currentDate?: string
): Expense[] {
  if (!recurrence || recurrence.type === 'One-time' || !currentDate) {
    return expenses;
  }

  const range = getPeriodRange(recurrence, currentDate);
  if (!range) return expenses;

  return expenses.filter(expense =>
    moment(expense.date).isBetween(range.start, range.end, 'day', '[]')
  );
}
