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
    <div className="flex gap-2">
      <div >
        <label>Name</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Name"
          className="flex-1 rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
        />
      </div>
      <div >
        <label>Budget</label>
        <input
         
          value={budget}
          onChange={(e) => setBudget(parseFloat(e.target.value) || 0)}
          placeholder="Budget limit"
          className="flex-1 rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
        />
      </div>
      <button
        type="button"
        onClick={handleSubmit}
        className="p-2 text-blue-600 hover:text-blue-700 rounded-md hover:bg-blue-50"
      >
        <Plus className="w-6 h-6" />
      </button>
    </div>
  );
}