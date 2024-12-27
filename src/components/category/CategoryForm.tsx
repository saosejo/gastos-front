import React, { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { generateId } from '../../utils/generateId';
import type { Category } from '../../types';

interface CategoryFormProps {
  onAddCategory: (category: Category) => void;
}

export function CategoryForm({ onAddCategory }: CategoryFormProps) {
  const [name, setName] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddCategory({
      id: generateId(),
      name: name.trim(),
    });
    setName('');
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <input
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Category name"
        className="flex-1 rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
        required
      />
      <button
        type="submit"
        className="p-2 text-blue-600 hover:text-blue-700 rounded-md hover:bg-blue-50"
      >
        <Plus className="w-6 h-6" />
      </button>
    </form>
  );
}