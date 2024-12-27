import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { QuickExpenseModal } from './QuickExpenseModal';
import { useExpenseLists } from '../../hooks/useExpenseLists';

export function QuickExpensePage() {
  const { listId } = useParams();
  const navigate = useNavigate();
  const { lists, loadLists, addExpense } = useExpenseLists();

  // Fetch lists on mount to ensure fresh data
  useEffect(() => {
    loadLists();
  }, [loadLists]);

  // Find the list based on listId
  const list = lists.find((l) => l.id === listId);

  if (!list) {
    return <div>Loading or list not found...</div>;
  }

  const handleClose = () => {
    navigate('/lists'); // Navigate back to the lists page on close
  };

  const handleSubmit = (data: { amount: number; description: string; categoryId: string }) => {
    addExpense(listId!, data); // Add the expense to the list
    handleClose(); // Close the modal after submission
  };

  return (
    <QuickExpenseModal
      onClose={handleClose}
      onSubmit={handleSubmit}
      categories={list.categories}
      listName={list.name}
    />
  );
}
