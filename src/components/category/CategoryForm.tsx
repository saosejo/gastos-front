import React, { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { generateId } from '../../utils/generateId';
import type { Category } from '../../types';

interface CategoryFormProps {
  onAddCategory: (category: Category) => void;
}

export function CategoryForm({ onAddCategory }: CategoryFormProps) {
  const [name, setName] = useState('');
  const [budget, setBudget] = useState(0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim() === '') return;

    // Create a new Category with the generated ID, name, and budget
    const newCategory: Category = { name: name, budget: budget};
    onAddCategory(newCategory);

    // Reset the form fields
    setName('');
    setBudget(0);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-0 sm:flex sm:gap-3">
      <div className="flex-1">
        <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Category name"
          className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 px-3 py-2.5 sm:py-2"
          required
        />
      </div>
      <div className="flex-1">
        <label className="block text-sm font-medium text-gray-700 mb-1">Budget</label>
        <input
          type="number"
          value={budget}
          onChange={(e) => setBudget(parseFloat(e.target.value) || 0)}
          placeholder="Budget limit"
          className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 px-3 py-2.5 sm:py-2"
          step="0.01"
          min="0"
        />
      </div>
      <button
        type="submit"
        className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2.5 sm:py-2 text-blue-600 hover:text-blue-700 rounded-md hover:bg-blue-50 transition-colors"
      >
        <Plus className="w-5 h-5" />
        <span className="sm:hidden">Add Category</span>
      </button>
    </form>
  );
}