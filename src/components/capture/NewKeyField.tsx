import { CopyButton } from '../ui/CopyButton';
import { TextField } from '../ui/fields';

/** A newly created key, with a way to copy it. */
export function NewKeyField({ value }: { value: string }) {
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
      <CopyButton
        value={value}
        label="Copy key"
        copiedMessage="Key copied"
        errorMessage="The key could not be copied. Select it and copy it yourself."
        variant="primary"
      />
    </div>
  );
}
