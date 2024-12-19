import React from 'react';
import { Trash2 } from 'lucide-react';
import type { Expense, Category } from '../../types';

interface ExpenseTableProps {
  expenses: Expense[];
  categories: Category[];
  onDeleteExpense: (expenseId: string) => void;
}

export function ExpenseTable({ expenses, categories, onDeleteExpense }: ExpenseTableProps) {
  const getCategoryById = (categoryId: string) => 
    categories.find(cat => cat.id === categoryId);

  return (
    <table className="min-w-full divide-y divide-gray-200">
      <thead className="bg-gray-50">
        <tr>
          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
            Description
          </th>
          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
            Category
          </th>
          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
            Amount
          </th>
          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
            Actions
          </th>
        </tr>
      </thead>
      <tbody className="bg-white divide-y divide-gray-200">
        {expenses.map((expense) => {
          const category = getCategoryById(expense.categoryId);
          return (
            <tr key={expense.id}>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {expense.description}
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <span
                  className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full"
                  style={{ backgroundColor: category?.color + '20', color: category?.color }}
                >
                  {category?.name || 'Others'}
                </span>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                ${expense.amount.toFixed(2)}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                <button
                  onClick={() => onDeleteExpense(expense.id)}
                  className="text-red-600 hover:text-red-900"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}