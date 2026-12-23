import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { AuthLayout } from '../components/auth/AuthLayout';
import { SignInForm } from '../components/auth/SignInForm';
import { SignUpForm } from '../components/auth/SignUpForm';
import { useAuth } from '../hooks/useAuth';

type AuthView = 'signin' | 'signup';

export function AuthPage() {
  const [view, setView] = useState<AuthView>('signin');
  const { signInWithEmail, signInWithGoogle, signUp, handleGoogleCallback, error } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  // A Google code works once. Remember which one was sent, because this effect
  // runs again on every render and twice in React StrictMode.
  const handledCode = useRef<string | null>(null);

  useEffect(() => {
    // Handle Google OAuth callback
    const processGoogleCallback = async () => {
      const searchParams = new URLSearchParams(location.search);
      const code = searchParams.get('code');
      const state = searchParams.get('state');
      const error = searchParams.get('error');

      if (error) {
        console.error('Google authentication error:', error);
        navigate('/auth');
        return;
      }

      if (code && state) {
        if (handledCode.current === code) return;
        handledCode.current = code;

        try {
          await handleGoogleCallback(code, state);
          navigate('/lists');
        } catch (error) {
          console.error('Error handling Google callback:', error);
          navigate('/auth');
        }
      }
    };

    if (location.pathname === '/auth/callback') {
      processGoogleCallback();
    }
  }, [location, navigate, handleGoogleCallback]);

  const handleSignInWithEmail = async (email: string, password: string) => {
    try {
      await signInWithEmail(email, password);
      navigate('/lists');
    } catch (error) {
      console.error('Error signing in with email:', error);
    }
  };

  const handleSignInWithGoogle = async () => {
    try {
      await signInWithGoogle();
    } catch (error) {
      console.error('Error signing in with Google:', error);
    }
  };

  const handleSignUp = async (email: string, password: string) => {
    try {
      await signUp(email, password);
      navigate('/lists');
    } catch (error) {
      console.error('Error signing up:', error);
    }
  };

  // Don't render the forms while processing the Google callback
  if (location.pathname === '/auth/callback') {
    return (
      <AuthLayout title="Authenticating..." subtitle="Please wait while we complete the authentication process">
        <div className="flex justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title={view === 'signin' ? 'Welcome back' : 'Create your account'}
      subtitle={view === 'signin' ? 'Sign in to your account' : 'Get started with expense tracking'}
    >
      {view === 'signin' ? (
        <SignInForm
          onSubmit={handleSignInWithEmail}
          onGoogleSignIn={handleSignInWithGoogle}
          onSignUpClick={() => setView('signup')}
        />
      ) : (
        <SignUpForm
          onSubmit={handleSignUp}
          onGoogleSignIn={handleSignInWithGoogle}
          onSignInClick={() => setView('signin')}
        />
      )}
      {error && (
        <div className="mt-4 text-sm text-center text-red-600">
          {error}
        </div>
      )}
    </AuthLayout>
  );
}