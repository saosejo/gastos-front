import { useState } from 'react';
import type { Category, Expense } from '../../types';
import { Dialog } from '../ui/Dialog';
import { CategoryForm } from './CategoryForm';
import { CategoryList } from './CategoryList';
import { DeleteCategoryDialog } from './DeleteCategoryDialog';

interface ManageCategoriesProps {
  categories: Category[];
  onAddCategory: (category: Category) => Promise<void>;
  /** All the list's expenses, to say what a removal would move. */
  expenses: Expense[];
  onDeleteCategory: (category: Category) => Promise<void>;
  onUpdateCategory: (oldCategory: Category, updatedCategory: Category) => Promise<void>;
  onClose: () => void;
}

export function ManageCategories({ categories, expenses, onAddCategory, onDeleteCategory, onUpdateCategory, onClose }: ManageCategoriesProps) {
  const [deleting, setDeleting] = useState<Category | null>(null);

  return (
    <Dialog title="Categories" onClose={onClose}>
      <CategoryList categories={categories} onDeleteCategory={setDeleting} onUpdateCategory={onUpdateCategory} />
      <div className="mt-4 border-t border-slate-200 pt-4">
        <CategoryForm categories={categories} onAddCategory={onAddCategory} />
      </div>
      {deleting && (
        <DeleteCategoryDialog
          category={deleting}
          expenses={expenses}
          onDelete={() => onDeleteCategory(deleting)}
          onClose={() => setDeleting(null)}
        />
      )}
    </Dialog>
  );
}
