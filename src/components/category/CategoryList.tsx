import { useState } from 'react';
import { Check, Pencil, Trash2, X } from 'lucide-react';
import type { Category } from '../../types';
import { formatMoney } from '../../utils/money';
import { AmountField, TextField } from '../ui/fields';
import { buttonStyles } from '../ui/styles';

interface CategoryListProps {
  categories: Category[];
  onDeleteCategory: (category: Category) => void;
  onUpdateCategory: (oldCategory: Category, updatedCategory: Category) => void;
}

export function CategoryList({ categories, onDeleteCategory, onUpdateCategory }: CategoryListProps) {
  const [editing, setEditing] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [budget, setBudget] = useState('');

  const edit = (category: Category) => {
    setEditing(category.name);
    setName(category.name);
    setBudget(String(category.budget));
  };

  const save = (category: Category) => {
    if (!name.trim()) return;
    onUpdateCategory(category, { name: name.trim(), budget: parseFloat(budget) || 0 });
    setEditing(null);
  };

  return (
    <ul className="divide-y divide-slate-100">
      {categories.map(category => (
        <li key={category.name} className="flex items-end gap-1 py-2">
          {editing === category.name ? (
            <>
              <div className="grid flex-1 grid-cols-[1fr_6rem] gap-2">
                <TextField label="Name" value={name} onChange={e => setName(e.target.value)} />
                <AmountField label="Budget" value={budget} onChange={setBudget} />
              </div>
              <button type="button" onClick={() => save(category)} aria-label="Save category" className={buttonStyles.icon}>
                <Check className="h-5 w-5" />
              </button>
              <button type="button" onClick={() => setEditing(null)} aria-label="Cancel editing" className={buttonStyles.icon}>
                <X className="h-5 w-5" />
              </button>
            </>
          ) : (
            <>
              <p className="min-w-0 flex-1 self-center truncate font-medium text-slate-900">{category.name}</p>
              <p className="self-center text-sm text-slate-500 tabular-nums">{formatMoney(category.budget)}</p>
              <button type="button" onClick={() => edit(category)} aria-label={`Edit ${category.name}`} className={buttonStyles.icon}>
                <Pencil className="h-4 w-4" />
              </button>
              <button type="button" onClick={() => onDeleteCategory(category)} aria-label={`Delete ${category.name}`} className={buttonStyles.icon}>
                <Trash2 className="h-4 w-4" />
              </button>
            </>
          )}
        </li>
      ))}
    </ul>
  );
}
