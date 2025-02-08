import React, { useState } from 'react';
import type { User, RecurrenceType, RecurrencePeriod, Recurrence, ExpenseList } from '../types';
import { RecurrenceForm } from './recurrence/RecurrenceForm';
import { CategoryForm } from './category/CategoryForm';
import { CategoryList } from './category/CategoryList';

interface CreateListPageProps {
  onSubmit: (data: ExpenseList) => void;
  onCancel: () => void;
  onAddCategory: (categories: string) => void;
  onDeleteCategory: (id: string) => void;
  tempCategories: string[]; // Display temporary categories
}

export function CreateListPage({ onSubmit, onAddCategory, onCancel }: CreateListPageProps) {
  const [name, setName] = useState('');
  const [budgetLimit, setBudgetLimit] = useState('');
  const [categories, setCategories] = useState<string[]>([]);
  const [listType, setListType] = useState<RecurrenceType>('One-time');
  const [recurrencePeriod, setRecurrencePeriod] = useState<RecurrencePeriod>('monthly');
  const [recurrence, setRecurrence] = useState<Recurrence>();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const listData : ExpenseList={
      _id: '', // Auto-generated ID
      name,
      budget: parseFloat(budgetLimit),
      categories: categories,
      expenses: [],
      sharedWith: [],
      createdBy: { _id: '', name: '', email: '' } as User,
      recurrence: recurrence ?? {} as Recurrence,
    };

    onSubmit(listData);

    // Reset form fields
    setName('');
    setBudgetLimit('');
    setCategories([]);
    setListType('One-time');
    setRecurrencePeriod('monthly');
  };
  const handleAddCategory = (category: string) => {
    if (categories.some(c => c.toLowerCase() === category.toLowerCase())) {
      alert('A category with this name already exists');
      return;
    }
    onAddCategory(category);
    setCategories(prevCategories => [...prevCategories, category]);
  };

  return (
  <div className="py-6 bg-white rounded-lg shadow-md w-full p-8 space-y-6">
    <h4 className="font-bold text-gray-800 mb-6">Create New List</h4>
    
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* List Name */}
      <div>
        <label className="block text-sm font-medium text-gray-700">List Name</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          required
        />
      </div>

      {/* List Type & Budget */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">List Type</label>
          <select
            value={listType}
            onChange={(e) => setListType(e.target.value as RecurrenceType)}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          >
            <option value="One-time">One Time</option>
            <option value="Recurring">Recurring</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Budget Limit</label>
          <input
            type="number"
            value={budgetLimit}
            onChange={(e) => setBudgetLimit(e.target.value)}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            required
            step="0.01"
            min="0"
          />
        </div>
      </div>

      {/* Recurrence Details */}
      {listType === 'Recurring' && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Recurrence</label>
          <RecurrenceForm value={listType} onChange={(e) => setRecurrence(e as Recurrence)} />
        </div>
      )}

      {/* Categories */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Categories</label>
        <CategoryForm onAddCategory={handleAddCategory} />
        <CategoryList
          categories={categories}
          onDeleteCategory={(id) => setCategories((prev) => prev.filter((c) => c !== id))}
        />
      </div>

      {/* Action Buttons */}
      <div className="flex justify-end space-x-4 pt-6">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 rounded-md text-sm font-medium border border-gray-300 text-gray-700 hover:bg-gray-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="px-4 py-2 rounded-md text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 shadow-md"
        >
          Create List
        </button>
      </div>
    </form>
  </div>
  );
}
