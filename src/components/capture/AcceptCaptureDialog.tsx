import { useState } from 'react';
import type { Capture, CaptureExpense } from '../../types';
import { captureDate } from '../../utils/captures';
import { Dialog } from '../ui/Dialog';
import { CaptureExpenseForm } from './CaptureExpenseForm';

interface AcceptCaptureDialogProps {
  capture: Capture;
  onAccept: (expense: CaptureExpense, listName: string) => Promise<void>;
  onClose: () => void;
}

export function AcceptCaptureDialog({ capture, onAccept, onClose }: AcceptCaptureDialogProps) {
  // Changing the key mounts the form again, which loads the lists from scratch.
  const [attempt, setAttempt] = useState(0);
  const [isSaving, setIsSaving] = useState(false);

  const accept = async (expense: CaptureExpense, listName: string) => {
    setIsSaving(true);
    try {
      await onAccept(expense, listName);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog title="Add to a list" onClose={onClose} busy={isSaving}>
      {capture.text && <p className="mb-4 break-words text-sm text-slate-600">{capture.text}</p>}
      <CaptureExpenseForm
        key={attempt}
        initial={{
          amount: capture.amount ?? undefined,
          description: capture.merchant ?? '',
          date: captureDate(capture),
        }}
        isSaving={isSaving}
        onAccept={accept}
        onRetry={() => setAttempt(attempt + 1)}
      />
    </Dialog>
  );
}
