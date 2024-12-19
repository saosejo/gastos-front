import React from 'react';
import { Menu, PlusCircle } from 'lucide-react';

interface MobileHeaderProps {
  onMenuClick: () => void;
  onCreateClick: () => void;
}

export function MobileHeader({ onMenuClick, onCreateClick }: MobileHeaderProps) {
  return (
    <div className="lg:hidden flex items-center justify-between mb-4">
      <button
        onClick={onMenuClick}
        className="p-2 text-gray-600 hover:text-gray-900"
      >
        <Menu className="w-6 h-6" />
      </button>
      <h1 className="text-xl font-bold text-gray-900">Expense Tracker</h1>
      <button
        onClick={onCreateClick}
        className="p-2 text-blue-600 hover:text-blue-700"
      >
        <PlusCircle className="w-6 h-6" />
      </button>
    </div>
  );
}