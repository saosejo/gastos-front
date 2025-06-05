import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { auth } from '../api/auth';
import { DEBUG } from '../utils/debug';
import type { User } from '../types';

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const API_USERS_URL = import.meta.env.VITE_API_URL + '/users';
  const API_BASE_URL = import.meta.env.VITE_API_URL;

  useEffect(() => {
    // Normal authentication check
    const checkAuth = async () => {
      const token = localStorage.getItem('auth_token');
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`${API_USERS_URL}/auth/me`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        if (response.ok) {
          const user = await response.json();
          setUser(user);
          if (location.pathname === '/auth') {
            navigate('/lists');
          }
        } else {
          localStorage.removeItem('auth_token');
          localStorage.removeItem('user_id');
        }
      } catch (error) {
        console.error('Auth check failed:', error);
        localStorage.removeItem('auth_token');
        localStorage.removeItem('user_id');
      }
      
      setLoading(false);
    };

    checkAuth();
  }, [navigate, location]);

  const signInWithEmail = async (email: string, password: string) => {
    try {
      setError(null);
      const { user, token } = await auth.signIn(email, password);
      localStorage.setItem('auth_token', token);
      localStorage.setItem('user_id', user._id);
      setUser(user);
    } catch (err) {
      console.error('Email sign-in error:', err);
      setError(err instanceof Error ? err.message : 'Authentication failed');
      throw err;
    }
  };

  const signInWithGoogle = async () => {
    try {
      setError(null);
      await auth.signInWithGoogle();
    } catch (err) {
      console.error('Google sign-in error:', err);
      setError(err instanceof Error ? err.message : 'Authentication failed');
      throw err;
    }
  };

  const handleGoogleCallback = async (code: string, state: string) => {
    try {
      setError(null);
      console.log('Received state:', state);
      const { user, token } = await auth.handleGoogleCallback(code, state);
      localStorage.setItem('auth_token', token);
      localStorage.setItem('user_id', user._id);
      setUser(user);
    } catch (err) {
      console.error('Google callback error:', err);
      setError(err instanceof Error ? err.message : 'Authentication failed');
      throw err;
    }
  };

  const signUp = async (email: string, password: string) => {
    try {
      setError(null);
      const { user, token } = await auth.signUp(email, password);
      localStorage.setItem('auth_token', token);
      localStorage.setItem('user_id', user._id);
      setUser(user);
    } catch (err) {
      console.error('Sign-up error:', err);
      setError(err instanceof Error ? err.message : 'Registration failed');
      throw err;
    }
  };

  const signOut = async () => {
    try {
      if (!DEBUG.BYPASS_AUTH) {
        await auth.signOut();
      }
      setUser(null);
      setError(null);
    } catch (err) {
      console.error('Sign-out error:', err);
      setError(err instanceof Error ? err.message : 'Sign-out failed');
    }
  };

  return {
    user,
    loading,
    error,
    signInWithEmail,
    signInWithGoogle,
    handleGoogleCallback,
    signUp,
    signOut
  };
}