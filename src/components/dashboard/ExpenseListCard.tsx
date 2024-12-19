import React, { useState } from 'react';
import { Share2, Trash2, ArrowRight, PlusCircle } from 'lucide-react';
import { calculateBudgetStatus } from '../../utils/budget';
import { QuickExpenseModal } from '../expense/QuickExpenseModal';
import type { ExpenseList } from '../../types';

interface ExpenseListCardProps {
  list: ExpenseList;
  onSelect: (id: string) => void;
  onShare: (id: string) => void;
  onDelete: (id: string) => void;
  onAddExpense: (listId: string, data: { amount: number; description: string; categoryId: string }) => void;
}

export function ExpenseListCard({
  list,
  onSelect,
  onShare,
  onDelete,
  onAddExpense
}: ExpenseListCardProps) {
  const [isQuickExpenseModalOpen, setIsQuickExpenseModalOpen] = useState(false);
  const { totalExpenses, remainingBudget, isOverBudget } = calculateBudgetStatus(
    list.budgetLimit,
    list.expenses
  );

  const percentageUsed = (totalExpenses / list.budgetLimit) * 100;
  const progressColor = isOverBudget ? 'bg-red-500' : percentageUsed > 80 ? 'bg-yellow-500' : 'bg-green-500';

  return (
    <>
      <div className="bg-white rounded-lg shadow-md p-6 transition-transform hover:scale-[1.02]">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">{list.name}</h3>
            <p className="text-sm text-gray-500">{list.expenses.length} expenses</p>
          </div>
          <div className="flex space-x-2">
            <button
              onClick={() => setIsQuickExpenseModalOpen(true)}
              className="p-2 text-blue-600 hover:text-blue-700 rounded-full hover:bg-blue-50"
              title="Quick Add Expense"
            >
              <PlusCircle className="w-5 h-5" />
            </button>
            <button
              onClick={() => onShare(list.id)}
              className="p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100"
            >
              <Share2 className="w-5 h-5" />
            </button>
            <button
              onClick={() => onDelete(list.id)}
              className="p-2 text-gray-400 hover:text-red-600 rounded-full hover:bg-gray-100"
            >
              <Trash2 className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Budget</span>
            <span className="font-medium">${list.budgetLimit.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Spent</span>
            <span className="font-medium">${totalExpenses.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Remaining</span>
            <span className={`font-medium ${isOverBudget ? 'text-red-600' : 'text-green-600'}`}>
              ${remainingBudget.toFixed(2)}
            </span>
          </div>

          <div className="relative pt-1">
            <div className="overflow-hidden h-2 text-xs flex rounded bg-gray-100">
              <div
                style={{ width: `${Math.min(percentageUsed, 100)}%` }}
                className={`shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center ${progressColor} transition-all duration-500`}
              />
            </div>
          </div>
        </div>

        <button
          onClick={() => onSelect(list.id)}
          className="mt-4 w-full flex items-center justify-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        >
          View Details
          <ArrowRight className="w-4 h-4 ml-2" />
        </button>
      </div>

      <QuickExpenseModal
        isOpen={isQuickExpenseModalOpen}
        onClose={() => setIsQuickExpenseModalOpen(false)}
        onSubmit={(data) => onAddExpense(list.id, data)}
        categories={list.categories}
        listName={list.name}
      />
    </>
  );
}