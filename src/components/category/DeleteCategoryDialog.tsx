import moment from 'moment';
import type { Category, Expense } from '../../types';
import { currentMonthStart, expensesToMove, FALLBACK_CATEGORY } from '../../utils/categories';
import { ConfirmDialog } from '../ui/ConfirmDialog';

interface DeleteCategoryDialogProps {
  category: Category;
  expenses: Expense[];
  onDelete: () => Promise<void>;
  onClose: () => void;
}

export function DeleteCategoryDialog({ category, expenses, onDelete, onClose }: DeleteCategoryDialogProps) {
  const count = expensesToMove(expenses, category.name);
  const month = moment(currentMonthStart()).format('MMMM YYYY');
  const isBlocked = count > 0 && category.name === FALLBACK_CATEGORY;
  const moving = count === 1 ? '1 expense' : `${count} expenses`;

  const message = isBlocked
    ? `${category.name} holds ${moving} from ${month} onwards, so it cannot be deleted. Change their category first.`
    : [
        count > 0 && `${moving} from ${month} onwards will move to ${FALLBACK_CATEGORY}.`,
        `The category is removed from ${month}. Earlier months keep it with their expenses.`,
      ].filter(Boolean).join(' ');

  return (
    <ConfirmDialog
      title={isBlocked ? `${category.name} is in use` : `Delete ${category.name}?`}
      message={message}
      confirmLabel="Delete category"
      onConfirm={isBlocked ? undefined : onDelete}
      onClose={onClose}
    />
  );
}
