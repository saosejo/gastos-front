import React from 'react';
import { Filter, X } from 'lucide-react';
import type { Category, User } from '../../types';

interface ExpenseFiltersProps {
  categories: Category[];
  users: User[];
  selectedCategories: string[];
  selectedUsers: string[];
  onCategoryChange: (categoryName: string) => void;
  onUserChange: (userEmail: string) => void;
  onClearFilters: () => void;
}

export function ExpenseFilters({
  categories,
  users,
  selectedCategories,
  selectedUsers,
  onCategoryChange,
  onUserChange,
  onClearFilters
}: ExpenseFiltersProps) {
  const hasActiveFilters = selectedCategories.length > 0 || selectedUsers.length > 0;

  return (
    <div className="bg-white rounded-lg shadow-sm p-4 mb-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-3 sm:gap-0">
        <div className="flex items-center gap-2">
          <Filter className="w-5 h-5 text-gray-500" />
          <h3 className="text-lg font-semibold text-gray-900">Filters</h3>
        </div>
        {hasActiveFilters && (
          <button
            onClick={onClearFilters}
            className="flex items-center justify-center gap-1 px-3 py-2 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-md transition-colors w-full sm:w-auto"
          >
            <X className="w-4 h-4" />
            Clear All
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6">
        {/* Category Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Categories
          </label>
          <div className="space-y-2 max-h-32 overflow-y-auto">
            {categories.map((category) => (
              <label key={category.name} className="flex items-center">
                <input
                  type="checkbox"
                  checked={selectedCategories.includes(category.name)}
                  onChange={() => onCategoryChange(category.name)}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="ml-2 text-sm text-gray-700">{category.name}</span>
              </label>
            ))}
          </div>
        </div>

        {/* User Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Users
          </label>
          <div className="space-y-2 max-h-32 overflow-y-auto">
            {users.map((user) => (
              <label key={user.email} className="flex items-center">
                <input
                  type="checkbox"
                  checked={selectedUsers.includes(user.email)}
                  onChange={() => onUserChange(user.email)}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="ml-2 text-sm text-gray-700 break-all">{user.email}</span>
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* Active Filters Display */}
      {hasActiveFilters && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          <div className="flex flex-wrap gap-2">
            {selectedCategories.map((category) => (
              <span
                key={category}
                className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full"
              >
                {category}
                <button
                  onClick={() => onCategoryChange(category)}
                  className="hover:text-blue-900 p-0.5"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
            {selectedUsers.map((user) => (
              <span
                key={user}
                className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full"
              >
                <span className="max-w-24 truncate">{user}</span>
                <button
                  onClick={() => onUserChange(user)}
                  className="hover:text-green-900 p-0.5"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
} 