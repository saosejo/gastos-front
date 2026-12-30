import moment from 'moment';
import { Copy, Plus, X } from 'lucide-react';
import type { Capture } from '../../types';
import { captureDate } from '../../utils/captures';
import { formatMoney } from '../../utils/money';
import { buttonStyles, cardStyle } from '../ui/styles';

interface CaptureItemProps {
  capture: Capture;
  onAdd: () => void;
  onIgnore: () => void;
}

export function CaptureItem({ capture, onAdd, onIgnore }: CaptureItemProps) {
  const { amount, merchant, text, duplicateCount, possibleDuplicate } = capture;
  const date = captureDate(capture);

  return (
    <li className={`${cardStyle} space-y-3 p-4`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="break-words font-semibold text-slate-900">{merchant ?? 'Unknown merchant'}</p>
          <time dateTime={date} className="text-sm text-slate-500">{moment(date).format('MMM D, YYYY')}</time>
        </div>
        <p className="shrink-0 font-semibold tabular-nums text-slate-900">
          {amount === null ? 'No amount' : formatMoney(amount)}
        </p>
      </div>
      {text && <p className="break-words text-sm text-slate-600">{text}</p>}
      {possibleDuplicate && (
        <p className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-1 text-xs font-medium text-amber-800">
          <Copy className="h-3.5 w-3.5" aria-hidden="true" />Possible duplicate
        </p>
      )}
      {duplicateCount > 0 && (
        <p className="text-sm text-slate-500">
          Received again {duplicateCount === 1 ? 'once' : `${duplicateCount} times`}
        </p>
      )}
      <div className="flex gap-3 *:flex-1">
        <button type="button" onClick={onIgnore} className={buttonStyles.secondary}>
          <X className="h-4 w-4" />Ignore
        </button>
        <button type="button" onClick={onAdd} className={buttonStyles.primary}>
          <Plus className="h-4 w-4" />Add to list
        </button>
      </div>
    </li>
  );
}
