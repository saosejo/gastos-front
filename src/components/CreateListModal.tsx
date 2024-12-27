import React, { useState } from 'react';
import { CategoryForm } from '../components/category/CategoryForm';
import { CategoryList } from '../components/category/CategoryList';
import { RecurrenceForm } from '../components/recurrence/RecurrenceForm';
import type { Category } from '../types';
import type { RecurrenceConfig } from '../types/list';

interface CreateListPageProps {
  onSubmit: (data: {
    name: string;
    budgetLimit: number;
    categories: Category[];
    type: 'one-time' | 'recurring';
    recurrence?: RecurrenceConfig;
  }) => void;
  onCancel: () => void;
}



export function CreateListPage({ onSubmit, onCancel }: CreateListPageProps) {
  const [name, setName] = useState('');
  const [budgetLimit, setBudgetLimit] = useState('');
  const [categories, setCategories] = useState<Category[]>();
  const [listType, setListType] = useState<'one-time' | 'recurring'>('one-time');
  const [recurrence, setRecurrence] = useState<RecurrenceConfig>({
    type: 'monthly',
    startDate: new Date().toISOString().split('T')[0]
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      name,
      budgetLimit: parseFloat(budgetLimit),
      categories: [],
      type: listType,
      recurrence: listType === 'recurring' ? recurrence : undefined
    });
    setName('');
    setBudgetLimit('');
    setCategories([]);
    setListType('one-time');
  };

  return (
    <div className="">
      <div className="py-6 bg-white rounded-lg shadow-md bg-white shadow-md rounded-lg w-full p-8 space-y-6">
      <h4 className="font-bold text-gray-800 mb-6">Create New List</h4>
        
        {/* Form */}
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
          {/* List Type */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">List Type</label>
              <select
                value={listType}
                onChange={(e) => setListType(e.target.value as 'one-time' | 'recurring')}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              >
                <option value="one-time">One Time</option>
                <option value="recurring">Recurring</option>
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

          {/* Recurrence */}
          {listType === 'recurring' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Recurrence</label>
              <RecurrenceForm value={recurrence} onChange={setRecurrence} />
            </div>
          )}

          {/* Categories */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Categories</label>
            <CategoryForm onAddCategory={(category) => setCategories(prev => [...prev??[], category])} />
            <div className="mt-3">
              <CategoryList
                categories={categories ?? []}
                onDeleteCategory={(id) => setCategories(prev => prev?.filter(c => c.id !== id))}
              />
            </div>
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
    </div>
  );
}
