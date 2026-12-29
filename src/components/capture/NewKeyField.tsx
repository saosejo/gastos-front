import { useState } from 'react';
import { Copy } from 'lucide-react';
import { useSubmit } from '../../hooks/useSubmit';
import { ErrorMessage, TextField } from '../ui/fields';
import { buttonStyles } from '../ui/styles';

/** A newly created key, with a way to copy it. */
export function NewKeyField({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  const { submit: copy, error } = useSubmit(async () => {
    setCopied(false);
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      throw new Error('The key could not be copied. Select it and copy it yourself.');
    }
    setCopied(true);
  });

  return (
    <div className="space-y-2">
      <TextField
        label="Your new key"
        value={value}
        readOnly
        autoFocus
        onFocus={e => e.target.select()}
        autoComplete="off"
        spellCheck={false}
        className="font-mono"
      />
      <p className="text-sm text-slate-600">It is shown only once. Copy it now.</p>
      <button type="button" onClick={() => copy()} className={`${buttonStyles.primary} w-full`}>
        <Copy className="h-4 w-4" />Copy key
      </button>
      <ErrorMessage>{error}</ErrorMessage>
      <p role="status" className="text-sm font-medium text-emerald-800">{copied && 'Key copied'}</p>
    </div>
  );
}
