import { PlusCircle } from 'lucide-react';
import { ListCard } from './ListCard';
import { calculateBudget } from '../../utils/budget';
import type { ExpenseList } from '../../types';

interface ListsViewProps {
  lists: ExpenseList[];
  onCreateList: () => void;
  onSelectList: (id: string) => void;
  onShareList: (id: string) => void;
  onDeleteList: (id: string) => void;
}

export function ListsView({
  lists,
  onCreateList,
  onSelectList,
  onShareList,
  onDeleteList,
}: ListsViewProps) {
  // Calculate overall totals across all lists
  const overallTotals = lists.reduce((acc, list) => {
    const { totalExpenditure, totalBudget, overallRemainingBudget } = calculateBudget(
      list.categories,
      list.expenses
    );
    
    return {
      totalExpenses: acc.totalExpenses + totalExpenditure,
      totalBudget: acc.totalBudget + totalBudget,
      totalRemaining: acc.totalRemaining + overallRemainingBudget,
      totalLists: acc.totalLists + 1
    };
  }, { totalExpenses: 0, totalBudget: 0, totalRemaining: 0, totalLists: 0 });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Your Expense Lists</h2>
        <button
          onClick={onCreateList}
          className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
        >
          <PlusCircle className="w-5 h-5 mr-2" />
          New List
        </button>
      </div>

      {/* Overall Summary */}
      {lists.length > 0 && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Overall Summary</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center p-3 bg-blue-50 rounded-lg">
              <p className="text-sm text-blue-600 mb-1">Total Lists</p>
              <p className="text-xl font-bold text-blue-900">{overallTotals.totalLists}</p>
            </div>
            <div className="text-center p-3 bg-green-50 rounded-lg">
              <p className="text-sm text-green-600 mb-1">Total Budget</p>
              <p className="text-xl font-bold text-green-900">${overallTotals.totalBudget.toFixed(2)}</p>
            </div>
            <div className="text-center p-3 bg-orange-50 rounded-lg">
              <p className="text-sm text-orange-600 mb-1">Total Expenses</p>
              <p className="text-xl font-bold text-orange-900">${overallTotals.totalExpenses.toFixed(2)}</p>
            </div>
            <div className="text-center p-3 bg-purple-50 rounded-lg">
              <p className="text-sm text-purple-600 mb-1">Total Remaining</p>
              <p className={`text-xl font-bold ${overallTotals.totalRemaining >= 0 ? 'text-purple-900' : 'text-red-600'}`}>
                ${overallTotals.totalRemaining.toFixed(2)}
              </p>
            </div>
          </div>
        </div>
      )}

      {lists.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg shadow-md">
          <div className="flex justify-center mb-4">
            <PlusCircle className="w-12 h-12 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No expense lists yet</h3>
          <p className="text-gray-500 mb-4">Create your first expense list to start tracking your expenses</p>
          <button
            onClick={onCreateList}
            className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
          >
            <PlusCircle className="w-5 h-5 mr-2" />
            Create List
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {lists.map(list => (
            <ListCard
              key={`list-card-${list._id}`}
              list={list}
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