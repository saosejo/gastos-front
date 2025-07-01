import React, { useState } from 'react';
import { Share2 } from 'lucide-react';
import { BudgetStatus } from '../budget/BudgetStatus';
import { ExpenseTable } from './ExpenseTable';
import { ShareListModal } from '../sharing/ShareListModal';
import { PeriodNavigation } from './PeriodNavigation';
import { calculateBudget } from '../../utils/budget';
import type { ExpenseList as ExpenseListType, Category, Expense } from '../../types';
import moment from 'moment';

interface ExpenseListProps {
  list: ExpenseListType;
  onShare: (email: string) => void;
  onDeleteExpense: (expenseId: string) => void;
  onUpdateExpense: (expenseId: string, updatedExpense: Partial<Expense>) => void;
  onAddCategory: (category: Category) => void;
  onDeleteCategory: (categoryId: Category) => void;
  currentDate?: string;
  onNavigatePeriod?: (date: string) => void;
}

function filterExpensesByPeriod(expenses: Expense[], recurrence: any, currentDate?: string) {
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

export function ExpenseList({
  list,
  onShare,
  onDeleteExpense,
  onUpdateExpense,
  onAddCategory,
  onDeleteCategory,
  currentDate,
  onNavigatePeriod
}: ExpenseListProps) {
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  
  // Filter expenses for the current period
  const filteredExpenses = filterExpensesByPeriod(list.expenses, list.recurrence, currentDate);

  const calculateTotalExpensesPerUser = () => {
    const userExpenses: { [key: string]: number } = {};
    filteredExpenses.forEach(expense => {
      if (!userExpenses[expense.createdBy.email]) {
        userExpenses[expense.createdBy.email] = 0;
      }
      userExpenses[expense.createdBy.email] += expense.amount;
    });
    return userExpenses;
  };

  const userExpenses = calculateTotalExpensesPerUser();
  
  // Calculate total expenses for the list (filtered)
  const { totalExpenditure, totalBudget, overallRemainingBudget, isOverallOverBudget } = calculateBudget(
    list.categories,
    filteredExpenses
  );

  const getCategoryById = (categoryId: Category) => 
    list.categories.find(cat => cat === categoryId);
    
  return (
    <div className="space-y-6">
      {/* Period Navigation for Recurring Lists */}
      {list.recurrence.type === 'Recurring' && currentDate && onNavigatePeriod && (
        <PeriodNavigation
          currentDate={currentDate}
          period={list.recurrence.period || 'monthly'}
          onNavigate={onNavigatePeriod}
        />
      )}

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="p-4 sm:p-6  border-gray-200">
          <div className="flex justify-between items-start">
            <div className="flex-1">
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900">{list.name}</h2>
              {list.description && (
                <p className="text-sm text-gray-600 mt-1">{list.description}</p>
              )}
            </div>
            <button
              onClick={() => setIsShareModalOpen(true)}
              className="p-2 text-gray-600 hover:text-gray-900"
            >
              <Share2 className="w-5 h-5" />
            </button>
          </div>
          
          <BudgetStatus categories={list.categories} expenses={filteredExpenses} />
        </div>
      </div>

      {/* Total Expenses for the List */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="p-4 sm:p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">List Summary</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <p className="text-sm text-blue-600 mb-1">Total Budget</p>
              <p className="text-2xl font-bold text-blue-900">${totalBudget?.toFixed(2)}</p>
            </div>
            <div className="text-center p-4 bg-orange-50 rounded-lg">
              <p className="text-sm text-orange-600 mb-1">Total Expenses</p>
              <p className="text-2xl font-bold text-orange-900">${totalExpenditure?.toFixed(2)}</p>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <p className="text-sm text-green-600 mb-1">Remaining</p>
              <p className={`text-2xl font-bold ${isOverallOverBudget ? 'text-red-600' : 'text-green-900'}`}>
                ${overallRemainingBudget?.toFixed(2)}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="p-4 sm:p-6">
          <h3 className="text-lg font-semibold text-gray-900">Total Expenses per User</h3>
          <div className="mt-4 space-y-2">
            {Object.entries(userExpenses).map(([user, total]) => (
              <div key={user} className="flex justify-between">
                <span className="text-gray-700">{user}</span>
                <span className="text-gray-900">${total.toFixed(2)}</span>
              </div>
            ))}
          </div>
           
        </div>
      </div>
      <div className="grid grid-cols-1 gap-6">
        <ExpenseTable
          expenses={filteredExpenses}
          categories={list.categories}
          onDeleteExpense={onDeleteExpense}
          onUpdateExpense={onUpdateExpense}
        />
      </div>

      <ShareListModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        onShare={(email) => onShare(email)}
        listName={list.name}
      />
    </div>
  );
}