import React from 'react';
import { ExpenseForm } from '../ExpenseForm';
import { ExpenseList } from '../ExpenseList';
import type { ExpenseList as ExpenseListType } from '../../types';

interface ExpenseListDetailsProps {
  list: ExpenseListType;
  onBack: () => void;
  onAddExpense: (data: { amount: number; description: string; categoryId: string }) => void;
  onShare: (listId: string) => void;
  onDeleteExpense: (expenseId: string) => void;
}

export function ExpenseListDetails({
  list,
  onBack,
  onAddExpense,
  onShare,
  onDeleteExpense
}: ExpenseListDetailsProps) {
  return (
    <div className="space-y-4 sm:space-y-8">
      <div className="flex justify-between items-center">
        <button
          onClick={onBack}
          className="text-blue-600 hover:text-blue-700 font-medium"
        >
          ← Back to Dashboard
        </button>
      </div>
      <ExpenseForm
        categories={list.categories}
        onSubmit={onAddExpense}
      />
      <ExpenseList
        list={list}
        onShare={onShare}
        onDeleteExpense={onDeleteExpense}
      />
    </div>
  );
}