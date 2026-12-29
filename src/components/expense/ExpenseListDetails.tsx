import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, Plus, Share2 } from 'lucide-react';
import type { Category, Expense, ExpenseList } from '../../types';
import { activeCategories, categoriesInPeriod } from '../../utils/categories';
import { filterExpensesByPeriod, listPeriodLabel, viewedPeriodStart } from '../../utils/period';
import { BudgetStatus } from '../budget/BudgetStatus';
import { PaidBy } from '../budget/PaidBy';
import { ManageCategories } from '../category/ManageCategories';
import { ShareListDialog } from '../sharing/ShareListDialog';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { Dialog } from '../ui/Dialog';
import { buttonStyles, cardStyle } from '../ui/styles';
import { ExpenseFeed } from './ExpenseFeed';
import { ExpenseForm, type ExpenseValues } from './ExpenseForm';
import { PeriodNavigation } from './PeriodNavigation';

interface ExpenseListDetailsProps {
  list: ExpenseList;
  onAddExpense: (expense: Expense) => Promise<void>;
  onShare: (email: string) => Promise<void>;
  onDeleteExpense: (expenseId: string) => Promise<void>;
  onUpdateExpense: (expenseId: string, updatedExpense: Partial<Expense>) => Promise<void>;
  onAddCategory: (category: Category) => Promise<void>;
  onDeleteCategory: (category: Category) => Promise<void>;
  onUpdateCategory: (oldCategory: Category, updatedCategory: Category) => Promise<void>;
  currentDate: string;
  onNavigatePeriod: (date: string) => void;
}

type OpenDialog =
  | { type: 'add' | 'share' | 'categories' }
  | { type: 'edit' | 'delete'; expense: Expense };

export function ExpenseListDetails({
  list,
  onAddExpense,
  onShare,
  onDeleteExpense,
  onUpdateExpense,
  onAddCategory,
  onDeleteCategory,
  onUpdateCategory,
  currentDate,
  onNavigatePeriod,
}: ExpenseListDetailsProps) {
  const [dialog, setDialog] = useState<OpenDialog | null>(null);
  const close = () => setDialog(null);
  const expenses = filterExpensesByPeriod(list.expenses, list.recurrence, currentDate);
  const periodStart = viewedPeriodStart(list.recurrence, currentDate);
  const shownCategories = categoriesInPeriod(list.categories, expenses, periodStart);
  const openCategories = activeCategories(list.categories);

  const toExpense = ({ categoryName, ...values }: ExpenseValues) => ({
    ...values,
    category: { _id: '', name: categoryName, budget: 0 },
  });

  const add = async (values: ExpenseValues) => {
    await onAddExpense({
      ...toExpense(values),
      _id: crypto.randomUUID(),
      createdBy: { _id: '', name: '', email: '' },
      listId: list._id,
    });
    close();
  };

  return (
    <>
      <header className="mb-4">
        <Link to="/lists" className="-ml-1 inline-flex min-h-11 items-center gap-1 text-sm font-medium text-blue-700">
          <ChevronLeft className="h-4 w-4" />All lists
        </Link>
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="break-words text-2xl font-bold text-slate-900">{list.name}</h1>
            {list.recurrence.type === 'One-time' && <p className="text-sm text-slate-500">{listPeriodLabel(list.recurrence)}</p>}
          </div>
          <div className="flex shrink-0 gap-2">
            <button onClick={() => setDialog({ type: 'share' })} aria-label="Share list" className={buttonStyles.secondary}>
              <Share2 className="h-4 w-4" /><span className="hidden sm:inline">Share</span>
            </button>
            <button onClick={() => setDialog({ type: 'add' })} className={`${buttonStyles.primary} hidden lg:inline-flex`}>
              <Plus className="h-5 w-5" />Add expense
            </button>
          </div>
        </div>
      </header>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
        <aside className="space-y-4 lg:order-2">
          {list.recurrence.type === 'Recurring' && (
            <PeriodNavigation currentDate={currentDate} period={list.recurrence.period ?? 'monthly'} onNavigate={onNavigatePeriod} />
          )}
          <section className={`${cardStyle} p-5`} aria-label="Budget">
            <BudgetStatus categories={shownCategories} expenses={expenses} />
            <button onClick={() => setDialog({ type: 'categories' })} className={`${buttonStyles.quiet} mt-3 w-full`}>
              Edit categories
            </button>
          </section>
          <section className={`${cardStyle} p-5`}>
            <h2 className="mb-3 font-semibold text-slate-900">Paid by</h2>
            <PaidBy expenses={expenses} />
          </section>
        </aside>
        <div className="min-w-0 pb-16 lg:order-1 lg:pb-0">
          <ExpenseFeed
            expenses={expenses}
            categories={shownCategories}
            onEdit={expense => setDialog({ type: 'edit', expense })}
            onDelete={expense => setDialog({ type: 'delete', expense })}
          />
        </div>
      </div>

      <button
        onClick={() => setDialog({ type: 'add' })}
        className={`${buttonStyles.primary} fixed bottom-20 right-4 z-20 min-h-14 rounded-full px-5 shadow-lg lg:hidden`}
      >
        <Plus className="h-5 w-5" />Add expense
      </button>

      {dialog?.type === 'add' && (
        <Dialog title="Add expense" onClose={close}>
          <ExpenseForm categories={openCategories} submitLabel="Add expense" onSubmit={add} />
        </Dialog>
      )}
      {dialog?.type === 'edit' && (
        <Dialog title="Edit expense" onClose={close}>
          <ExpenseForm
            // An old expense may keep the removed category it already has.
            categories={list.categories.filter(c => !c.removedFrom || c.name === dialog.expense.category?.name)}
            initial={{
              amount: dialog.expense.amount,
              description: dialog.expense.description,
              categoryName: dialog.expense.category?.name ?? '',
              date: dialog.expense.date.split('T')[0],
            }}
            submitLabel="Save changes"
            onSubmit={async values => {
              await onUpdateExpense(dialog.expense._id, toExpense(values));
              close();
            }}
          />
        </Dialog>
      )}
      {dialog?.type === 'delete' && (
        <ConfirmDialog
          title="Delete expense?"
          message={`“${dialog.expense.description}” will be deleted for everyone on this list.`}
          confirmLabel="Delete expense"
          onConfirm={() => onDeleteExpense(dialog.expense._id)}
          onClose={close}
        />
      )}
      {dialog?.type === 'share' && <ShareListDialog listName={list.name} onShare={onShare} onClose={close} />}
      {dialog?.type === 'categories' && (
        <ManageCategories
          categories={openCategories}
          expenses={list.expenses}
          onAddCategory={onAddCategory}
          onDeleteCategory={onDeleteCategory}
          onUpdateCategory={onUpdateCategory}
          onClose={close}
        />
      )}
    </>
  );
}
