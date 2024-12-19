import React, { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { generateId } from '../../utils/generateId';
import type { Category } from '../../types';

interface CategoryFormProps {
  onAddCategory: (category: Category) => void;
}

export function CategoryForm({ onAddCategory }: CategoryFormProps) {
  const [name, setName] = useState('');
  const [color, setColor] = useState('#666666');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddCategory({
      id: generateId(),
      name: name.trim(),
      color
    });
    setName('');
    setColor('#666666');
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
      <input
        type="color"
        value={color}
        onChange={(e) => setColor(e.target.value)}
        className="w-12 h-10 p-1 rounded-md border-gray-300 cursor-pointer"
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