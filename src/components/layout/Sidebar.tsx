import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ListSidebar } from '../sidebar/ListSidebar';
import type { ExpenseList } from '../../types';

interface SidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
  lists: ExpenseList[];
  selectedListId: string | null;
  onSelectList: (id: string) => void;
}

export function Sidebar({
  isCollapsed,
  onToggle,
  lists = [], // Provide default empty array
  selectedListId,
  onSelectList
}: SidebarProps) {
  return (
    <div 
      className={`hidden lg:flex flex-col fixed left-0 h-full bg-white border-r border-gray-200 transition-all duration-300 sticky top-0 h-[calc(100vh-4rem)] ${
        isCollapsed ? 'w-6' : 'w-64'
      }`}
    >
      <button
        onClick={onToggle}
        className="absolute -right-3 top-8 bg-white border border-gray-200 rounded-full p-1 shadow-sm"
      >
        {isCollapsed ? (
          <ChevronRight className="w-4 h-4 text-gray-600" />
        ) : (
          <ChevronLeft className="w-4 h-4 text-gray-600" />
        )}
      </button>

      <div className={`p-4 ${isCollapsed ? 'hidden' : 'block'}`}>
        <ListSidebar
          lists={lists}
          selectedListId={selectedListId}
          onSelectList={onSelectList}
        />
      </div>
    </div>
  );
}