import React, { useState } from 'react';
import { ExpenseForm } from '../ExpenseForm';
import { ExpenseList } from '../ExpenseList';
import { useExpenseLists } from '../../hooks/useExpenseLists';
import { ManageCategories } from '../category/ManageCategories';
import type { ExpenseList as ExpenseListType, Expense } from '../../types';
import type { Category } from '../../types';

interface ExpenseListDetailsProps {
  list: ExpenseListType;
  onBack: () => void;
  onAddExpense: (data: Expense) => void;
  onShare: (listId: string) => void;
  onDeleteExpense: (expenseId: string) => void;
  onAddCategory: (category: string) => void;
  onDeleteCategory: (categoryId: string) => void;
}

export function ExpenseListDetails({
  list,
  onBack,
  onAddExpense,
  onShare,
  onDeleteExpense,
  onAddCategory,
  onDeleteCategory
}: ExpenseListDetailsProps) {

  const [expenses, setExpenses] = useState<Expense[]>(list.expenses);

  const handleAddExpense = (data: { amount: number; description: string; categoryId: string }) => {
    const newExpense: Expense = {
      id: crypto.randomUUID(), // Generate unique ID for the new expense
      amount: data.amount,
      description: data.description,
      categoryId: data.categoryId,
      date: new Date().toISOString(),
      userId: localStorage.getItem('user_id') ?? '', // Replace with actual user data
      listId: ''
    };
    onAddExpense(newExpense);
    setExpenses((prevExpenses) => [...prevExpenses, newExpense]);
  };

  const handleDeleteExpense = (expenseId: string) => {
    setExpenses((prevExpenses) => prevExpenses.filter(expense => expense.id !== expenseId));
    onDeleteExpense(expenseId);
  };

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
        categories={list.categories.map(cat => cat)}
        onSubmit={handleAddExpense}
      />
      <ManageCategories
        categories={list.categories}
        onAddCategory={onAddCategory}
        onDeleteCategory={onDeleteCategory}
      />
      <ExpenseList
        list={{ ...list, expenses }}
        onShare={onShare}
        onDeleteExpense={handleDeleteExpense}
        onAddCategory={onAddCategory}
        onDeleteCategory={onDeleteCategory}
      />
    </div>
  );
}