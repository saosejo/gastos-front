import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Share2, Trash2, ArrowRight, PlusCircle } from 'lucide-react';
import { calculateBudget } from '../../utils/budget';
import type { ExpenseList } from '../../types';
import moment from 'moment';

interface ListCardProps {
  list: ExpenseList;
  currentDate?: string;
  onSelect: (id: string) => void;
  onShare: (id: string) => void;
  onDelete: (id: string) => void;
}

// Function to filter expenses by period (copied from ExpenseList component)
function filterExpensesByPeriod(expenses: any[], recurrence: any, currentDate?: string) {
  if (!recurrence || recurrence.type === 'One-time' || !currentDate) {
    return expenses;
  }
  const referenceDate = moment(currentDate);
  let startRange, endRange;
  switch (recurrence.period) {
    case 'daily':
      startRange = referenceDate.clone().startOf('day');
      endRange = referenceDate.clone().endOf('day');
      break;
    case 'weekly':
      startRange = referenceDate.clone().startOf('week');
      endRange = referenceDate.clone().endOf('week');
      break;
    case 'monthly':
      startRange = referenceDate.clone().startOf('month');
      endRange = referenceDate.clone().endOf('month');
      break;
    case 'yearly':
      startRange = referenceDate.clone().startOf('year');
      endRange = referenceDate.clone().endOf('year');
      break;
    case 'custom':
      if (recurrence.interval) {
        startRange = referenceDate.clone().startOf('day');
        endRange = startRange.clone().add(6, 'days').endOf('day');
      } else {
        startRange = moment().startOf('day');
        endRange = moment().endOf('day');
      }
      break;
    default:
      return expenses;
  }
  return expenses.filter(expense => {
    const expenseDate = moment(expense.date);
    return expenseDate.isBetween(startRange, endRange, 'day', '[]');
  });
}

export function ListCard({
  list,
  currentDate,
  onSelect,
  onShare,
  onDelete
}: ListCardProps) {
  const navigate = useNavigate();
  
  // Filter expenses for the current period
  const filteredExpenses = filterExpensesByPeriod(list.expenses, list.recurrence, currentDate);
  
  const { totalExpenditure, totalBudget, overallRemainingBudget, isOverallOverBudget } = calculateBudget(
    list.categories,
    filteredExpenses
  );

  const percentageUsed = totalBudget > 0 ? (totalExpenditure / totalBudget) * 100 : 0;
  const progressColor = isOverallOverBudget ? 'bg-red-500' : percentageUsed > 80 ? 'bg-yellow-500' : 'bg-green-500';

  // Get period label for display
  const getPeriodLabel = () => {
    if (!currentDate || list.recurrence.type === 'One-time') {
      return 'All Time';
    }
    const date = moment(currentDate);
    switch (list.recurrence.period) {
      case 'daily':
        return date.format('MMM D, YYYY');
      case 'weekly':
        return `Week of ${date.format('MMM D, YYYY')}`;
      case 'monthly':
        return date.format('MMMM YYYY');
      case 'yearly':
        return date.format('YYYY');
      case 'custom':
        return `Custom Period (${date.format('MMM D')})`;
      default:
        return 'Current Period';
    }
  };

  const handleViewDetails = () => {
    navigate(`/lists/${list._id}`);
  };

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigate(`/lists/${list._id}`);
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-4 sm:p-6 transition-transform hover:scale-[1.02]">
      <div className="flex justify-between items-start mb-4 gap-3">
        <div className="flex-1 min-w-0">
          <h3 className="text-base sm:text-lg font-semibold text-gray-900 break-words">{list.name}</h3>
          <p className="text-sm text-gray-500">
            {filteredExpenses.length} expenses
          </p>
          <p className="text-xs text-gray-400">{getPeriodLabel()}</p>
        </div>
        <div className="flex space-x-1 sm:space-x-2 flex-shrink-0">
          <button
            onClick={handleQuickAdd}
            className="p-2 text-blue-600 hover:text-blue-700 rounded-full hover:bg-blue-50 transition-colors"
            title="Quick Add Expense"
          >
            <PlusCircle className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onShare(list._id);
            }}
            className="p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100 transition-colors"
          >
            <Share2 className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(list._id);
            }}
            className="p-2 text-gray-400 hover:text-red-600 rounded-full hover:bg-gray-100 transition-colors"
          >
            <Trash2 className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        </div>
      </div>

      {/* Total Expenses Display */}
      <div className="mb-4 p-3 bg-gray-50 rounded-lg">
        <div className="text-center">
          <p className="text-sm text-gray-600 mb-1">Current Period Expenses</p>
          <p className="text-xl sm:text-2xl font-bold text-gray-900">${totalExpenditure?.toFixed(2)}</p>
          <p className="text-xs text-gray-500">{getPeriodLabel()}</p>
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex justify-between text-sm">
          <span className="text-gray-500">Current Period Budget</span>
          <span className="font-medium">${totalBudget?.toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-500">Current Period Spent</span>
          <span className="font-medium">${totalExpenditure?.toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-500">Current Period Remaining</span>
          <span className={`font-medium ${isOverallOverBudget ? 'text-red-600' : 'text-green-600'}`}>
            ${overallRemainingBudget?.toFixed(2)}
          </span>
        </div>

        <div className="relative pt-1">
          <div className="overflow-hidden h-2 text-xs flex rounded bg-gray-100">
            <div
              style={{ width: `${Math.min(percentageUsed, 100)}%` }}
              className={`shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center ${progressColor} transition-all duration-500`}
            />
          </div>
        </div>
      </div>

      <button
        onClick={handleViewDetails}
        className="mt-4 w-full flex items-center justify-center px-4 py-3 sm:py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
      >
        View Details
        <ArrowRight className="w-4 h-4 ml-2" />
      </button>
    </div>
  );
}