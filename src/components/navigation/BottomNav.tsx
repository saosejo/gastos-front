import React from 'react';
import { Home, ListTodo, User, Bell } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useNavigate, useLocation } from 'react-router-dom';

export function BottomNav() {
  const { signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    try {
      await signOut();
      navigate('/auth');
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  const confirmLogout = () => {
    if (window.confirm('Are you sure you want to log out?')) {
      handleLogout();
    }
  };

  const getActiveView = () => {
    const path = location.pathname;
    if (path.includes('/lists') || path === '/') return 'lists';
    if (path.includes('/profile')) return 'profile';
    if (path.includes('/dashboard')) return 'dashboard';
    return 'lists';
  };

  const activeView = getActiveView();

  const handleNavigation = (view: string) => {
    switch (view) {
      case 'dashboard':
        navigate('/dashboard');
        break;
      case 'lists':
        navigate('/lists');
        break;
      case 'profile':
        navigate('/profile');
        break;
      case 'alerts':
        // Navigate to alerts page or show notifications
        break;
    }
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50 shadow-lg">
      <div className="flex justify-around items-center h-16 px-2">
        <button
          onClick={() => handleNavigation('dashboard')}
          className={`flex flex-col items-center justify-center p-2 text-gray-600 relative min-h-[3rem] min-w-[3rem] rounded-lg transition-colors ${
            activeView === 'dashboard' ? 'text-blue-600 bg-blue-50' : 'hover:bg-gray-50'
          }`}
        >
          <Home className="w-5 h-5 sm:w-6 sm:h-6" />
          <span className="text-xs mt-1 font-medium">Home</span>
        </button>
        
        <button
          onClick={() => handleNavigation('lists')}
          className={`flex flex-col items-center justify-center p-2 text-gray-600 relative min-h-[3rem] min-w-[3rem] rounded-lg transition-colors ${
            activeView === 'lists' ? 'text-blue-600 bg-blue-50' : 'hover:bg-gray-50'
          }`}
        >
          <ListTodo className="w-5 h-5 sm:w-6 sm:h-6" />
          <span className="text-xs mt-1 font-medium">Lists</span>
        </button>

        <button
          onClick={() => handleNavigation('alerts')}
          className="flex flex-col items-center justify-center p-2 text-gray-600 relative min-h-[3rem] min-w-[3rem] rounded-lg transition-colors hover:bg-gray-50"
        >
          <Bell className="w-5 h-5 sm:w-6 sm:h-6" />
          <span className="text-xs mt-1 font-medium">Alerts</span>
        </button>
        
        <button
          onClick={() => handleNavigation('profile')}
          className={`flex flex-col items-center justify-center p-2 text-gray-600 relative min-h-[3rem] min-w-[3rem] rounded-lg transition-colors ${
            activeView === 'profile' ? 'text-blue-600 bg-blue-50' : 'hover:bg-gray-50'
          }`}
        >
          <User className="w-5 h-5 sm:w-6 sm:h-6" />
          <span className="text-xs mt-1 font-medium">Profile</span>
        </button>
      </div>
      
      {/* Logout button - hidden on mobile, can be accessed through profile */}
      <div className="hidden sm:block absolute top-0 right-0 p-2">
        <button
          onClick={confirmLogout}
          className="text-xs text-gray-500 hover:text-red-600 px-2 py-1 rounded transition-colors"
        >
          Logout
        </button>
      </div>
    </div>
  );
}