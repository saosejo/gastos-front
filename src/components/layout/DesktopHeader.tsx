import React from 'react';
import { PlusCircle } from 'lucide-react';

interface DesktopHeaderProps {
  onCreateClick: () => void;
}

export function DesktopHeader({ onCreateClick }: DesktopHeaderProps) {
  return (
    <div className="hidden lg:flex justify-between items-center mb-8">
      <h1 className="text-3xl font-bold text-gray-900">Expense Tracker</h1>
      <button
        onClick={onCreateClick}
        className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
      >
        <PlusCircle className="w-5 h-5 mr-2" />
        New List
      </button>
    </div>
  );
}