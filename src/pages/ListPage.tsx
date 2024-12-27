import { useState } from 'react';
import { ListView } from '../components/views/ListView';
import { useExpenseLists } from '../hooks/useExpenseLists';
import { DesktopHeader } from '../components/layout/DesktopHeader';
import { QuickExpenseModal } from '../components/expense/QuickExpenseModal';
import { CreateListPage } from '../components/CreateListModal';
import { ExpenseListDetails } from '../components/expense/ExpenseListDetails';
import { DashboardView } from '../components/dashboard/DashboardView';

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
    deleteCategory
  } = useExpenseLists();

  const [isCreatingList, setIsCreatingList] = useState(false);
  const [isAddExpense, setAddExpense] = useState(false);

  const renderContent = () => {
    if (isCreatingList) {
      return (
        <CreateListPage
          onSubmit={(data) => {
            createList(data);
            setIsCreatingList(false); // Return to the list view after creating
          }}
          onCancel={() => setIsCreatingList(false)} // Go back to list view
        />
      );
    }

    if (selectedList) {
      return (
        <ExpenseListDetails 
          list={selectedList}
          onBack={() => setSelectedListId('')}
          onAddExpense ={(data)=>{
            addExpense(selectedList.id, data);
          }}
          onShare = {()=>{
            shareList(selectedList.id);
          }}
          onDeleteExpense= {(data)=>{
            deleteExpense(selectedList.id, data);
          }}
          onAddCategory ={(data)=>{
            addCategory(selectedList.id, data);
          }}
          onDeleteCategory ={(data)=>{
            deleteCategory(selectedList.id, data);
          }}
        />
      );
    }

    return (
      <DashboardView
        lists={lists}
        onCreateList={() => setIsCreatingList(true)} // Switch to CreateListPage
        onSelectList={setSelectedListId}
        onShareList={shareList}
        onDeleteList={deleteList}
        onAddExpense={() => setAddExpense(true)}
      />
    );
  };

  return (
    <div className="min-h-screen bg-gray-100 pb-20 lg:pb-0">
      <div className={`transition-all duration-300`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
          {/* <DesktopHeader onCreateClick={() => setIsCreatingList(true)} /> */}
          {renderContent()}
        </div>
      </div>
    </div>
  );
}
