import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useExpenseLists } from '../hooks/useExpenseLists';
import { CreateListForm, type NewList } from '../components/list/CreateListForm';
import { ExpenseListDetails } from '../components/expense/ExpenseListDetails';
import { ListsView } from '../components/list/ListsView';
import { ErrorMessage } from '../components/ui/fields';
import { buttonStyles } from '../components/ui/styles';
import type { Recurrence } from '../types';
import { generateId } from '../utils/generateId';
import { shownDate } from '../utils/period';

export function ListPage() {
  const {
    userId,
    isLoading,
    error,
    lists,
    selectedList,
    createList,
    deleteList,
    addExpense,
    deleteExpense,
    updateExpense,
    shareList,
    setSelectedListId,
    addCategory,
    loadLists,
    deleteCategory,
    updateCategory,
    currentDate,
    navigateToPeriod,
  } = useExpenseLists();

  const { listId } = useParams();
  const navigate = useNavigate();
  const [isCreatingList, setIsCreatingList] = useState(false);

  useEffect(() => {
    loadLists();
  }, [loadLists]);

  useEffect(() => {
    setSelectedListId(listId ?? '');
  }, [listId, setSelectedListId]);

  const handleCreateList = async ({ name, categories, recurrence }: NewList) => {
    await createList({
      _id: generateId(),
      name,
      budget: 0,
      categories,
      expenses: [],
      sharedWith: [],
      createdBy: { _id: '', name: '', email: '' },
      recurrence: recurrence ?? ({} as Recurrence),
    });
    setIsCreatingList(false);
    navigate('/lists');
  };

  if (isCreatingList) {
    return <CreateListForm onSubmit={handleCreateList} onCancel={() => setIsCreatingList(false)} />;
  }

  if (isLoading) {
    return <p role="status" className="py-12 text-center text-slate-500">Loading your lists…</p>;
  }

  if (error) {
    return (
      <div className="mx-auto max-w-sm space-y-3 text-center">
        <ErrorMessage>{error}</ErrorMessage>
        <button onClick={() => loadLists()} className={buttonStyles.secondary}>Try again</button>
      </div>
    );
  }

  if (listId) {
    if (!selectedList) {
      return (
        <p className="py-12 text-center text-slate-600">
          That list was not found. <Link to="/lists" className="font-medium text-blue-700">See your lists</Link>
        </p>
      );
    }
    return (
      <ExpenseListDetails
        list={selectedList}
        onAddExpense={expense => addExpense(selectedList._id, expense)}
        onShare={email => shareList(selectedList._id, email)}
        onDeleteExpense={expenseId => deleteExpense(selectedList._id, expenseId)}
        onUpdateExpense={(expenseId, expense) => updateExpense(selectedList._id, expenseId, expense)}
        onAddCategory={category => addCategory(selectedList._id, category)}
        onDeleteCategory={category => deleteCategory(selectedList._id, category)}
        onUpdateCategory={(oldCategory, updated) => updateCategory(selectedList._id, oldCategory, updated)}
        currentDate={shownDate(selectedList.recurrence, currentDate)}
        onNavigatePeriod={navigateToPeriod}
      />
    );
  }

  return (
    <ListsView
      lists={lists}
      currentDate={currentDate}
      userId={userId}
      onCreateList={() => setIsCreatingList(true)}
      onShareList={shareList}
      onDeleteList={deleteList}
    />
  );
}
