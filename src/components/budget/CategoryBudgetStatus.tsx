import React from 'react';
import { calculateBudgetStatus } from '../../utils/budget';
import type { Expense } from '../../types';

interface CategoryBudgetStatusProps {
  budgetLimit: number;
  expenses: Expense[];
  category: string;
}

export function CategoryBudgetStatus({ budgetLimit, expenses, category }: CategoryBudgetStatusProps) {
  // Filter expenses for the specific category
  const categoryExpenses = expenses.filter((expense) => expense.category === category);

  // Calculate the total expenses for the category
  const totalCategoryExpenses = categoryExpenses.reduce((total, expense) => total + expense.amount, 0);

  // Calculate the remaining budget for the category
  const remainingCategoryBudget = budgetLimit - totalCategoryExpenses;

  return (
    <div className="mt-4 grid grid-cols-3 gap-3 sm:gap-4">
      <div className="bg-blue-50 p-3 sm:p-4 rounded-lg">
        <p className="text-xs sm:text-sm text-blue-600">Budget Limit</p>
        <p className="text-lg sm:text-2xl font-bold text-blue-900">
          ${budgetLimit?.toFixed(2)}
        </p>
      </div>
      <div className={`p-3 sm:p-4 rounded-lg ${remainingCategoryBudget >= 0 ? 'bg-green-50' : 'bg-red-50'}`}>
        <p className={`text-xs sm:text-sm ${remainingCategoryBudget >= 0 ? 'text-green-600' : 'text-red-600'}`}>
          Remaining
        </p>
        <p className={`text-lg sm:text-2xl font-bold ${remainingCategoryBudget >= 0 ? 'text-green-900' : 'text-red-900'}`}>
          ${remainingCategoryBudget?.toFixed(2)}
        </p>
      </div>
      <div className="bg-orange-50 p-3 sm:p-4 rounded-lg">
        <p className="text-xs sm:text-sm text-orange-600">
          Expended
        </p>
        <p className="text-lg sm:text-2xl font-bold text-orange-900">
          ${totalCategoryExpenses?.toFixed(2)}
        </p>
      </div>
    </div>
  );
}