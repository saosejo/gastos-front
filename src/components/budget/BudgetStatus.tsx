import React from 'react';
import { calculateBudgetStatus } from '../../utils/budget';
import { CategoryBudgetStatus } from './CategoryBudgetStatus'; // Import the new component
import type { Category, Expense } from '../../types';
import { Cat } from 'lucide-react';

interface BudgetStatusProps {
  categories: Category[];
  expenses: Expense[];
}

export function BudgetStatus({ categories, expenses }: BudgetStatusProps) {
  // Group expenses by category, defaulting to "no category" if no category is provided
  const expensesByCategory = expenses.reduce((acc, expense) => {
    const categoryName = expense.category?.name || 'No Category';
    if (!acc[categoryName]) {
      acc[categoryName] = [];
    }
    acc[categoryName].push(expense);
    return acc;
  }, {} as Record<string, Expense[]>);

  // Calculate budget status for each category
  const budgetStatusByCategory = Object.entries(expensesByCategory).map(([categoryName, categoryExpenses]) => {
    const category = categories.find(cat => cat.name === categoryName) || { name: categoryName, budget: 0 };
    const totalExpensesForCategory = categoryExpenses.reduce((sum, expense) => sum + expense.amount, 0);
    const remainingBudgetForCategory = category.budget - totalExpensesForCategory;

    return {
      categoryName,
      budgetLimitAmount: category.budget,
      totalExpensesForCategory,
      remainingBudgetForCategory,
    };
  });

  return (
    <div>
      {budgetStatusByCategory.map(({ categoryName, budgetLimitAmount, totalExpensesForCategory, remainingBudgetForCategory }) => (
        <div key={categoryName} className="mt-4 grid grid-cols-4 gap-3 sm:gap-4">
          <div className="">
            {categoryName} {/* Render the category name (a string) instead of the category object */}
          </div>
          <div className="bg-blue-50 p-3 sm:p-4 rounded-lg">
            <p className="text-xs sm:text-sm text-blue-600">Budget Limit</p>
            <p className="text-lg sm:text-2xl font-bold text-blue-900">
              ${budgetLimitAmount.toFixed(2)}
            </p>
          </div>
          <div className={`p-3 sm:p-4 rounded-lg ${remainingBudgetForCategory >= 0 ? 'bg-green-50' : 'bg-red-50'}`}>
            <p className={`text-xs sm:text-sm ${remainingBudgetForCategory >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              Remaining
            </p>
            <p className={`text-lg sm:text-2xl font-bold ${remainingBudgetForCategory >= 0 ? 'text-green-900' : 'text-red-900'}`}>
              ${remainingBudgetForCategory.toFixed(2)}
            </p>
          </div>
          <div className="bg-orange-50 p-3 sm:p-4 rounded-lg">
            <p className="text-xs sm:text-sm text-orange-600">
              Expended
            </p>
            <p className="text-lg sm:text-2xl font-bold text-orange-900">
              ${totalExpensesForCategory.toFixed(2)}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}