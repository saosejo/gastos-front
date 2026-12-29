import { useState, type FormEvent } from 'react';

/** Runs an async action, tracking whether it is running and why it failed. */
export function useSubmit(action: () => Promise<void>) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const submit = async (event?: FormEvent) => {
    event?.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      await action();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return { submit, isSubmitting, error, setError };
}
