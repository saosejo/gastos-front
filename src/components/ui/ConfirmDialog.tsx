import { Dialog } from './Dialog';
import { ErrorMessage } from './fields';
import { buttonStyles } from './styles';
import { useSubmit } from '../../hooks/useSubmit';

interface ConfirmDialogProps {
  title: string;
  message: string;
  confirmLabel: string;
  /** Leave out when the action is not possible; the message then says why. */
  onConfirm?: () => void | Promise<void>;
  onClose: () => void;
}

export function ConfirmDialog({ title, message, confirmLabel, onConfirm, onClose }: ConfirmDialogProps) {
  const { submit, isSubmitting, error } = useSubmit(async () => {
    await onConfirm?.();
    onClose();
  });

  return (
    <Dialog title={title} onClose={onClose} busy={isSubmitting}>
      <p className="mb-4 text-sm text-slate-600">{message}</p>
      <ErrorMessage>{error}</ErrorMessage>
      <div className="mt-4 flex gap-3 *:flex-1">
        <button type="button" onClick={onClose} disabled={isSubmitting} className={buttonStyles.secondary}>{onConfirm ? 'Cancel' : 'Close'}</button>
        {onConfirm && (
          <button type="button" onClick={() => submit()} disabled={isSubmitting} className={buttonStyles.danger}>
            {confirmLabel}
          </button>
        )}
      </div>
    </Dialog>
  );
}
