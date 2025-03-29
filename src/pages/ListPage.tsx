import { useState, useEffect } from 'react';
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
    shareList,
    setSelectedListId,
    addCategory,
    loadLists,
    deleteCategory
  } = useExpenseLists();

  const [isCreatingList, setIsCreatingList] = useState(false);
  const [tempCategories, setTempCategories] = useState<Category[]>([]); // Temporary categories during creation


  useEffect(() => {
      loadLists();
  }, [loadLists]);

  const handleAddTempCategory = (name: Category) => {
    const newCategory = name;
    setTempCategories((prev) => [...prev, name]);
  };
  const handleDeleteTempCategory = (categoryId: string) => {
    setTempCategories((prev) => prev.filter((cat) => cat.name !== categoryId ));
  };

 const handleCreateList = (data: ExpenseList) => {
  const newList = {
    _id: generateId(), // Temporary unique ID for frontend
    name: data.name,
    budget: data.budget, // Match the correct property name
    categories: tempCategories,
    expenses: [],
    sharedWith: [],
    createdBy: data.createdBy as User,
    recurrence: data.recurrence
  };

  createList(newList); // Pass the correctly structured object
  setTempCategories([]); // Clear temporary categories after creating the list
  setIsCreatingList(false);
  };
  const renderContent = () => {
    if (isCreatingList) {
      return (
        <CreateListPage
        onSubmit={handleCreateList}
        onCancel={() => {
          setIsCreatingList(false);
          setTempCategories([]); // Clear temp categories on cancel
        }}
        onAddCategory={(name: Category) => handleAddTempCategory(name)} // Pass category name
        onDeleteCategory={(id: string) => handleDeleteTempCategory(id)} // Pass category ID
        tempCategories={tempCategories} // Pass current temp categories
        />
      );
    }

    if (selectedList) {
      return (
        <ExpenseListDetails 
          list={selectedList}
          onBack={() => setSelectedListId('')}
          onAddExpense ={(data)=>{
            addExpense(selectedList._id, data);
          }}
          onShare = {(data)=>{
            shareList(selectedList._id, data);
          }}
          onDeleteExpense= {(data)=>{
            deleteExpense(selectedList._id, data);
          }}
          onAddCategory ={(data)=>{
            addCategory(selectedList._id, data);
          }}
          onDeleteCategory ={(data)=>{
            deleteCategory(selectedList._id, data);
          }}
        />
      );
    }

    return (
      <ListsView
        lists={lists}
        onCreateList={() => setIsCreatingList(true)} // Switch to CreateListPage
        onSelectList={setSelectedListId}
        onShareList={
          (data)=>{
            shareList('', data);
          }
        }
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
