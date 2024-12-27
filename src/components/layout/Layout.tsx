import { Outlet, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { useExpenseLists } from '../../hooks/useExpenseLists';
import { Navbar } from '../navigation/Navbar';
import { Sidebar } from './Sidebar';
import { BottomNav } from '../navigation/BottomNav';

export function Layout() {
  const { user, signOut } = useAuth();
  const { lists, selectedListId, setSelectedListId } = useExpenseLists();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const location = useLocation();
  const currentView = location.pathname.split('/')[1] || 'lists';

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      <Navbar user={user} onLogout={signOut} />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          isCollapsed={isSidebarCollapsed}
          onToggle={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
          lists={lists}
          selectedListId={selectedListId}
          onSelectList={setSelectedListId}
        />
        <div className={"flex-1 overflow-auto transition-all duration-300 lg:ml-4"}>
          <div className=" mx-auto px-4 ">
            <Outlet />
          </div>
        </div>
      </div>
      <BottomNav
        activeView={currentView as 'dashboard' | 'lists' | 'profile'}
        onViewChange={(view) => {/* Handle view change */}}
        notificationCount={0}
      />
    </div>
  );
}