import React from 'react';
import { ListSidebar } from './ListSidebar';
import type { ExpenseList } from '../../types';

interface MobileSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  lists: ExpenseList[];
  selectedListId: string | null;
  onSelectList: (id: string) => void;
}

export function MobileSidebar({
  isOpen,
  onClose,
  lists,
  selectedListId,
  onSelectList
}: MobileSidebarProps) {
  return (
    <div className={`
      lg:hidden fixed inset-0 z-40 transform ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      transition-transform duration-300 ease-in-out
    `}>
      <div className="absolute inset-0 bg-gray-500 bg-opacity-75" onClick={onClose} />
      <div className="relative bg-white w-64 h-full">
        <div className="p-4">
          <ListSidebar
            lists={lists}
            selectedListId={selectedListId}
            onSelectList={(id) => {
              onSelectList(id);
              onClose();
            }}
          />
        </div>
      </div>
    </div>
  );
}