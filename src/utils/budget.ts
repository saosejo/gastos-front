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
