import React, { useState } from 'react';
import { Settings } from 'lucide-react';
import { CategoryForm } from './CategoryForm';
import { CategoryList } from './CategoryList';
import type { Category } from '../../types';

interface ManageCategoriesProps {
  categories: Category[];
  onAddCategory: (category: Category) => void;
  onDeleteCategory: (categoryId: Category) => void;
  onUpdateCategory: (oldCategory: Category, updatedCategory: Category) => void;
}

export function ManageCategories({
  categories,
  onAddCategory,
  onDeleteCategory,
  onUpdateCategory
}: ManageCategoriesProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const handleAddCategory = (category: Category) => {
    if (categories.some(c => c.name.toLowerCase() === category.name.toLowerCase())) {
      alert('A category with this name already exists');
      return;
    }
    onAddCategory(category);
  };

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden">
      <div
        className="p-4 flex justify-between items-center cursor-pointer hover:bg-gray-50"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <h3 className="text-lg font-medium text-gray-900">Manage Categories</h3>
        <Settings className={`w-5 h-5 text-gray-500 transform transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
      </div>
      
      {isExpanded && (
        <div className="p-4 border-t border-gray-200 space-y-4">
          <CategoryForm onAddCategory={handleAddCategory} />
          <div className="mt-4">
            <CategoryList
              categories={categories}
              onDeleteCategory={onDeleteCategory}
              onUpdateCategory={onUpdateCategory}
            />
          </div>
        </div>
      )}
    </div>
  );
}