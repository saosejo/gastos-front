import { PlusCircle } from 'lucide-react';
import { ListCard } from './ListCard';
import { calculateBudget } from '../../utils/budget';
import type { ExpenseList } from '../../types';

interface ListsViewProps {
  lists: ExpenseList[];
  currentDate?: string;
  onCreateList: () => void;
  onSelectList: (id: string) => void;
  onShareList: (id: string) => void;
  onDeleteList: (id: string) => void;
}

export function ListsView({
  lists,
  currentDate,
  onCreateList,
  onSelectList,
  onShareList,
  onDeleteList,
}: ListsViewProps) {
  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-0 mb-4 sm:mb-6">
        <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Your Expense Lists</h2>
        <button
          onClick={onCreateList}
          className="w-full sm:w-auto inline-flex items-center justify-center px-4 py-3 sm:py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
        >
          <PlusCircle className="w-5 h-5 mr-2" />
          New List
        </button>
      </div>

      {lists.length === 0 ? (
        <div className="text-center py-8 sm:py-12 bg-white rounded-lg shadow-md">
          <div className="flex justify-center mb-4">
            <PlusCircle className="w-12 h-12 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No expense lists yet</h3>
          <p className="text-gray-500 mb-4 px-4">Create your first expense list to start tracking your expenses</p>
          <button
            onClick={onCreateList}
            className="inline-flex items-center px-4 py-3 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
          >
            <PlusCircle className="w-5 h-5 mr-2" />
            Create List
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {lists.map(list => (
            <ListCard
              key={`list-card-${list._id}`}
              list={list}
              currentDate={currentDate}
              onSelect={onSelectList}
              onShare={onShareList}
              onDelete={onDeleteList}
            />
          ))}
        </div>
      )}
    </div>
  );
}