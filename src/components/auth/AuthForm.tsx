import { useState } from 'react';
import { useSubmit } from '../../hooks/useSubmit';
import { ErrorMessage, TextField } from '../ui/fields';
import { buttonStyles } from '../ui/styles';

const MODES = {
  signin: { submit: 'Sign in', prompt: "Don't have an account?", other: 'Sign up', passwordProps: { autoComplete: 'current-password' } },
  signup: { submit: 'Sign up', prompt: 'Already have an account?', other: 'Sign in', passwordProps: { autoComplete: 'new-password', minLength: 6 } },
};

export type AuthView = keyof typeof MODES;

interface AuthFormProps {
  view: AuthView;
  onSubmit: (email: string, password: string) => Promise<void>;
  onGoogleSignIn: () => Promise<void>;
  onSwitchView: () => void;
}

export function AuthForm({ view, onSubmit, onGoogleSignIn, onSwitchView }: AuthFormProps) {
  const mode = MODES[view];
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { submit, isSubmitting, error } = useSubmit(() => onSubmit(email, password));

  return (
    <div className="space-y-5">
      <form onSubmit={submit} className="space-y-4">
        <TextField label="Email address" type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} />
        <TextField label="Password" type="password" required value={password} onChange={e => setPassword(e.target.value)} {...mode.passwordProps} />
        {view === 'signup' && <p className="text-sm text-slate-500">At least 6 characters.</p>}
        <ErrorMessage>{error}</ErrorMessage>
        <button type="submit" disabled={isSubmitting} className={`${buttonStyles.primary} w-full`}>
          {isSubmitting ? 'Please wait…' : mode.submit}
        </button>
      </form>
      <button type="button" onClick={onGoogleSignIn} className={`${buttonStyles.secondary} w-full`}>
        <img className="h-5 w-5" src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="" />
        Continue with Google
      </button>
      <p className="text-center text-sm text-slate-600">
        {mode.prompt}{' '}
        <button type="button" onClick={onSwitchView} className="min-h-11 font-semibold text-blue-700 hover:underline">{mode.other}</button>
      </p>
    </div>
  );
}
