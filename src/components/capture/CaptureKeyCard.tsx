import { useState } from 'react';
import moment from 'moment';
import { captureApi } from '../../api/captureApi';
import { useCaptureKey } from '../../hooks/useCaptureKey';
import { useSubmit } from '../../hooks/useSubmit';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { ErrorMessage } from '../ui/fields';
import { buttonStyles, cardStyle } from '../ui/styles';
import { NewKeyField } from './NewKeyField';

type Action = 'replace' | 'revoke';

export function CaptureKeyCard() {
  const { status, isLoading, loadError, newKey, createKey, revokeKey, reload } = useCaptureKey();
  const { submit: create, isSubmitting: isCreating, error: createError } = useSubmit(createKey);
  const [confirming, setConfirming] = useState<Action | null>(null);

  const confirmations = {
    replace: {
      title: 'Replace key?',
      message: 'Your phone will stop sending payments until you put the new key on it.',
      confirmLabel: 'Replace key',
      onConfirm: createKey,
    },
    revoke: {
      title: 'Revoke key?',
      message: 'Your phone will stop sending payments. You can create a new key later.',
      confirmLabel: 'Revoke key',
      onConfirm: revokeKey,
    },
  };

  return (
    <section className={`${cardStyle} space-y-4 p-5`}>
      <div>
        <h2 className="text-lg font-bold text-slate-900">Capture from your phone</h2>
        <p className="text-sm text-slate-600">A capture key lets your phone send payments to Gastos.</p>
      </div>
      <div>
        <p className="text-sm font-medium text-slate-700">Send to</p>
        <code className="break-all text-sm text-slate-600">{captureApi.intakeUrl}</code>
      </div>

      {isLoading && <p role="status" className="text-sm text-slate-500">Loading your capture key…</p>}

      {!isLoading && loadError && (
        <>
          <ErrorMessage>{loadError}</ErrorMessage>
          <button type="button" onClick={reload} className={`${buttonStyles.secondary} w-full`}>Try again</button>
        </>
      )}

      {!isLoading && status && !status.exists && (
        <>
          <ErrorMessage>{createError}</ErrorMessage>
          <button type="button" onClick={() => create()} disabled={isCreating} className={`${buttonStyles.primary} w-full`}>
            {isCreating ? 'Creating…' : 'Create key'}
          </button>
        </>
      )}

      {!isLoading && status?.exists && (
        <>
          {newKey && <NewKeyField key={newKey} value={newKey} />}
          <p className="text-sm text-slate-600">
            Last received:{' '}
            {status.lastUsedAt
              ? <time dateTime={status.lastUsedAt}>{moment(status.lastUsedAt).format('MMM D, YYYY, h:mm A')}</time>
              : 'never'}
          </p>
          <div className="flex gap-3 *:flex-1">
            <button type="button" onClick={() => setConfirming('replace')} className={buttonStyles.secondary}>Replace key</button>
            <button type="button" onClick={() => setConfirming('revoke')} className={buttonStyles.secondary}>Revoke key</button>
          </div>
        </>
      )}

      {confirming && <ConfirmDialog {...confirmations[confirming]} onClose={() => setConfirming(null)} />}
    </section>
  );
}
