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
    categories.find(cat => cat.name === categoryId);

  return (
    <div className="grid grid-cols-1  gap-4">
      {expenses.map((expense) => {
        const category = getCategoryById(expense?.category?.name || '');

        return (
          <div
            key={expense._id}
            className="bg-white rounded-lg shadow-md p-4 border border-gray-200"
          >
            {/* Expense Description */}
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-lg font-semibold text-gray-800">
                  {expense.description}
                </h3>
                <p className="text-sm text-gray-500">
                  Category: {expense?.category?.name || ''}
                </p>
              </div>
              <button
                onClick={() => onDeleteExpense(expense._id)}
                className="text-red-600 hover:text-red-800"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>

            {/* Amount */}
            <div className="mt-4">
              <p className="text-sm text-gray-600">Amount</p>
              <p className="text-xl font-bold text-gray-900">
                ${expense.amount}
              </p>
            </div>

            {/* Footer */}
            <div className="mt-4 flex justify-between text-sm text-gray-500">
              <span>Date: {new Date(expense.date).toLocaleDateString()}</span>
              <span>User: {expense.createdBy?.email || 'Unknown'}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}