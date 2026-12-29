import { describe, expect, it } from 'vitest';
import { budgetState, calculateBudget, spendByCategory } from './budget';
import type { Category, Expense } from '../types';

const category = (name: string, budget: number): Category => ({ name, budget });

const expense = (amount: number, categoryName = 'Food'): Expense => ({
  _id: `${categoryName}-${amount}`,
  amount,
  description: 'test',
  category: category(categoryName, 0),
  date: '2025-03-10T12:00:00.000Z',
  createdBy: { _id: 'u1', name: 'User', email: 'user@example.com' },
  listId: 'l1',
});

describe('calculateBudget', () => {
  it('totals the budgets of all categories and all expenses', () => {
    const result = calculateBudget(
      [category('Food', 300), category('Rent', 700)],
      [expense(50), expense(120, 'Rent')]
    );

    expect(result.totalBudget).toBe(1000);
    expect(result.totalExpenditure).toBe(170);
    expect(result.overallRemainingBudget).toBe(830);
    expect(result.isOverallOverBudget).toBe(false);
  });

  it('flags the list as over budget when expenses exceed the total budget', () => {
    const result = calculateBudget([category('Food', 100)], [expense(60), expense(60)]);

    expect(result.overallRemainingBudget).toBe(-20);
    expect(result.isOverallOverBudget).toBe(true);
  });

  it('returns zeros with no categories and no expenses', () => {
    expect(calculateBudget([], [])).toEqual({
      totalExpenditure: 0,
      totalBudget: 0,
      overallRemainingBudget: 0,
      isOverallOverBudget: false,
    });
  });
});

describe('spendByCategory', () => {
  const expense = (amount: number, name: string) =>
    ({ amount, category: { name, budget: 0 } }) as Parameters<typeof spendByCategory>[1][number];

  it('keeps list order, including unused categories and unknown ones', () => {
    const rows = spendByCategory(
      [{ name: 'Food', budget: 100 }, { name: 'Rent', budget: 500 }],
      [expense(10, 'Gifts'), expense(20, 'Rent'), expense(5, 'Rent')]
    );
    expect(rows).toEqual([
      { name: 'Food', budget: 100, spent: 0 },
      { name: 'Rent', budget: 500, spent: 25 },
      { name: 'Gifts', budget: 0, spent: 10 },
    ]);
  });
});

describe('budgetState', () => {
  it('is near above 80% and over only past the budget', () => {
    expect(budgetState(80, 100)).toBe('ok');
    expect(budgetState(81, 100)).toBe('near');
    expect(budgetState(100, 100)).toBe('near');
    expect(budgetState(101, 100)).toBe('over');
  });
});
