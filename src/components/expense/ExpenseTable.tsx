import React, { useState } from 'react';
import { Trash2, ArrowUpDown } from 'lucide-react';
import type { Expense, Category } from '../../types';

interface ExpenseTableProps {
  expenses: Expense[];
  categories: Category[];
  onDeleteExpense: (expenseId: string) => void;
}

type SortField = 'date' | 'amount';
type SortOrder = 'asc' | 'desc';

export function ExpenseTable({ expenses, categories, onDeleteExpense }: ExpenseTableProps) {
  const [sortField, setSortField] = useState<SortField>('date');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');

  const getCategoryById = (categoryId: string) => 
    categories.find(cat => cat.name === categoryId);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      // If clicking the same field, toggle the order
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      // If clicking a different field, set it as the new sort field with descending order
      setSortField(field);
      setSortOrder('desc');
    }
  };

  const sortedExpenses = [...expenses].sort((a, b) => {
    const multiplier = sortOrder === 'asc' ? 1 : -1;
    
    if (sortField === 'date') {
      return multiplier * (new Date(a.date).getTime() - new Date(b.date).getTime());
    } else {
      return multiplier * (a.amount - b.amount);
    }
  });

  return (
    <div className="space-y-4">
      {/* Sorting Controls */}
      <div className="flex gap-4 bg-white p-4 rounded-lg shadow-sm">
        <button
          onClick={() => handleSort('date')}
          className={`flex items-center gap-2 px-3 py-2 rounded-md transition-colors ${
            sortField === 'date' ? 'bg-blue-100 text-blue-700' : 'hover:bg-gray-100'
          }`}
        >
          <ArrowUpDown className="w-4 h-4" />
          Sort by Date
          {sortField === 'date' && (
            <span className="text-xs">
              ({sortOrder === 'asc' ? 'Oldest first' : 'Newest first'})
            </span>
          )}
        </button>
        <button
          onClick={() => handleSort('amount')}
          className={`flex items-center gap-2 px-3 py-2 rounded-md transition-colors ${
            sortField === 'amount' ? 'bg-blue-100 text-blue-700' : 'hover:bg-gray-100'
          }`}
        >
          <ArrowUpDown className="w-4 h-4" />
          Sort by Amount
          {sortField === 'amount' && (
            <span className="text-xs">
              ({sortOrder === 'asc' ? 'Lowest first' : 'Highest first'})
            </span>
          )}
        </button>
      </div>

      {/* Expenses List */}
      <div className="grid grid-cols-1 gap-4">
        {sortedExpenses.map((expense) => {
          const category = getCategoryById(expense?.category?.name || '');

          return (
            <div
              key={expense._id}
              className="bg-white rounded-lg shadow-md p-4 border border-gray-200"
            >
              {/* Expense Description */}
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm text-gray-500">
                    Category: {expense?.category?.name || ''}
                  </p>
                  <p className="text-sm text-gray-600 mt-1">
                    {expense.description}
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
    </div>
  );
}