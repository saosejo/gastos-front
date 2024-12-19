import React from 'react';
import { PlusCircle } from 'lucide-react';
import { UserProfile } from './UserProfile';
import { ExpenseListCard } from './ExpenseListCard';
import type { ExpenseList } from '../../types';

interface DashboardViewProps {
  lists: ExpenseList[];
  onCreateList: () => void;
  onSelectList: (id: string) => void;
  onShareList: (id: string) => void;
  onDeleteList: (id: string) => void;
  onAddExpense: (listId: string, data: { amount: number; description: string; categoryId: string }) => void;
}

export function DashboardView({
  lists,
  onCreateList,
  onSelectList,
  onShareList,
  onDeleteList,
  onAddExpense
}: DashboardViewProps) {
  return (
    <div className="space-y-6">
      <UserProfile />
      
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Your Expense Lists</h2>
        <button
          onClick={onCreateList}
          className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
        >
          <PlusCircle className="w-5 h-5 mr-2" />
          New List
        </button>
      </div>

      {lists.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg shadow-md">
          <div className="flex justify-center mb-4">
            <PlusCircle className="w-12 h-12 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No expense lists yet</h3>
          <p className="text-gray-500 mb-4">Create your first expense list to start tracking your expenses</p>
          <button
            onClick={onCreateList}
            className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
          >
            <PlusCircle className="w-5 h-5 mr-2" />
            Create List
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {lists.map(list => (
            <ExpenseListCard
              key={`list-card-${list.id}`}
              list={list}
              onSelect={onSelectList}
              onShare={onShareList}
              onDelete={onDeleteList}
              onAddExpense={onAddExpense}
            />
          ))}
        </div>
      )}
    </div>
  );
}