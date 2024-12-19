import React from 'react';
import { User, LogOut } from 'lucide-react';
import type { User as UserType } from '../../types';

interface MobileNavProps {
  isOpen: boolean;
  user: UserType;
  onLogout: () => void;
  onClose: () => void;
}

export function MobileNav({ isOpen, user, onLogout, onClose }: MobileNavProps) {
  if (!isOpen) return null;

  return (
    <div className="sm:hidden">
      <div className="pt-2 pb-3 space-y-1">
        {/* User Info */}
        <div className="px-4 py-2 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="bg-blue-100 p-2 rounded-full">
              <User className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <div className="text-sm font-medium text-gray-900">{user.name}</div>
              <div className="text-sm text-gray-500">{user.email}</div>
            </div>
          </div>
        </div>

        {/* Navigation Items */}
        <button
          onClick={() => {
            onLogout();
            onClose();
          }}
          className="w-full flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
        >
          <LogOut className="mr-3 h-5 w-5 text-gray-400" />
          Logout
        </button>
      </div>
    </div>
  );
}