import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { AuthLayout } from '../components/auth/AuthLayout';
import { AuthForm, type AuthView } from '../components/auth/AuthForm';
import { useAuth } from '../hooks/useAuth';

export function AuthPage() {
  const [view, setView] = useState<AuthView>('signin');
  const { signInWithEmail, signInWithGoogle, signUp, handleGoogleCallback } = useAuth();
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
    await signInWithEmail(email, password);
    navigate('/lists');
  };

  const handleSignInWithGoogle = async () => {
    try {
      await signInWithGoogle();
    } catch (error) {
      console.error('Error signing in with Google:', error);
    }
  };

  const handleSignUp = async (email: string, password: string) => {
    await signUp(email, password);
    navigate('/lists');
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
      <AuthForm
        key={view}
        view={view}
        onSubmit={view === 'signin' ? handleSignInWithEmail : handleSignUp}
        onGoogleSignIn={handleSignInWithGoogle}
        onSwitchView={() => setView(view === 'signin' ? 'signup' : 'signin')}
      />
    </AuthLayout>
  );
}