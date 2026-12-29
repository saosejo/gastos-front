import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { categoriesInPeriod, expensesToMove } from './categories';
import type { Expense } from '../types';

const expense = (name: string, date: string) =>
  ({ date: `${date}T12:00:00.000Z`, category: { name, budget: 0 } }) as Expense;

const categories = [
  { name: 'Food', budget: 100 },
  { name: 'Fun', budget: 50, removedFrom: '2026-12-01T00:00:00.000Z' },
];
const names = (...args: Parameters<typeof categoriesInPeriod>) => categoriesInPeriod(...args).map(c => c.name);

beforeEach(() => vi.useFakeTimers({ now: new Date(2026, 11, 15) }));
afterEach(() => vi.useRealTimers());

describe('removed categories', () => {
  it('stay in periods that started before the removal', () => {
    expect(names(categories, [], '2026-11-01')).toEqual(['Food', 'Fun']);
    expect(names(categories, [], '2026-12-01')).toEqual(['Food']);
  });

  it('show on one-time lists only while they have expenses', () => {
    expect(names(categories, [])).toEqual(['Food']);
    expect(names(categories, [expense('Fun', '2026-11-20')])).toEqual(['Food', 'Fun']);
  });

  it('counts only this month among the expenses to move', () => {
    const all = [expense('Fun', '2026-11-30'), expense('Fun', '2026-12-01'), expense('Food', '2026-12-02')];
    expect(expensesToMove(all, 'Fun')).toBe(1);
  });
});
