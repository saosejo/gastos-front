import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useExpenseLists } from '../hooks/useExpenseLists';
import { CreateListPage } from '../components/list/CreateListModal';
import { ExpenseListDetails } from '../components/expense/ExpenseListDetails';
import { ListsView } from '../components/list/ListsView';
import type { Category, ExpenseList, User } from '../types';
import { generateId } from '../utils/generateId';

export function ListPage() {
  const {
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
    navigateToPeriod
  } = useExpenseLists();

  const { listId } = useParams();
  const navigate = useNavigate();
  const [isCreatingList, setIsCreatingList] = useState(false);
  const [tempCategories, setTempCategories] = useState<Category[]>([]);

  useEffect(() => {
    loadLists();
  }, [loadLists]);

  useEffect(() => {
    if (listId) {
      setSelectedListId(listId);
    }
  }, [listId, setSelectedListId]);

  const handleAddTempCategory = (name: Category) => {
    const newCategory = name;
    setTempCategories((prev) => [...prev, name]);
  };

  const handleDeleteTempCategory = (categoryId: string) => {
    setTempCategories((prev) => prev.filter((cat) => cat.name !== categoryId));
  };

  const handleCreateList = (data: ExpenseList) => {
    const newList = {
      _id: generateId(),
      name: data.name,
      budget: data.budget,
      categories: tempCategories,
      expenses: [],
      sharedWith: [],
      createdBy: data.createdBy as User,
      recurrence: data.recurrence
    };

    createList(newList);
    setTempCategories([]);
    setIsCreatingList(false);
  };

  const handleBackToLists = () => {
    setSelectedListId('');
    navigate('/lists');
  };

  const renderContent = () => {
    if (isCreatingList) {
      return (
        <CreateListPage
          onSubmit={handleCreateList}
          onCancel={() => {
            setIsCreatingList(false);
            setTempCategories([]);
          }}
          onAddCategory={(name: Category) => handleAddTempCategory(name)}
          onDeleteCategory={(id: string) => handleDeleteTempCategory(id)}
          tempCategories={tempCategories}
        />
      );
    }

    if (listId && selectedList) {
      return (
        <ExpenseListDetails
          list={selectedList}
          onBack={handleBackToLists}
          onAddExpense={(data) => {
            addExpense(selectedList._id, data);
          }}
          onShare={(data) => {
            shareList(selectedList._id, data);
          }}
          onDeleteExpense={(data) => {
            deleteExpense(selectedList._id, data);
          }}
          onUpdateExpense={(expenseId, updatedExpense) => {
            updateExpense(selectedList._id, expenseId, updatedExpense);
          }}
          onAddCategory={(data) => {
            addCategory(selectedList._id, data);
          }}
          onDeleteCategory={(data) => {
            deleteCategory(selectedList._id, data);
          }}
          onUpdateCategory={(oldCategory, updatedCategory) => {
            updateCategory(selectedList._id, oldCategory, updatedCategory);
          }}
          currentDate={currentDate}
          onNavigatePeriod={navigateToPeriod}
        />
      );
    }

    return (
      <ListsView
        lists={lists}
        currentDate={currentDate}
        onCreateList={() => setIsCreatingList(true)}
        onSelectList={setSelectedListId}
        onShareList={(data) => {
          shareList('', data);
        }}
        onDeleteList={deleteList}
      />
    );
  };

  return (
    <div className="min-h-screen bg-gray-100 pb-20 lg:pb-0">
      <div className={`transition-all duration-300`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
          {renderContent()}
        </div>
      </div>
    </div>
  );
}
