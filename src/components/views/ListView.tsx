import React from 'react';
import { DashboardView } from '../dashboard/DashboardView';
import { ExpenseForm } from '../ExpenseForm';
import { ExpenseList } from '../ExpenseList';
import type { ExpenseList as ExpenseListType } from '../../types';

interface ListViewProps {
  lists: ExpenseListType[];
  selectedList: ExpenseListType | undefined;
  onCreateList: () => void;
  onSelectList: (id: string) => void;
  onShareList: (id: string) => void;
  onDeleteList: (id: string) => void;
  onAddExpense: (listId: string, data: { amount: number; description: string; categoryId: string }) => void;
  onDeleteExpense: (listId: string, expenseId: string) => void;
  onAddCategory: (listId: string, category: any) => void;
  onDeleteCategory: (listId: string, categoryId: string) => void;
}

export function ListView({
  lists,
  selectedList,
  onCreateList,
  onSelectList,
  onShareList,
  onDeleteList,
  onAddExpense,
  onDeleteExpense,
  onAddCategory,
  onDeleteCategory
}: ListViewProps) {
  //if (!lists.length) {
    return (
      <DashboardView
        lists={lists}
        onCreateList={onCreateList}
        onSelectList={onSelectList}
        onShareList={onShareList}
        onDeleteList={onDeleteList}
        onAddExpense={onAddExpense}
      />
    );
  //}

  // if (selectedList) {
  //   return (
  //     <div className="space-y-4">
  //       <ExpenseForm
  //         categories={selectedList.categories}
  //         onSubmit={(data) => onAddExpense(selectedList.id, data)}
  //       />
  //       <ExpenseList
  //         list={selectedList}
  //         onShare={onShareList}
  //         onDeleteExpense={onDeleteExpense}
  //         onAddCategory={onAddCategory}
  //         onDeleteCategory={onDeleteCategory}
  //       />
  //     </div>
  //   );
  //}

  return (
    <DashboardView
      lists={lists}
      onCreateList={onCreateList}
      onSelectList={onSelectList}
      onShareList={onShareList}
      onDeleteList={onDeleteList}
      onAddExpense={onAddExpense}
    />
  );
}