import { useState } from 'react';
import { Copy } from 'lucide-react';
import { useSubmit } from '../../hooks/useSubmit';
import { ErrorMessage } from './fields';
import { buttonStyles } from './styles';

interface CopyButtonProps {
  value: string;
  label: string;
  copiedMessage: string;
  errorMessage: string;
  variant?: 'primary' | 'secondary';
}

/** Copies a value to the clipboard and says whether it worked. */
export function CopyButton({ value, label, copiedMessage, errorMessage, variant = 'secondary' }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);
  const { submit: copy, error } = useSubmit(async () => {
    setCopied(false);
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      throw new Error(errorMessage);
    }
    setCopied(true);
  });

  return (
    <div className="space-y-2">
      <button type="button" onClick={() => copy()} className={`${buttonStyles[variant]} w-full`}>
        <Copy className="h-4 w-4" />{label}
      </button>
      <ErrorMessage>{error}</ErrorMessage>
      <p role="status" className="text-sm font-medium text-emerald-800">{copied && copiedMessage}</p>
    </div>
  );
}
