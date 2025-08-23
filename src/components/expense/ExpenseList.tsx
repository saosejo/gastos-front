import React, { useState } from 'react';
import { Share2, PlusCircle, Eye, EyeOff, Calendar } from 'lucide-react';
import { BudgetStatus } from '../budget/BudgetStatus';
import { ExpenseTable } from './ExpenseTable';
import { ExpenseForm } from './ExpenseForm';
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
  onAddExpense: (expense: {
    amount: number;
    description: string;
    categoryId: string;
    date: string;
  }) => void;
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
  onAddExpense,
  currentDate,
  onNavigatePeriod
}: ExpenseListProps) {
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [showExpenseForm, setShowExpenseForm] = useState(false);
  const [showBudgetDetails, setShowBudgetDetails] = useState(true);
  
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
    <div className="space-y-4 sm:space-y-6">
      {/* Period Navigation - Moved to top for better accessibility */}
      {list.recurrence.type === 'Recurring' && currentDate && onNavigatePeriod && (
        <PeriodNavigation
          currentDate={currentDate}
          period={list.recurrence.period || 'monthly'}
          onNavigate={onNavigatePeriod}
        />
      )}

      {/* List Header with Actions */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="p-4 sm:p-6 border-gray-200">
          <div className="flex flex-col sm:flex-row justify-between items-start gap-3 sm:gap-0 mb-4">
            <div className="flex-1">
              <h2 className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-900">{list.name}</h2>
              {list.description && (
                <p className="text-sm text-gray-600 mt-1">{list.description}</p>
              )}
              {/* Show current period info for recurring lists */}
              {list.recurrence.type === 'Recurring' && currentDate && (
                <div className="flex items-center gap-2 mt-2">
                  <Calendar className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-500">
                    Viewing: {moment(currentDate).format('MMMM YYYY')}
                  </span>
                </div>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowExpenseForm(!showExpenseForm)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  showExpenseForm 
                    ? 'bg-gray-100 text-gray-700 hover:bg-gray-200' 
                    : 'bg-blue-600 text-white hover:bg-blue-700'
                }`}
              >
                {showExpenseForm ? <EyeOff className="w-4 h-4" /> : <PlusCircle className="w-4 h-4" />}
                {showExpenseForm ? 'Hide Form' : 'Add Expense'}
              </button>
              <button
                onClick={() => setIsShareModalOpen(true)}
                className="p-2 text-gray-600 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 rounded-md transition-colors"
              >
                <Share2 className="w-5 h-5" />
              </button>
            </div>
          </div>
          
          {/* Budget Status with Toggle */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">Budget Overview</h3>
              <button
                onClick={() => setShowBudgetDetails(!showBudgetDetails)}
                className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1"
              >
                {showBudgetDetails ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                {showBudgetDetails ? 'Hide Details' : 'Show Details'}
              </button>
            </div>
            
            {showBudgetDetails && (
              <BudgetStatus categories={list.categories} expenses={filteredExpenses} />
            )}
          </div>
        </div>
      </div>

      {/* Quick Expense Form */}
      {showExpenseForm && (
        <ExpenseForm 
          categories={list.categories} 
          onSubmit={onAddExpense} 
        />
      )}

      {/* Total Expenses for the List */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="p-4 sm:p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">List Summary</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
            <div className="text-center p-3 sm:p-4 bg-blue-50 rounded-lg">
              <p className="text-sm text-blue-600 mb-1">Total Budget</p>
              <p className="text-xl sm:text-2xl font-bold text-blue-900">${totalBudget?.toFixed(2)}</p>
            </div>
            <div className="text-center p-3 sm:p-4 bg-orange-50 rounded-lg">
              <p className="text-sm text-orange-600 mb-1">Total Expenses</p>
              <p className="text-xl sm:text-2xl font-bold text-orange-900">${totalExpenditure?.toFixed(2)}</p>
            </div>
            <div className="text-center p-3 sm:p-4 bg-green-50 rounded-lg">
              <p className="text-sm text-green-600 mb-1">Remaining</p>
              <p className={`text-xl sm:text-2xl font-bold ${isOverallOverBudget ? 'text-red-600' : 'text-green-900'}`}>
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
              <div key={user} className="flex justify-between items-center py-2 border-b border-gray-100 last:border-b-0">
                <span className="text-gray-700 text-sm sm:text-base">{user}</span>
                <span className="text-gray-900 font-medium text-sm sm:text-base">${total.toFixed(2)}</span>
              </div>
            ))}
          </div>
           
        </div>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:gap-6">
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