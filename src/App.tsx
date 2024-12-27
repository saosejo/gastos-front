import React, { useEffect, useState } from 'react';
import { DesktopHeader } from './components/layout/DesktopHeader';
//import { CreateListModal } from './components/CreateListModal';
import { BottomNav } from './components/navigation/BottomNav';
import { UserProfile } from './components/dashboard/UserProfile';
import { Sidebar } from './components/layout/Sidebar';
import { ListView } from './components/views/ListView';
import { AuthPage } from './pages/AuthPage';
import { useExpenseLists } from './hooks/useExpenseLists';
import { useAuth } from './hooks/useAuth';

function App() {
  const { user, loading } = useAuth();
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
  const [view, setView] = useState<'dashboard' | 'lists' | 'profile'>('lists');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  useEffect(() => {
    if (user) {
      loadLists();
    }
  }, [user, loadLists]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    );
  }

  if (!user) {
    return <AuthPage />;
  }

  const handleSelectList = (listId: string) => {
    setSelectedListId(listId);
  };

  const renderContent = () => {
    switch (view) {
      case 'lists':
        return (
          <ListView
            lists={lists}
            selectedList={selectedList}
            onCreateList={() => setIsCreateModalOpen(true)}
            onSelectList={handleSelectList}
            onShareList={shareList}
            onDeleteList={deleteList}
            onAddExpense={addExpense}
            onDeleteExpense={deleteExpense}
            onAddCategory={addCategory}
            onDeleteCategory={deleteCategory}
          />
        );
      
      case 'profile':
        return <UserProfile />;
      
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 pb-20 lg:pb-0">
      <Sidebar
        isCollapsed={isSidebarCollapsed}
        onToggle={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
        lists={lists}
        selectedListId={selectedListId}
        onSelectList={handleSelectList}
      />

      <div className={`transition-all duration-300 ${
        isSidebarCollapsed ? 'lg:ml-16' : 'lg:ml-64'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
          <DesktopHeader onCreateClick={() => setIsCreateModalOpen(true)} />
          {renderContent()}
        </div>
      </div>

      <BottomNav
        activeView={view}
        onViewChange={setView}
        notificationCount={2}
      />

      {/* <CreateListModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSubmit={createList}
      /> */}
    </div>
  );
}

export default App;