import React, { useState } from 'react';
import type { User, RecurrenceType, RecurrencePeriod, Recurrence, ExpenseList, Category } from '../../types';
import { RecurrenceForm } from '../recurrence/RecurrenceForm';
import { CategoryForm } from '../category/CategoryForm';
import { CategoryList } from '../category/CategoryList';

interface CreateListPageProps {
  onSubmit: (data: ExpenseList) => void;
  onCancel: () => void;
  onAddCategory: (categories: Category) => void;
  onDeleteCategory: (id: string) => void;
  tempCategories: Category[]; // Display temporary categories
}

export function CreateListPage({ onSubmit, onAddCategory, onCancel, tempCategories }: CreateListPageProps) {
  const [name, setName] = useState('');
  const [budgetLimit, setBudgetLimit] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);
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
  const handleAddCategory = (category: Category) => {
    if (categories.some(c => c.name.toLowerCase() === category.name.toLowerCase())) {
      alert('A category with this name already exists');
      return;
    }
    onAddCategory(category);
    setCategories(prevCategories => [...prevCategories, category]);
  };

  return (
  <div className="py-4 sm:py-6 bg-white rounded-lg shadow-md w-full p-4 sm:p-8 space-y-4 sm:space-y-6">
    <h4 className="font-bold text-gray-800 mb-4 sm:mb-6 text-lg sm:text-xl">Create New List</h4>
    
    <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
      {/* List Name */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">List Name</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 px-3 py-2.5 sm:py-2"
          placeholder="Enter list name"
          required
        />
      </div>

      {/* List Type & Budget */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">List Type</label>
          <select
            value={listType}
            onChange={(e) => setListType(e.target.value as RecurrenceType)}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 px-3 py-2.5 sm:py-2"
          >
            <option value="One-time">One Time</option>
            <option value="Recurring">Recurring</option>
          </select>
        </div>

      </div>

      {/* Recurrence Details */}
      {listType === 'Recurring' && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Recurrence</label>
          <RecurrenceForm value={listType} onChange={(e) => setRecurrence(e as Recurrence)} />
        </div>
      )}
      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row justify-end gap-3 sm:space-x-4 pt-4 sm:pt-6">
        <button
          type="button"
          onClick={onCancel}
          className="w-full sm:w-auto px-4 py-2.5 sm:py-2 rounded-md text-sm font-medium border border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="w-full sm:w-auto px-4 py-2.5 sm:py-2 rounded-md text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 shadow-md transition-colors"
        >
          Create List
        </button>
      </div>
    </form>
    {/* Categories */}
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">Categories</label>
      <CategoryForm onAddCategory={handleAddCategory} />
      <CategoryList
        categories={tempCategories}
        onDeleteCategory={(id) => setCategories((prev) => prev.filter((c) => c.name !== id.name))}
        onUpdateCategory={(oldCategory, updatedCategory) => {
          setCategories((prev) => prev.map((c) => c.name === oldCategory.name ? updatedCategory : c));
        }}
      />
    </div>
  </div>
  );
}
