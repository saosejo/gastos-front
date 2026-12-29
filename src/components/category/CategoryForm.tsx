import { useState } from 'react';
import { Plus } from 'lucide-react';
import type { Category } from '../../types';
import { useSubmit } from '../../hooks/useSubmit';
import { AmountField, ErrorMessage, TextField } from '../ui/fields';
import { buttonStyles } from '../ui/styles';

interface CategoryFormProps {
  categories: Category[];
  onAddCategory: (category: Category) => void | Promise<void>;
}

export function CategoryForm({ categories, onAddCategory }: CategoryFormProps) {
  const [name, setName] = useState('');
  const [budget, setBudget] = useState('');

  const { submit, isSubmitting, error, setError } = useSubmit(async () => {
    await onAddCategory({ name: name.trim(), budget: parseFloat(budget) || 0 });
    setName('');
    setBudget('');
  });

  return (
    <form
      noValidate
      className="space-y-3"
      onSubmit={event => {
        event.preventDefault();
        if (!name.trim()) return setError('Enter a category name.');
        if (categories.some(c => c.name.toLowerCase() === name.trim().toLowerCase())) {
          return setError('A category with this name already exists.');
        }
        return submit();
      }}
    >
      <div className="grid grid-cols-[1fr_7rem] gap-3">
        <TextField label="New category" value={name} onChange={e => setName(e.target.value)} />
        <AmountField label="Budget" value={budget} onChange={setBudget} />
      </div>
      <ErrorMessage>{error}</ErrorMessage>
      <button type="submit" disabled={isSubmitting} className={`${buttonStyles.secondary} w-full`}>
        <Plus className="h-4 w-4" />Add category
      </button>
    </form>
  );
}
