import React from 'react';
import { X } from 'lucide-react';
import type { Category } from '../../types';

interface CategoryListProps {
  categories: Category[];
  onDeleteCategory: (id: Category) => void;
  showDelete?: boolean;
}

export function CategoryList({ categories, onDeleteCategory, showDelete = true }: CategoryListProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {categories.map((category) => (
        <div
          key={category.name}
          className="flex items-center gap-2 px-3 py-1 rounded-full text-sm"
        >
          <span>{category.name}</span>
          {showDelete && (
            <button
              onClick={() => onDeleteCategory(category)}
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