import React from 'react';
import { Trash2, DollarSign } from 'lucide-react';
import type { Expense, Category } from '../../types';

interface ExpenseCardProps {
  expense: Expense;
  category?: Category;
  onDelete: () => void;
}

export function ExpenseCard({ expense, category, onDelete }: ExpenseCardProps) {
  return (
    <div className="p-4">
      <div className="flex justify-between items-start mb-2">
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-900">{expense.description}</p>
          <span
            className="mt-1 px-2 inline-flex text-xs leading-5 font-semibold rounded-full"
            style={{ backgroundColor: category?.color + '20', color: category?.color }}
          >
            {category?.name || 'Others'}
          </span>
        </div>
        <div className="flex items-center space-x-3">
          <div className="flex items-center text-sm font-medium text-gray-900">
            <DollarSign className="w-4 h-4 mr-1" />
            {expense.amount.toFixed(2)}
          </div>
          <button
            onClick={onDelete}
            className="text-red-600 hover:text-red-900"
          >
            <Trash2 className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}