import moment from 'moment';
import { DATE_FORMAT, todayDate } from './date';
import type { Expense, Recurrence, RecurrencePeriod } from '../types';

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

type PeriodUnit = 'day' | 'week' | 'month' | 'year';

const PERIODS: Record<RecurrencePeriod, { unit: PeriodUnit; label: (date: moment.Moment) => string }> = {
  daily: { unit: 'day', label: date => date.format('MMM D, YYYY') },
  weekly: {
    unit: 'week',
    label: date => `${date.clone().startOf('week').format('MMM D')} to ${date.clone().endOf('week').format('MMM D, YYYY')}`,
  },
  monthly: { unit: 'month', label: date => date.format('MMMM YYYY') },
  yearly: { unit: 'year', label: date => date.format('YYYY') },
  custom: { unit: 'day', label: date => `From ${date.format('MMM D, YYYY')}` },
};

export const periodLabel = (period: RecurrencePeriod, date: string) => PERIODS[period].label(moment(date));

/** First day of the period that contains `date`, moved `steps` periods forwards or backwards. */
export function shiftPeriod(period: RecurrencePeriod, date: string, steps: number): string {
  const { unit } = PERIODS[period];
  return moment(date).add(steps, unit).startOf(unit).format(DATE_FORMAT);
}

export const currentPeriodStart = (period: RecurrencePeriod) =>
  shiftPeriod(period, todayDate(), 0);

/**
 * The date a list is shown at: the one navigated to, or else today.
 * Custom lists open on the 1st of the month instead.
 */
export const shownDate = (recurrence: Recurrence, chosenDate?: string): string =>
  chosenDate ?? (recurrence.period === 'custom' ? currentPeriodStart('monthly') : todayDate());

/** Start of the period being viewed, or nothing for one-time lists. */
export function viewedPeriodStart(recurrence: Recurrence, currentDate?: string): string | undefined {
  if (recurrence.type === 'One-time' || !currentDate) return undefined;
  return shiftPeriod(recurrence.period ?? 'monthly', currentDate, 0);
}

/** The label to show for a list: its period, or "All time" for one-time lists. */
export function listPeriodLabel(recurrence: Recurrence, currentDate?: string): string {
  if (recurrence.type === 'One-time' || !currentDate) return 'All time';
  return periodLabel(recurrence.period ?? 'monthly', currentDate);
}
