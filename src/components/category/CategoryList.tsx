import React from 'react';
import { X } from 'lucide-react';
import type { Category } from '../../types';

interface CategoryListProps {
  categories: Category[];
  onDeleteCategory: (id: string) => void;
  showDelete?: boolean;
}

export function CategoryList({ categories, onDeleteCategory, showDelete = true }: CategoryListProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {categories.map((category) => (
        <div
          key={category.id}
          className="flex items-center gap-2 px-3 py-1 rounded-full text-sm"
          style={{ backgroundColor: `${category.color}20`, color: category.color }}
        >
          <span>{category.name}</span>
          {showDelete && category.name !== 'Others' && (
            <button
              onClick={() => onDeleteCategory(category.id)}
              className="hover:opacity-75"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      ))}
    </div>
  );
}