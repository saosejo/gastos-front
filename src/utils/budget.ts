import type { Category, Expense } from '../types';

export const calculateBudget = (budgetLimits: Category[], expenses: Expense[]) => {
  const totalExpenditure = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  const totalBudget = budgetLimits.reduce((sum, category) => sum + category.budget, 0);
  const overallRemainingBudget = totalBudget - totalExpenditure;

  return {
    totalExpenditure,
    totalBudget,
    overallRemainingBudget,
    isOverallOverBudget: overallRemainingBudget < 0,
  };
};

export type BudgetState = 'ok' | 'near' | 'over';

const NEAR_LIMIT = 0.8;

export function budgetState(spent: number, budget: number): BudgetState {
  if (spent > budget) return 'over';
  return spent > budget * NEAR_LIMIT ? 'near' : 'ok';
}

export interface CategorySpend {
  name: string;
  budget: number;
  spent: number;
}

/** One row per list category, plus one for any spending outside them, in list order. */
export function spendByCategory(categories: Category[], expenses: Expense[]): CategorySpend[] {
  const rows = new Map<string, CategorySpend>(
    categories.map(({ name, budget }) => [name, { name, budget, spent: 0 }])
  );
  for (const expense of expenses) {
    const name = expense.category?.name || 'No category';
    const row = rows.get(name) ?? { name, budget: 0, spent: 0 };
    rows.set(name, { ...row, spent: row.spent + expense.amount });
  }
  return [...rows.values()];
}
