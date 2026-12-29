import { useState } from 'react';
import { Plus, Wallet } from 'lucide-react';
import { ListCard } from './ListCard';
import type { ExpenseList } from '../../types';
import { ShareListDialog } from '../sharing/ShareListDialog';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { buttonStyles, cardStyle } from '../ui/styles';

interface ListsViewProps {
  lists: ExpenseList[];
  currentDate?: string;
  userId: string | null;
  onCreateList: () => void;
  onShareList: (id: string, email: string) => Promise<void>;
  onDeleteList: (id: string) => Promise<void>;
}

export function ListsView({ lists, currentDate, userId, onCreateList, onShareList, onDeleteList }: ListsViewProps) {
  const [sharing, setSharing] = useState<ExpenseList | null>(null);
  const [deleting, setDeleting] = useState<ExpenseList | null>(null);

  const createButton = (
    <button onClick={onCreateList} className={buttonStyles.primary}>
      <Plus className="h-5 w-5" />New list
    </button>
  );

  return (
    <>
      <div className="mb-5 flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-slate-900">Your lists</h1>
        {lists.length > 0 && createButton}
      </div>

      {lists.length === 0 ? (
        <div className={`${cardStyle} flex flex-col items-center px-6 py-12 text-center`}>
          <Wallet className="mb-3 h-10 w-10 text-blue-600" />
          <h2 className="text-lg font-semibold text-slate-900">No lists yet</h2>
          <p className="mb-5 mt-1 max-w-xs text-sm text-slate-600">
            Make a list for your household, a trip or anything you share, and set a budget for each category.
          </p>
          {createButton}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {lists.map(list => (
            <ListCard key={list._id} list={list} currentDate={currentDate} onShare={setSharing} onDelete={list.createdBy?._id === userId ? setDeleting : undefined} />
          ))}
        </div>
      )}

      {sharing && (
        <ShareListDialog listName={sharing.name} onShare={email => onShareList(sharing._id, email)} onClose={() => setSharing(null)} />
      )}
      {deleting && (
        <ConfirmDialog
          title={`Delete ${deleting.name}?`}
          message="The list and all its expenses will be permanently deleted for everyone on it. This cannot be undone."
          confirmLabel="Delete list"
          onConfirm={() => onDeleteList(deleting._id)}
          onClose={() => setDeleting(null)}
        />
      )}
    </>
  );
}
