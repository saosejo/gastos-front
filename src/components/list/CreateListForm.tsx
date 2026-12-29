import { useState } from 'react';
import type { Category, Recurrence, RecurrenceType } from '../../types';
import { useSubmit } from '../../hooks/useSubmit';
import { CategoryForm } from '../category/CategoryForm';
import { CategoryList } from '../category/CategoryList';
import { RecurrenceForm } from '../recurrence/RecurrenceForm';
import { ErrorMessage, SelectField, TextField } from '../ui/fields';
import { buttonStyles, cardStyle } from '../ui/styles';

export interface NewList {
  name: string;
  categories: Category[];
  recurrence?: Recurrence;
}

interface CreateListFormProps {
  onSubmit: (list: NewList) => Promise<void>;
  onCancel: () => void;
}

export function CreateListForm({ onSubmit, onCancel }: CreateListFormProps) {
  const [name, setName] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [listType, setListType] = useState<RecurrenceType>('One-time');
  const [recurrence, setRecurrence] = useState<Recurrence>();

  const { submit, isSubmitting, error } = useSubmit(() =>
    onSubmit({ name: name.trim(), categories, recurrence: listType === 'Recurring' ? recurrence : undefined })
  );

  return (
    <div className={`${cardStyle} mx-auto max-w-lg space-y-5 p-5 sm:p-6`}>
      <h1 className="text-2xl font-bold text-slate-900">New list</h1>
      <form id="create-list" onSubmit={submit} className="space-y-4">
        <TextField label="List name" value={name} onChange={e => setName(e.target.value)} placeholder="Household, trip to the coast…" required />
        <SelectField label="How often does it reset?" value={listType} onChange={e => setListType(e.target.value as RecurrenceType)}>
          <option value="One-time">Never (one time)</option>
          <option value="Recurring">On a schedule (recurring)</option>
        </SelectField>
        {listType === 'Recurring' && <RecurrenceForm value={listType} onChange={setRecurrence} />}
      </form>

      <section className="border-t border-slate-200 pt-4">
        <h2 className="mb-2 font-semibold text-slate-900">Categories</h2>
        <CategoryList
          categories={categories}
          onDeleteCategory={deleted => setCategories(prev => prev.filter(c => c.name !== deleted.name))}
          onUpdateCategory={(old, updated) => setCategories(prev => prev.map(c => (c.name === old.name ? updated : c)))}
        />
        <div className="mt-2">
          <CategoryForm categories={categories} onAddCategory={category => setCategories(prev => [...prev, category])} />
        </div>
      </section>

      <ErrorMessage>{error}</ErrorMessage>
      <div className="grid grid-cols-2 gap-3">
        <button type="button" onClick={onCancel} className={buttonStyles.secondary}>Cancel</button>
        <button type="submit" form="create-list" disabled={isSubmitting} className={buttonStyles.primary}>
          {isSubmitting ? 'Creating…' : 'Create list'}
        </button>
      </div>
    </div>
  );
}
