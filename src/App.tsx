import React, { useEffect, useState } from 'react';
import { MobileHeader } from './components/layout/MobileHeader';
import { DesktopHeader } from './components/layout/DesktopHeader';
import { ExpenseList } from './components/ExpenseList';
import { ExpenseForm } from './components/ExpenseForm';
import { CreateListModal } from './components/CreateListModal';
import { ListSidebar } from './components/sidebar/ListSidebar';
import { MobileSidebar } from './components/sidebar/MobileSidebar';
import { useExpenseLists } from './hooks/useExpenseLists';
import { DashboardView } from './components/dashboard/DashboardView';

function App() {
  const {
    lists,
    selectedListId,
    selectedList,
    setSelectedListId,
    loadLists,
    createList,
    deleteList,
    addExpense,
    deleteExpense,
    shareList,
    addCategory,
    deleteCategory
  } = useExpenseLists();
  
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [view, setView] = useState<'dashboard' | 'list'>('dashboard');

  useEffect(() => {
    loadLists();
  }, [loadLists]);

  const handleSelectList = (listId: string) => {
    setSelectedListId(listId);
    setView('list');
  };

  const handleBackToDashboard = () => {
    setSelectedListId(null);
    setView('dashboard');
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
        <MobileHeader
          onMenuClick={() => setIsSidebarOpen(true)}
          onCreateClick={() => setIsCreateModalOpen(true)}
        />

        <DesktopHeader
          onCreateClick={() => setIsCreateModalOpen(true)}
        />

        <div className="lg:grid lg:grid-cols-4 lg:gap-8">
          <MobileSidebar
            isOpen={isSidebarOpen}
            onClose={() => setIsSidebarOpen(false)}
            lists={lists}
            selectedListId={selectedListId}
            onSelectList={handleSelectList}
          />

          <div className="hidden lg:block lg:col-span-1">
            <ListSidebar
              lists={lists}
              selectedListId={selectedListId}
              onSelectList={handleSelectList}
            />
          </div>

          <div className="lg:col-span-3 space-y-4 sm:space-y-8">
            {view === 'dashboard' ? (
              <DashboardView
                lists={lists}
                onCreateList={() => setIsCreateModalOpen(true)}
                onSelectList={handleSelectList}
                onShareList={shareList}
                onDeleteList={deleteList}
                onAddExpense={addExpense}
              />
            ) : selectedList && (
              <div className="space-y-4">
                <button
                  onClick={handleBackToDashboard}
                  className="text-blue-600 hover:text-blue-700 font-medium flex items-center"
                >
                  <span className="mr-2">←</span> Back to Dashboard
                </button>
                <ExpenseForm
                  categories={selectedList.categories}
                  onSubmit={(data) => addExpense(selectedList.id, data)}
                />
                <ExpenseList
                  list={selectedList}
                  onShare={shareList}
                  onDeleteExpense={deleteExpense}
                  onAddCategory={addCategory}
                  onDeleteCategory={deleteCategory}
                />
              </div>
            )}
          </div>
        </div>
      </div>

      <CreateListModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSubmit={createList}
      />
    </div>
  );
}
export default App; // Ensure this line is present