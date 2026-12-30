import moment from 'moment';
import type { Category, Expense } from '../types';

export const FALLBACK_CATEGORY = 'Others';

export const currentMonthStart = () => moment().startOf('month').format('YYYY-MM-DD');

export const activeCategories = (categories: Category[]) => categories.filter(c => !c.removedFrom);

/** Whether an expense on this date may use the category: it was not yet removed then. */
export const isActiveOn = ({ removedFrom }: Category, date: string) =>
  !removedFrom || (date !== '' && date < removedFrom.slice(0, 10));

/** Whether another category already has this name, ignoring case and outer spaces. */
export const isNameTaken = (categories: Category[], name: string) =>
  categories.some(c => c.name.trim().toLowerCase() === name.trim().toLowerCase());

export const DUPLICATE_NAME_MESSAGE = 'A category with this name already exists.';

/**
 * The categories to show for a period: the active ones, plus removed ones that have
 * expenses in it or that still existed when it started (`periodStart`, recurring lists only).
 */
export function categoriesInPeriod(categories: Category[], expenses: Expense[], periodStart?: string) {
  return categories.filter(
    ({ name, removedFrom }) =>
      !removedFrom ||
      (periodStart !== undefined && periodStart < removedFrom.slice(0, 10)) ||
      expenses.some(expense => expense.category?.name === name)
  );
}

/** How many of a category's expenses a removal made today would move. */
export function expensesToMove(expenses: Expense[], name: string) {
  const from = currentMonthStart();
  return expenses.filter(e => e.category?.name === name && e.date.slice(0, 10) >= from).length;
}
