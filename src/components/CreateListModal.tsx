import React, { useState } from 'react';
import { X } from 'lucide-react';
import { CategoryForm } from './category/CategoryForm';
import { CategoryList } from './category/CategoryList';
import { RecurrenceForm } from './recurrence/RecurrenceForm';
import type { Category } from '../types';
import type { RecurrenceConfig } from '../types/list';

interface CreateListModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: {
    name: string;
    budgetLimit: number;
    categories: Category[];
    type: 'one-time' | 'recurring';
    recurrence?: RecurrenceConfig;
  }) => void;
}

const DEFAULT_CATEGORY: Category = {
  id: 'default',
  name: 'Others',
  color: '#666666'
};

export function CreateListModal({ isOpen, onClose, onSubmit }: CreateListModalProps) {
  const [name, setName] = useState('');
  const [budgetLimit, setBudgetLimit] = useState('');
  const [categories, setCategories] = useState<Category[]>([DEFAULT_CATEGORY]);
  const [listType, setListType] = useState<'one-time' | 'recurring'>('one-time');
  const [recurrence, setRecurrence] = useState<RecurrenceConfig>({
    type: 'monthly',
    startDate: new Date().toISOString().split('T')[0]
  });

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      name,
      budgetLimit: parseFloat(budgetLimit),
      categories,
      type: listType,
      recurrence: listType === 'recurring' ? recurrence : undefined
    });
    setName('');
    setBudgetLimit('');
    setCategories([DEFAULT_CATEGORY]);
    setListType('one-time');
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-md w-full">
        <div className="flex justify-between items-center p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold">Create New List</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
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
            <label className="block text-sm font-medium text-gray-700">List Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              required
            />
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

          {listType === 'recurring' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Recurrence</label>
              <RecurrenceForm
                value={recurrence}
                onChange={setRecurrence}
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Categories</label>
            <CategoryForm onAddCategory={(category) => setCategories(prev => [...prev, category])} />
            <div className="mt-3">
              <CategoryList
                categories={categories}
                onDeleteCategory={(id) => setCategories(prev => prev.filter(c => c.id !== id))}
              />
            </div>
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
            >
              Create List
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}