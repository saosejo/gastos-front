import React, { useState, useMemo } from 'react';
import { Trash2, ArrowUpDown, Filter, Edit2, Check, X as XIcon } from 'lucide-react';
import { ExpenseFilters } from './ExpenseFilters';
import type { Expense, Category, User } from '../../types';

interface ExpenseTableProps {
  expenses: Expense[];
  categories: Category[];
  onDeleteExpense: (expenseId: string) => void;
  onUpdateExpense: (expenseId: string, updatedExpense: Partial<Expense>) => void;
}

type SortField = 'date' | 'amount';
type SortOrder = 'asc' | 'desc';

export function ExpenseTable({ expenses, categories, onDeleteExpense, onUpdateExpense }: ExpenseTableProps) {
  const [sortField, setSortField] = useState<SortField>('date');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [editingExpense, setEditingExpense] = useState<string | null>(null);
  const [editDescription, setEditDescription] = useState('');
  const [editAmount, setEditAmount] = useState(0);
  const [editCategory, setEditCategory] = useState('');
  const [editDate, setEditDate] = useState('');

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

  const handleEdit = (expense: Expense) => {
    setEditingExpense(expense._id);
    setEditDescription(expense.description);
    setEditAmount(expense.amount);
    setEditCategory(expense.category?.name || '');
    setEditDate(expense.date.split('T')[0]);
  };

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    
    // Only allow numbers, decimal point, and backspace
    if (value === '' || /^\d*\.?\d{0,2}$/.test(value)) {
      setEditAmount(parseFloat(value) || 0);
    }
  };

  const handleAmountBlur = () => {
    // Format amount to always show 2 decimal places
    if (editAmount && !editAmount.toString().includes('.')) {
      setEditAmount(parseFloat(editAmount.toFixed(2)));
    } else if (editAmount && editAmount.toString().endsWith('.')) {
      setEditAmount(parseFloat(editAmount.toFixed(2)));
    }
  };

  const handleSave = (expense: Expense) => {
    if (editDescription.trim() === '' || editAmount <= 0) return;
    
    const updatedExpense: Partial<Expense> = {
      description: editDescription.trim(),
      amount: editAmount,
      category: { _id: '', name: editCategory, budget: 0 },
      date: editDate
    };
    
    onUpdateExpense(expense._id, updatedExpense);
    setEditingExpense(null);
    setEditDescription('');
    setEditAmount(0);
    setEditCategory('');
    setEditDate('');
  };

  const handleCancel = () => {
    setEditingExpense(null);
    setEditDescription('');
    setEditAmount(0);
    setEditCategory('');
    setEditDate('');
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
      <div className="flex flex-col gap-3 sm:flex-row sm:gap-4 bg-white p-4 rounded-lg shadow-sm">
        {/* Sorting Controls */}
        <div className="flex flex-wrap gap-2 sm:gap-4">
          <button
            onClick={() => handleSort('date')}
            className={`flex items-center gap-2 px-3 py-2.5 sm:py-2 rounded-md transition-colors text-sm ${
              sortField === 'date' ? 'bg-blue-100 text-blue-700' : 'hover:bg-gray-100'
            }`}
          >
            <ArrowUpDown className="w-4 h-4" />
            <span className="hidden sm:inline">Sort by Date</span>
            <span className="sm:hidden">Date</span>
            {sortField === 'date' && (
              <span className="text-xs hidden sm:inline">
                ({sortOrder === 'asc' ? 'Oldest first' : 'Newest first'})
              </span>
            )}
          </button>
          <button
            onClick={() => handleSort('amount')}
            className={`flex items-center gap-2 px-3 py-2.5 sm:py-2 rounded-md transition-colors text-sm ${
              sortField === 'amount' ? 'bg-blue-100 text-blue-700' : 'hover:bg-gray-100'
            }`}
          >
            <ArrowUpDown className="w-4 h-4" />
            <span className="hidden sm:inline">Sort by Amount</span>
            <span className="sm:hidden">Amount</span>
            {sortField === 'amount' && (
              <span className="text-xs hidden sm:inline">
                ({sortOrder === 'asc' ? 'Lowest first' : 'Highest first'})
              </span>
            )}
          </button>
        </div>

        {/* Filter Toggle */}
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`flex items-center gap-2 px-3 py-2.5 sm:py-2 rounded-md transition-colors text-sm ${
            showFilters ? 'bg-green-100 text-green-700' : 'hover:bg-gray-100'
          }`}
        >
          <Filter className="w-4 h-4" />
          <span className="hidden sm:inline">Filters</span>
          <span className="sm:hidden">Filters</span>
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
          const isEditing = editingExpense === expense._id;

          return (
            <div
              key={expense._id}
              className="bg-white rounded-lg shadow-md p-4 border border-gray-200"
            >
              {isEditing ? (
                // Edit Mode
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                      <input
                        type="text"
                        value={editDescription}
                        onChange={(e) => setEditDescription(e.target.value)}
                        className="w-full px-3 py-2.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Expense description"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Amount</label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <span className="text-gray-500">$</span>
                        </div>
                        <input
                          type="text"
                          value={editAmount}
                          onChange={handleAmountChange}
                          onBlur={handleAmountBlur}
                          className="w-full pl-8 pr-3 py-2.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder="0.00"
                          inputMode="decimal"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                      <select
                        value={editCategory}
                        onChange={(e) => setEditCategory(e.target.value)}
                        className="w-full px-3 py-2.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        {categories.map((cat) => (
                          <option key={cat.name} value={cat.name}>
                            {cat.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                      <input
                        type="date"
                        value={editDate}
                        onChange={(e) => setEditDate(e.target.value)}
                        className="w-full px-3 py-2.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2 sm:gap-2">
                    <button
                      onClick={() => handleSave(expense)}
                      className="flex items-center justify-center gap-1 px-4 py-2.5 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
                    >
                      <Check className="w-4 h-4" />
                      Save
                    </button>
                    <button
                      onClick={handleCancel}
                      className="flex items-center justify-center gap-1 px-4 py-2.5 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors"
                    >
                      <XIcon className="w-4 h-4" />
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                // View Mode
                <>
                  {/* Expense Description */}
                  <div className="flex justify-between items-start gap-3">
                    <div className="flex-1 min-w-0">
                      <h3 className="text-base sm:text-lg font-semibold text-gray-800 break-words">
                        {expense.description}
                      </h3>
                      <p className="text-sm text-gray-500 mt-1">
                        Category: {expense?.category?.name || ''}
                      </p>
                      <p className="text-sm text-gray-600 mt-1 break-words">
                        {expense.description}
                      </p>
                    </div>
                    <div className="flex gap-1 flex-shrink-0">
                      <button
                        onClick={() => handleEdit(expense)}
                        className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
                        title="Edit expense"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onDeleteExpense(expense._id)}
                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                        title="Delete expense"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Amount */}
                  <div className="mt-4">
                    <p className="text-sm text-gray-600">Amount</p>
                    <p className="text-lg sm:text-xl font-bold text-gray-900">
                      ${expense.amount}
                    </p>
                  </div>

                  {/* Footer */}
                  <div className="mt-4 flex flex-col sm:flex-row justify-between gap-2 text-sm text-gray-500">
                    <span>Date: {new Date(expense.date).toLocaleDateString()}</span>
                    <span className="break-all">User: {expense.createdBy?.email || 'Unknown'}</span>
                  </div>
                </>
              )}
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