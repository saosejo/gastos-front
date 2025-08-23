import React from 'react';
import { BarChart3, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import type { Category, Expense } from '../../types';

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
    const percentageUsed = category.budget > 0 ? (totalExpensesForCategory / category.budget) * 100 : 0;

    return {
      categoryName,
      budgetLimitAmount: category.budget,
      totalExpensesForCategory,
      remainingBudgetForCategory,
      percentageUsed,
      isOverBudget: remainingBudgetForCategory < 0,
    };
  });

  // Sort categories by percentage used (most critical first)
  const sortedCategories = budgetStatusByCategory.sort((a, b) => {
    if (a.isOverBudget && !b.isOverBudget) return -1;
    if (!a.isOverBudget && b.isOverBudget) return 1;
    return b.percentageUsed - a.percentageUsed;
  });

  const getStatusIcon = (category: any) => {
    if (category.isOverBudget) {
      return <TrendingDown className="w-4 h-4 text-red-500" />;
    } else if (category.percentageUsed > 80) {
      return <TrendingUp className="w-4 h-4 text-yellow-500" />;
    } else {
      return <Minus className="w-4 h-4 text-green-500" />;
    }
  };

  const getStatusColor = (category: any) => {
    if (category.isOverBudget) {
      return 'border-red-200 bg-red-50';
    } else if (category.percentageUsed > 80) {
      return 'border-yellow-200 bg-yellow-50';
    } else {
      return 'border-green-200 bg-green-50';
    }
  };

  const getProgressColor = (category: any) => {
    if (category.isOverBudget) {
      return 'bg-red-500';
    } else if (category.percentageUsed > 80) {
      return 'bg-yellow-500';
    } else {
      return 'bg-green-500';
    }
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <BarChart3 className="w-5 h-5 text-blue-600" />
        <h3 className="text-lg font-semibold text-gray-900">Budget Overview</h3>
      </div>

      {/* Mobile-First Category Comparison Grid */}
      <div className="grid grid-cols-1 gap-3">
        {sortedCategories.map((category) => (
          <div
            key={category.categoryName}
            className={`border rounded-lg p-4 ${getStatusColor(category)} transition-all hover:shadow-md`}
          >
            {/* Category Header */}
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                {getStatusIcon(category)}
                <h4 className="font-medium text-gray-900">{category.categoryName}</h4>
              </div>
              <div className="text-right">
                <div className="text-sm text-gray-600">Used</div>
                <div className="text-lg font-bold text-gray-900">
                  {category.percentageUsed.toFixed(1)}%
                </div>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="mb-3">
              <div className="flex justify-between text-xs text-gray-600 mb-1">
                <span>${category.totalExpensesForCategory.toFixed(2)}</span>
                <span>${category.budgetLimitAmount.toFixed(2)}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className={`h-2 rounded-full transition-all duration-300 ${getProgressColor(category)}`}
                  style={{ 
                    width: `${Math.min(category.percentageUsed, 100)}%`,
                    maxWidth: '100%'
                  }}
                ></div>
              </div>
            </div>

            {/* Key Metrics Row */}
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="bg-white/50 rounded p-2">
                <div className="text-xs text-gray-600">Budget</div>
                <div className="text-sm font-semibold text-blue-900">
                  ${category.budgetLimitAmount.toFixed(2)}
                </div>
              </div>
              <div className="bg-white/50 rounded p-2">
                <div className="text-xs text-gray-600">Spent</div>
                <div className="text-sm font-semibold text-orange-900">
                  ${category.totalExpensesForCategory.toFixed(2)}
                </div>
              </div>
              <div className="bg-white/50 rounded p-2">
                <div className="text-xs text-gray-600">Left</div>
                <div className={`text-sm font-semibold ${
                  category.isOverBudget ? 'text-red-900' : 'text-green-900'
                }`}>
                  ${Math.abs(category.remainingBudgetForCategory).toFixed(2)}
                </div>
              </div>
            </div>

            {/* Status Message */}
            <div className="mt-3 text-center">
              <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                category.isOverBudget 
                  ? 'bg-red-100 text-red-800' 
                  : category.percentageUsed > 80 
                    ? 'bg-yellow-100 text-yellow-800'
                    : 'bg-green-100 text-green-800'
              }`}>
                {category.isOverBudget 
                  ? `Over budget by $${Math.abs(category.remainingBudgetForCategory).toFixed(2)}`
                  : category.percentageUsed > 80 
                    ? 'Warning: Near budget limit'
                    : 'On track'
                }
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Summary Stats */}
      {sortedCategories.length > 0 && (
        <div className="mt-4 p-3 bg-gray-50 rounded-lg">
          <div className="grid grid-cols-2 gap-4 text-center">
            <div>
              <div className="text-xs text-gray-600">Categories</div>
              <div className="text-lg font-bold text-gray-900">{sortedCategories.length}</div>
            </div>
            <div>
              <div className="text-xs text-gray-600">Over Budget</div>
              <div className="text-lg font-bold text-red-600">
                {sortedCategories.filter(c => c.isOverBudget).length}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}