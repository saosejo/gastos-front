import { useState, useEffect } from 'react';
import { auth } from '../api/auth';
import { DEBUG } from '../utils/debug';
import type { User } from '../types';

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Debug mode: immediately set mock user
    // if (DEBUG.BYPASS_AUTH) {
    //   setUser(DEBUG.MOCK_USER);
    //   setLoading(false);
    //   return;
    // }

    // Normal authentication check
    const checkAuth = async () => {
      const token = localStorage.getItem('auth_token');
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await fetch('https://gastos-back.vercel.app/api/users/auth/me', {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        if (response.ok) {
          const user = await response.json();
          setUser(user);
        } else {
          localStorage.removeItem('auth_token');
        }
      } catch (error) {
        console.error('Auth check failed:', error);
      }
      
      setLoading(false);
    };

    checkAuth();
  }, []);

  // Rest of the hook implementation remains the same
  const signInWithEmail = async (email: string, password: string) => {
    const { user, token } = await auth.signIn(email, password);
    localStorage.setItem('auth_token', token);
    setUser(user);
    localStorage.setItem('user_id', user._id);
  };

  const signInWithGoogle = async () => {
    await auth.signInWithGoogle();
  };

  const signUp = async (email: string, password: string) => {
    const { user, token } = await auth.signUp(email, password);
    localStorage.setItem('auth_token', token);
    setUser(user);
    localStorage.setItem('user_id', user._id);
  };

  const signOut = async () => {
    if (!DEBUG.BYPASS_AUTH) {
      await auth.signOut();
    }
    setUser(null);
  };

  return {
    user,
    loading,
    signInWithEmail,
    signInWithGoogle,
    signUp,
    signOut
  };
}