import React, { useState, useMemo } from 'react';
import { Trash2, ArrowUpDown, Filter } from 'lucide-react';
import { ExpenseFilters } from './ExpenseFilters';
import type { Expense, Category, User } from '../../types';

interface ExpenseTableProps {
  expenses: Expense[];
  categories: Category[];
  onDeleteExpense: (expenseId: string) => void;
}

type SortField = 'date' | 'amount';
type SortOrder = 'asc' | 'desc';

export function ExpenseTable({ expenses, categories, onDeleteExpense }: ExpenseTableProps) {
  const [sortField, setSortField] = useState<SortField>('date');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);

  const getCategoryById = (categoryId: string) => 
    categories.find(cat => cat.name === categoryId);

  // Extract unique users from expenses
  const users = useMemo(() => {
    const userMap = new Map<string, User>();
    expenses.forEach(expense => {
      if (expense.createdBy && expense.createdBy.email) {
        userMap.set(expense.createdBy.email, expense.createdBy);
      }
    });
    return Array.from(userMap.values());
  }, [expenses]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      // If clicking the same field, toggle the order
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      // If clicking a different field, set it as the new sort field with descending order
      setSortField(field);
      setSortOrder('desc');
    }
  };

  const handleCategoryChange = (categoryName: string) => {
    setSelectedCategories(prev => 
      prev.includes(categoryName)
        ? prev.filter(cat => cat !== categoryName)
        : [...prev, categoryName]
    );
  };

  const handleUserChange = (userEmail: string) => {
    setSelectedUsers(prev => 
      prev.includes(userEmail)
        ? prev.filter(user => user !== userEmail)
        : [...prev, userEmail]
    );
  };

  const clearFilters = () => {
    setSelectedCategories([]);
    setSelectedUsers([]);
  };

  // Filter expenses based on selected categories and users
  const filteredExpenses = useMemo(() => {
    return expenses.filter(expense => {
      const categoryMatch = selectedCategories.length === 0 || 
        selectedCategories.includes(expense.category?.name || '');
      
      const userMatch = selectedUsers.length === 0 || 
        selectedUsers.includes(expense.createdBy?.email || '');
      
      return categoryMatch && userMatch;
    });
  }, [expenses, selectedCategories, selectedUsers]);

  // Sort filtered expenses
  const sortedExpenses = useMemo(() => {
    return [...filteredExpenses].sort((a, b) => {
      const multiplier = sortOrder === 'asc' ? 1 : -1;
      
      if (sortField === 'date') {
        return multiplier * (new Date(a.date).getTime() - new Date(b.date).getTime());
      } else {
        return multiplier * (a.amount - b.amount);
      }
    });
  }, [filteredExpenses, sortField, sortOrder]);

  return (
    <div className="space-y-4">
      {/* Controls Header */}
      <div className="flex flex-col sm:flex-row gap-4 bg-white p-4 rounded-lg shadow-sm">
        {/* Sorting Controls */}
        <div className="flex gap-4">
          <button
            onClick={() => handleSort('date')}
            className={`flex items-center gap-2 px-3 py-2 rounded-md transition-colors ${
              sortField === 'date' ? 'bg-blue-100 text-blue-700' : 'hover:bg-gray-100'
            }`}
          >
            <ArrowUpDown className="w-4 h-4" />
            Sort by Date
            {sortField === 'date' && (
              <span className="text-xs">
                ({sortOrder === 'asc' ? 'Oldest first' : 'Newest first'})
              </span>
            )}
          </button>
          <button
            onClick={() => handleSort('amount')}
            className={`flex items-center gap-2 px-3 py-2 rounded-md transition-colors ${
              sortField === 'amount' ? 'bg-blue-100 text-blue-700' : 'hover:bg-gray-100'
            }`}
          >
            <ArrowUpDown className="w-4 h-4" />
            Sort by Amount
            {sortField === 'amount' && (
              <span className="text-xs">
                ({sortOrder === 'asc' ? 'Lowest first' : 'Highest first'})
              </span>
            )}
          </button>
        </div>

        {/* Filter Toggle */}
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`flex items-center gap-2 px-3 py-2 rounded-md transition-colors ${
            showFilters ? 'bg-green-100 text-green-700' : 'hover:bg-gray-100'
          }`}
        >
          <Filter className="w-4 h-4" />
          Filters
          {(selectedCategories.length > 0 || selectedUsers.length > 0) && (
            <span className="bg-red-500 text-white text-xs rounded-full px-1.5 py-0.5">
              {selectedCategories.length + selectedUsers.length}
            </span>
          )}
        </button>
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <ExpenseFilters
          categories={categories}
          users={users}
          selectedCategories={selectedCategories}
          selectedUsers={selectedUsers}
          onCategoryChange={handleCategoryChange}
          onUserChange={handleUserChange}
          onClearFilters={clearFilters}
        />
      )}

      {/* Results Summary */}
      {filteredExpenses.length !== expenses.length && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
          <p className="text-sm text-blue-800">
            Showing {filteredExpenses.length} of {expenses.length} expenses
          </p>
        </div>
      )}

      {/* Expenses List */}
      <div className="grid grid-cols-1 gap-4">
        {sortedExpenses.map((expense) => {
          const category = getCategoryById(expense?.category?.name || '');

          return (
            <div
              key={expense._id}
              className="bg-white rounded-lg shadow-md p-4 border border-gray-200"
            >
              {/* Expense Description */}
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-lg font-semibold text-gray-800">
                    {expense.description}
                  </h3>
                  <p className="text-sm text-gray-500">
                    Category: {expense?.category?.name || ''}
                  </p>
                  <p className="text-sm text-gray-600 mt-1">
                    {expense.description}
                  </p>
                </div>
                <button
                  onClick={() => onDeleteExpense(expense._id)}
                  className="text-red-600 hover:text-red-800"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>

              {/* Amount */}
              <div className="mt-4">
                <p className="text-sm text-gray-600">Amount</p>
                <p className="text-xl font-bold text-gray-900">
                  ${expense.amount}
                </p>
              </div>

              {/* Footer */}
              <div className="mt-4 flex justify-between text-sm text-gray-500">
                <span>Date: {new Date(expense.date).toLocaleDateString()}</span>
                <span>User: {expense.createdBy?.email || 'Unknown'}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* No Results Message */}
      {sortedExpenses.length === 0 && (
        <div className="text-center py-8 bg-white rounded-lg shadow-sm">
          <p className="text-gray-500">
            {expenses.length === 0 ? 'No expenses found' : 'No expenses match the current filters'}
          </p>
          {expenses.length > 0 && (
            <button
              onClick={clearFilters}
              className="mt-2 text-blue-600 hover:text-blue-700 text-sm"
            >
              Clear all filters
            </button>
          )}
        </div>
      )}
    </div>
  );
}