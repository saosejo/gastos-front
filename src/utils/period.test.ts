import { afterEach, describe, expect, it, vi } from 'vitest';
import { filterExpensesByPeriod, listPeriodLabel, shiftPeriod, shownDate } from './period';
import type { Expense, Recurrence } from '../types';

const expenseOn = (date: string): Expense => ({
  _id: date,
  amount: 10,
  description: 'test',
  category: { name: 'Food', budget: 0 },
  date: `${date}T12:00:00.000Z`,
  createdBy: { _id: 'u1', name: 'User', email: 'user@example.com' },
  listId: 'l1',
});

const recurring = (period: Recurrence['period'], interval?: number): Recurrence => ({
  type: 'Recurring',
  period,
  interval,
});

const dates = (expenses: Expense[]) => expenses.map(e => e._id);

describe('filterExpensesByPeriod', () => {
  const all = [
    expenseOn('2025-02-28'),
    expenseOn('2025-03-01'),
    expenseOn('2025-03-15'),
    expenseOn('2025-03-31'),
    expenseOn('2025-04-01'),
  ];

  it('returns every expense for one-time lists', () => {
    const result = filterExpensesByPeriod(all, { type: 'One-time' }, '2025-03-01');
    expect(result).toHaveLength(all.length);
  });

  it('returns every expense when there is no recurrence or no current date', () => {
    expect(filterExpensesByPeriod(all, undefined, '2025-03-01')).toHaveLength(all.length);
    expect(filterExpensesByPeriod(all, recurring('monthly'), undefined)).toHaveLength(all.length);
  });

  it('keeps only the month of the current date, including both boundary days', () => {
    const result = filterExpensesByPeriod(all, recurring('monthly'), '2025-03-01');
    expect(dates(result)).toEqual(['2025-03-01', '2025-03-15', '2025-03-31']);
  });

  it('keeps only the day of the current date', () => {
    const result = filterExpensesByPeriod(all, recurring('daily'), '2025-03-15');
    expect(dates(result)).toEqual(['2025-03-15']);
  });

  it('keeps only the week of the current date (weeks start on Sunday)', () => {
    const week = [
      expenseOn('2025-03-01'),
      expenseOn('2025-03-02'),
      expenseOn('2025-03-08'),
      expenseOn('2025-03-09'),
    ];
    const result = filterExpensesByPeriod(week, recurring('weekly'), '2025-03-02');
    expect(dates(result)).toEqual(['2025-03-02', '2025-03-08']);
  });

  it('keeps only the year of the current date', () => {
    const years = [expenseOn('2024-12-31'), expenseOn('2025-01-01'), expenseOn('2025-12-31'), expenseOn('2026-01-01')];
    const result = filterExpensesByPeriod(years, recurring('yearly'), '2025-01-01');
    expect(dates(result)).toEqual(['2025-01-01', '2025-12-31']);
  });

  it('uses a 7 day window starting at the current date for custom periods with an interval', () => {
    const window = [expenseOn('2025-03-09'), expenseOn('2025-03-10'), expenseOn('2025-03-16'), expenseOn('2025-03-17')];
    const result = filterExpensesByPeriod(window, recurring('custom', 3), '2025-03-10');
    expect(dates(result)).toEqual(['2025-03-10', '2025-03-16']);
  });

  it('returns every expense for an unknown period', () => {
    const unknown = { type: 'Recurring', period: 'fortnightly' } as unknown as Recurrence;
    expect(filterExpensesByPeriod(all, unknown, '2025-03-01')).toHaveLength(all.length);
  });

  // The custom window ignores `interval` and is always 7 days. Decide the intended rule, then enable.
  it.todo('uses `interval` as the length of a custom period');
});

describe('period navigation', () => {
  it('moves to the first day of the next or previous period', () => {
    expect(shiftPeriod('monthly', '2026-01-31', 1)).toBe('2026-02-01');
    expect(shiftPeriod('monthly', '2026-01-15', -1)).toBe('2025-12-01');
    expect(shiftPeriod('yearly', '2026-06-10', 1)).toBe('2027-01-01');
    expect(shiftPeriod('daily', '2026-12-31', 1)).toBe('2027-01-01');
    expect(shiftPeriod('weekly', '2026-12-30', 0)).toBe('2026-12-27');
  });

  it('labels one-time lists as all time', () => {
    expect(listPeriodLabel({ type: 'One-time' }, '2026-12-01')).toBe('All time');
    expect(listPeriodLabel({ type: 'Recurring', period: 'monthly' }, '2026-12-01')).toBe('December 2026');
  });
});

describe('shownDate', () => {
  afterEach(() => vi.useRealTimers());

  it('is today until the user navigates, except for custom lists, which open on the 1st', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 2, 18, 12));

    expect(shownDate(recurring('daily'))).toBe('2026-03-18');
    expect(shownDate(recurring('custom', 3))).toBe('2026-03-01');
    expect(shownDate(recurring('custom', 3), '2026-02-10')).toBe('2026-02-10');
  });
});
