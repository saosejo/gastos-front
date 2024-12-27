import React from 'react';
import { Home, ListTodo, User, Bell } from 'lucide-react';

interface BottomNavProps {
  activeView: 'dashboard' | 'lists' | 'profile';
  onViewChange: (view: 'dashboard' | 'lists' | 'profile') => void;
  notificationCount?: number;
}

export function BottomNav({ activeView, onViewChange, notificationCount = 0 }: BottomNavProps) {
  return (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50">
      <div className="flex justify-around items-center h-16">
        <button
          onClick={() => onViewChange('dashboard')}
          className={`flex flex-col items-center p-2 ${
            activeView === 'dashboard' ? 'text-blue-600' : 'text-gray-600'
          }`}
        >
          <Home className="w-6 h-6" />
          <span className="text-xs mt-1">Home</span>
        </button>
        
        <button
          onClick={() => onViewChange('lists')}
          className={`flex flex-col items-center p-2 ${
            activeView === 'lists' ? 'text-blue-600' : 'text-gray-600'
          }`}
        >
          <ListTodo className="w-6 h-6" />
          <span className="text-xs mt-1">Lists</span>
        </button>

        <button
          className="flex flex-col items-center p-2 text-gray-600 relative"
        >
          <Bell className="w-6 h-6" />
          {notificationCount > 0 && (
            <span className="absolute top-1 right-1 bg-red-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
              {notificationCount}
            </span>
          )}
          <span className="text-xs mt-1">Alerts</span>
        </button>
        
        <button
          onClick={() => onViewChange('profile')}
          className={`flex flex-col items-center p-2 ${
            activeView === 'profile' ? 'text-blue-600' : 'text-gray-600'
          }`}
        >
          <User className="w-6 h-6" />
          <span className="text-xs mt-1">Profile</span>
        </button>
      </div>
    </div>
  );
}