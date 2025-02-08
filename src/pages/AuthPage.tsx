import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthLayout } from '../components/auth/AuthLayout';
import { SignInForm } from '../components/auth/SignInForm';
import { SignUpForm } from '../components/auth/SignUpForm';
import { useAuth } from '../hooks/useAuth';

type AuthView = 'signin' | 'signup';

export function AuthPage() {
  const [view, setView] = useState<AuthView>('signin');
  const { signInWithEmail, signInWithGoogle, signUp } = useAuth();
  const navigate = useNavigate();
  const handleSignInWithEmail = async (email: string, password: string) => {
    try {
      await signInWithEmail(email, password);
      navigate('/lists'); // Redirect to /lists after successful sign-in
    } catch (error) {
      console.error('Error signing in with email:', error);
      // Handle error (e.g., show error message to the user)
    }
  };
  return (
    <AuthLayout
      title={view === 'signin' ? 'Welcome back' : 'Create your account'}
      subtitle={view === 'signin' ? 'Sign in to your account' : 'Get started with expense tracking'}
    >
      {view === 'signin' ? (
        <SignInForm
          onSubmit={handleSignInWithEmail}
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