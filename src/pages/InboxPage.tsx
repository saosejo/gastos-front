import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AcceptCaptureDialog } from '../components/capture/AcceptCaptureDialog';
import { CaptureItem } from '../components/capture/CaptureItem';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { ErrorMessage } from '../components/ui/fields';
import { buttonStyles, cardStyle } from '../components/ui/styles';
import { useCaptures, type CaptureOutcome } from '../hooks/useCaptures';
import type { Capture } from '../types';

type OpenDialog = { type: 'add' | 'ignore'; capture: Capture };

const HANDLED_NOTICE = 'That payment was already handled.';

export function InboxPage() {
  const { captures, loadError, reload, accept, ignore } = useCaptures();
  const [dialog, setDialog] = useState<OpenDialog | null>(null);
  const [notice, setNotice] = useState('');

  const open = (type: OpenDialog['type'], capture: Capture) => {
    setNotice('');
    setDialog({ type, capture });
  };

  // A request that ends late must not close a dialog opened after its own.
  const close = () => setDialog(current => (current === dialog ? null : current));

  const report = (outcome: CaptureOutcome, done: string) =>
    setNotice(outcome === 'handled' ? HANDLED_NOTICE : done);

  return (
    <div className="max-w-lg">
      <h1 className="mb-4 text-2xl font-bold text-slate-900">Inbox</h1>

      <p role="status" className={notice ? 'mb-4 rounded-xl bg-blue-50 px-3 py-2 text-sm text-blue-800' : 'sr-only'}>
        {notice}
      </p>

      {loadError && (
        <div className="mb-4 space-y-3">
          <ErrorMessage>{loadError}</ErrorMessage>
          <button type="button" onClick={reload} className={`${buttonStyles.secondary} w-full`}>Try again</button>
        </div>
      )}

      {!captures && !loadError && (
        <p role="status" className="py-12 text-center text-slate-500">Loading your payments…</p>
      )}

      {captures?.length === 0 && (
        <p className={`${cardStyle} p-5 text-center text-slate-600`}>
          Nothing to review. Payments sent from your phone appear here; set that up in your{' '}
          <Link to="/profile" className="font-medium text-blue-700">profile</Link>.
        </p>
      )}

      {captures && captures.length > 0 && (
        <ul className="space-y-3">
          {captures.map(capture => (
            <CaptureItem
              key={capture._id}
              capture={capture}
              onAdd={() => open('add', capture)}
              onIgnore={() => open('ignore', capture)}
            />
          ))}
        </ul>
      )}

      {dialog?.type === 'add' && (
        <AcceptCaptureDialog
          key={dialog.capture._id}
          capture={dialog.capture}
          onAccept={async (expense, listName) => {
            report(await accept(dialog.capture._id, expense), `Expense added to ${listName}.`);
            close();
          }}
          onClose={close}
        />
      )}
      {dialog?.type === 'ignore' && (
        <ConfirmDialog
          title="Ignore payment?"
          message="It will leave your inbox and no expense will be added."
          confirmLabel="Ignore payment"
          onConfirm={async () => report(await ignore(dialog.capture._id), 'Payment ignored.')}
          onClose={close}
        />
      )}
    </div>
  );
}
