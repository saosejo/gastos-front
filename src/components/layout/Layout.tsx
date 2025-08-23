import { Outlet, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { Navbar } from '../navigation/Navbar';
import { BottomNav } from '../navigation/BottomNav';

export function Layout() {
  const { user, signOut } = useAuth();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const location = useLocation();
  const currentView = location.pathname.split('/')[1] || 'lists';

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      <Navbar />
      <div className="flex flex-1 overflow-hidden">
        <div className={"flex-1 overflow-auto transition-all duration-300 lg:ml-4"}>
          <div className="mx-auto px-3 sm:px-4 lg:px-6 pb-20 sm:pb-6">
            <Outlet />
          </div>
        </div>
      </div>
      <BottomNav/>
    </div>
  );
}