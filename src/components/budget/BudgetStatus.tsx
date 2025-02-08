import React from 'react';
import { calculateBudgetStatus } from '../../utils/budget';
import { CategoryBudgetStatus } from './CategoryBudgetStatus'; // Import the new component
import type { Expense } from '../../types';

interface BudgetStatusProps {
  budgetLimit: number;
  expenses: Expense[];
}

export function BudgetStatus({ budgetLimit, expenses }: BudgetStatusProps) {
  const { remainingBudget } = calculateBudgetStatus(budgetLimit, expenses);
  const totalExpenses = expenses.reduce((total, expense) => total + expense.amount, 0);

  // Group expenses by category
  const expensesByCategory = expenses.reduce((acc, expense) => {
    if (!acc[expense.category]) {
      acc[expense.category] = [];
    }
    acc[expense.category].push(expense);
    return acc;
  }, {} as Record<string, Expense[]>);

  return (
    <div>
      {/* Display overall budget status */}
      <div className="mt-4 grid grid-cols-3 gap-3 sm:gap-4">
        <div className="bg-blue-50 p-3 sm:p-4 rounded-lg">
          <p className="text-xs sm:text-sm text-blue-600">Budget Limit</p>
          <p className="text-lg sm:text-2xl font-bold text-blue-900">
            ${budgetLimit?.toFixed(2)}
          </p>
        </div>
        <div className={`p-3 sm:p-4 rounded-lg ${remainingBudget >= 0 ? 'bg-green-50' : 'bg-red-50'}`}>
          <p className={`text-xs sm:text-sm ${remainingBudget >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            Remaining
          </p>
          <p className={`text-lg sm:text-2xl font-bold ${remainingBudget >= 0 ? 'text-green-900' : 'text-red-900'}`}>
            ${remainingBudget?.toFixed(2)}
          </p>
        </div>
        <div className="bg-orange-50 p-3 sm:p-4 rounded-lg">
          <p className="text-xs sm:text-sm text-orange-600">
            Expended
          </p>
          <p className="text-lg sm:text-2xl font-bold text-orange-900">
            ${totalExpenses?.toFixed(2)}
          </p>
        </div>
      </div>

      {/* Display budget status for each category */}
      {Object.entries(expensesByCategory).map(([category, categoryExpenses]) => (
        <div key={category} className="mt-6">
          <h3 className="text-lg font-semibold text-gray-900">{category}</h3>
          <CategoryBudgetStatus
            budgetLimit={budgetLimit}
            expenses={categoryExpenses}
            category={category}
          />
        </div>
      ))}
    </div>
  );
}