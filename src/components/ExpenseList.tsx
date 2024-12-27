import React, { useState } from 'react';
import { Share2 } from 'lucide-react';
import { BudgetStatus } from './budget/BudgetStatus';
import { ExpenseTable } from './expense/ExpenseTable';
import { ExpenseCard } from './expense/ExpenseCard';
import { ManageCategories } from './category/ManageCategories';
import { ShareListModal } from './sharing/ShareListModal';
import type { ExpenseList as ExpenseListType, Category } from '../types';

interface ExpenseListProps {
  list: ExpenseListType;
  onShare: (listId: string, email: string) => void;
  onDeleteExpense: (expenseId: string) => void;
  onAddCategory: (category: Category) => void;
  onDeleteCategory: (listId: string, categoryId: string) => void;
}

export function ExpenseList({
  list,
  onShare,
  onDeleteExpense,
  onAddCategory,
  onDeleteCategory
}: ExpenseListProps) {
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const getCategoryById = (categoryId: string) => 
    list.categories.find(cat => cat.id === categoryId);
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="p-4 sm:p-6  border-gray-200">
          <div className="flex justify-between items-center">
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900">{list.name}</h2>
            <button
              onClick={() => setIsShareModalOpen(true)}
              className="p-2 text-gray-600 hover:text-gray-900"
            >
              <Share2 className="w-5 h-5" />
            </button>
          </div>
          
          <BudgetStatus budgetLimit={list.budgetLimit} expenses={list.expenses} />
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <ExpenseTable
          expenses={list.expenses}
          categories={list.categories}
          onDeleteExpense={onDeleteExpense}
        />
      </div>

      <ShareListModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        onShare={(email) => onShare(list.id, email)}
        listName={list.name}
      />
    </div>
  );
}