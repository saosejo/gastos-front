import React from 'react';
import { Home, ListTodo, User, Bell } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useNavigate } from 'react-router-dom';

interface BottomNavProps {
  activeView: 'dashboard' | 'lists' | 'profile';
  onViewChange: (view: 'dashboard' | 'lists' | 'profile') => void;
  notificationCount?: number;
}

export function BottomNav() {
  const { signOut } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await signOut();
      navigate('/auth'); // Redirect to home page after logout
    } catch (error) {
      console.error('Error signing out:', error);
      // Optionally show error message to user
    }
  };

  // Optional: Add confirmation dialog
  const confirmLogout = () => {
    if (window.confirm('Are you sure you want to log out?')) {
      handleLogout();
    }
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50">
      <div className="flex justify-around items-center h-16">
        <button
          className={`flex flex-col items-center p-2 text-gray-600 relative`}
        >
          <Home className="w-6 h-6" />
          <span className="text-xs mt-1">Home</span>
        </button>
        
        <button
          className={`flex flex-col items-center p-2 text-gray-600 relative`}
        >
          <ListTodo className="w-6 h-6" />
          <span className="text-xs mt-1">Lists</span>
        </button>

        <button
          className="flex flex-col items-center p-2 text-gray-600 relative"
        >
          <Bell className="w-6 h-6" />
          <span className="text-xs mt-1">Alerts</span>
        </button>
        <button
          className="flex flex-col items-center p-2 text-gray-600 relative"
          onClick={confirmLogout} // or onClick={handleLogout} if you don't want confirmation
        >
          <User className="w-6 h-6" />
          <span className="text-xs mt-1">Profile</span>
        </button>
      </div>
    </div>
  );
}