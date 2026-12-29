import { useEffect, useId, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { buttonStyles } from './styles';

interface DialogProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
}

/** A bottom sheet on phones and a centred dialog on larger screens. Mount it to open it. */
export function Dialog({ title, onClose, children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  // showModal() traps focus, closes on Escape and returns focus on close.
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal?.();
    dialog?.querySelector<HTMLElement>('[data-autofocus]')?.focus();
    return () => dialog?.close?.();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={e => {
        if (e.target !== e.currentTarget) return;
        e.preventDefault();
        onClose();
      }}
      className="m-0 mt-auto max-h-[90dvh] w-full max-w-full overflow-y-auto rounded-t-3xl p-0 shadow-xl backdrop:bg-slate-900/40 sm:m-auto sm:max-w-md sm:rounded-3xl"
    >
      <div className="flex items-center justify-between gap-3 py-3 pl-5 pr-3">
        <h2 id={titleId} className="text-lg font-bold text-slate-900">{title}</h2>
        <button type="button" onClick={onClose} aria-label="Close" className={buttonStyles.icon}>
          <X className="h-5 w-5" />
        </button>
      </div>
      <div className="px-5 pb-6">{children}</div>
    </dialog>
  );
}
