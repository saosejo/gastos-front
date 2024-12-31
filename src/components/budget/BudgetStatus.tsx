import React from 'react';
import { calculateBudgetStatus } from '../../utils/budget';
import type { Expense } from '../../types';

interface BudgetStatusProps {
  budgetLimit: number;
  expenses: Expense[];
}

export function BudgetStatus({ budgetLimit, expenses }: BudgetStatusProps) {
  const { remainingBudget } = calculateBudgetStatus(budgetLimit, expenses);
  
  return (
    <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4">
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
    </div>
  );
}