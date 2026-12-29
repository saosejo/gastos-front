import { useState } from 'react';
import { useSubmit } from '../../hooks/useSubmit';
import { Dialog } from '../ui/Dialog';
import { ErrorMessage, TextField } from '../ui/fields';
import { buttonStyles } from '../ui/styles';

interface ShareListDialogProps {
  listName: string;
  onShare: (email: string) => Promise<void>;
  onClose: () => void;
}

export function ShareListDialog({ listName, onShare, onClose }: ShareListDialogProps) {
  const [email, setEmail] = useState('');
  const [sharedWith, setSharedWith] = useState('');
  const { submit, isSubmitting, error } = useSubmit(async () => {
    await onShare(email);
    setSharedWith(email);
    setEmail('');
  });

  return (
    <Dialog title={`Share ${listName}`} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <TextField label="Their email" type="email" required value={email} onChange={e => setEmail(e.target.value)} />
        <p className="text-sm text-slate-500">They need an account. Only people you add can see this list.</p>
        <ErrorMessage>{error}</ErrorMessage>
        {sharedWith && <p role="status" className="rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-800">Shared with {sharedWith}</p>}
        <button type="submit" disabled={isSubmitting} className={`${buttonStyles.primary} w-full`}>
          {isSubmitting ? 'Sharing…' : 'Share list'}
        </button>
      </form>
    </Dialog>
  );
}
