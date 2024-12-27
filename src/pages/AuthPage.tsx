import React, { useState } from 'react';
import { AuthLayout } from '../components/auth/AuthLayout';
import { SignInForm } from '../components/auth/SignInForm';
import { SignUpForm } from '../components/auth/SignUpForm';
import { useAuth } from '../hooks/useAuth';

type AuthView = 'signin' | 'signup';

export function AuthPage() {
  const [view, setView] = useState<AuthView>('signin');
  const { signInWithEmail, signInWithGoogle, signUp } = useAuth();

  return (
    <AuthLayout
      title={view === 'signin' ? 'Welcome back' : 'Create your account'}
      subtitle={view === 'signin' ? 'Sign in to your account' : 'Get started with expense tracking'}
    >
      {view === 'signin' ? (
        <SignInForm
          onSubmit={signInWithEmail}
          onGoogleSignIn={signInWithGoogle}
          onSignUpClick={() => setView('signup')}
        />
      ) : (
        <SignUpForm
          onSubmit={signUp}
          onSignInClick={() => setView('signin')}
        />
      )}
    </AuthLayout>
  );
}