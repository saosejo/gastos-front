import React from 'react';
import type { ExpenseList } from '../../types';

interface ListSidebarProps {
  lists: ExpenseList[];
  selectedListId: string | null;
  onSelectList: (id: string) => void;
}

export function ListSidebar({ 
  lists = [], // Provide default empty array
  selectedListId, 
  onSelectList 
}: ListSidebarProps) {
  return (
    <div className="bg-white rounded-lg shadow-md p-4">
      <h2 className="text-lg font-medium text-gray-900 mb-4">Your Lists</h2>
      <div className="space-y-2">
        {lists.map(list => (
          <button
            key={list.id}
            onClick={() => onSelectList(list.id)}
            className={`w-full text-left px-4 py-2 rounded-md ${
              selectedListId === list.id
                ? 'bg-blue-100 text-blue-700'
                : 'text-gray-700 hover:bg-gray-50'
            }`}
          >
            {list.name}
          </button>
        ))}
      </div>
    </div>
  );
}