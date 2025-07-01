import React from 'react';
import { ExpenseForm } from './ExpenseForm';
import { ExpenseList } from './ExpenseList';
import { ManageCategories } from '../category/ManageCategories';
import type { ExpenseList as ExpenseListType, Expense, Category } from '../../types';
import type { User } from '../../types';

interface ExpenseListDetailsProps {
  list: ExpenseListType;
  onBack: () => void;
  onAddExpense: (data: Expense) => void;
  onShare: (data: string) => void;
  onDeleteExpense: (expenseId: string) => void;
  onUpdateExpense: (expenseId: string, updatedExpense: Partial<Expense>) => void;
  onAddCategory: (category: Category) => void;
  onDeleteCategory: (categoryId: Category) => void;
  onUpdateCategory: (oldCategory: Category, updatedCategory: Category) => void;
  currentDate?: string;
  onNavigatePeriod?: (date: string) => void;
}

export function ExpenseListDetails({
  list,
  onBack,
  onAddExpense,
  onShare,
  onDeleteExpense,
  onUpdateExpense,
  onAddCategory,
  onDeleteCategory,
  onUpdateCategory,
  currentDate,
  onNavigatePeriod,
}: ExpenseListDetailsProps) {
  const handleAddExpense = (data: { amount: number; description: string; categoryId: string; date: string }) => {
    const newExpense: Expense = {
      _id: crypto.randomUUID(), // Generate a unique ID for the new expense
      amount: data.amount,
      description: data.description,
      category: { _id: '', name: data.categoryId, budget: 0 } as Category,
      date: data.date,
      createdBy: { _id: '', name: '', email: '' } as User,
      listId: list._id, // Use the current list's ID
    };

    // Call the onAddExpense function passed from ListPage
    onAddExpense(newExpense);
  };

  const handleDeleteExpense = (expenseId: string) => {
    // Call the onDeleteExpense function passed from ListPage
    onDeleteExpense(expenseId);
  };

  return (
    <div className="space-y-4 sm:space-y-8">
      <div className="flex justify-between items-center">
        <button
          onClick={onBack}
          className="text-blue-600 hover:text-blue-700 font-medium"
        >
          ← Back to Lists
        </button>
      </div>
      <ExpenseForm
        categories={list.categories.map(cat => cat)}
        onSubmit={handleAddExpense}
      />
      <ManageCategories
        categories={list.categories}
        onAddCategory={onAddCategory}
        onDeleteCategory={onDeleteCategory}
        onUpdateCategory={onUpdateCategory}
      />
      <ExpenseList
        list={list}
        onShare={onShare}
        onDeleteExpense={handleDeleteExpense}
        onUpdateExpense={onUpdateExpense}
        onAddCategory={onAddCategory}
        onDeleteCategory={onDeleteCategory}
        currentDate={currentDate}
        onNavigatePeriod={onNavigatePeriod}
      />
    </div>
  );
}