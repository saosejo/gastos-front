import React, { useState } from 'react';
import { X, Edit2, Check, X as XIcon } from 'lucide-react';
import type { Category } from '../../types';

interface CategoryListProps {
  categories: Category[];
  onDeleteCategory: (id: Category) => void;
  onUpdateCategory: (oldCategory: Category, updatedCategory: Category) => void;
  showDelete?: boolean;
}

export function CategoryList({ categories, onDeleteCategory, onUpdateCategory, showDelete = true }: CategoryListProps) {
  const [editingCategory, setEditingCategory] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editBudget, setEditBudget] = useState(0);

  const handleEdit = (category: Category) => {
    setEditingCategory(category.name);
    setEditName(category.name);
    setEditBudget(category.budget);
  };

  const handleSave = (category: Category) => {
    if (editName.trim() === '') return;
    
    const updatedCategory: Category = {
      name: editName.trim(),
      budget: editBudget
    };
    
    onUpdateCategory(category, updatedCategory);
    setEditingCategory(null);
    setEditName('');
    setEditBudget(0);
  };

  const handleCancel = () => {
    setEditingCategory(null);
    setEditName('');
    setEditBudget(0);
  };

  return (
    <div className="space-y-3">
      {categories.map((category) => {
        const isEditing = editingCategory === category.name;
        
        return (
          <div
            key={category.name}
            className="flex items-start justify-between p-3 bg-gray-50 rounded-lg border border-gray-200"
          >
            {isEditing ? (
              // Edit Mode
              <div className="flex-1 space-y-3">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Category name"
                  />
                  <input
                    type="number"
                    value={editBudget}
                    onChange={(e) => setEditBudget(parseFloat(e.target.value) || 0)}
                    className="w-24 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Budget"
                    step="0.01"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleSave(category)}
                    className="flex items-center gap-1 px-3 py-1 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
                  >
                    <Check className="w-4 h-4" />
                    Save
                  </button>
                  <button
                    onClick={handleCancel}
                    className="flex items-center gap-1 px-3 py-1 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors"
                  >
                    <XIcon className="w-4 h-4" />
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              // View Mode
              <>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-gray-900">{category.name}</span>
                    <span className="text-sm text-gray-500">${category.budget}</span>
                  </div>
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={() => handleEdit(category)}
                    className="p-1 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded"
                    title="Edit category"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  {showDelete && (
                    <button
                      onClick={() => onDeleteCategory(category)}
                      className="p-1 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded"
                      title="Delete category"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        );
      })}
    </div>
  );
}