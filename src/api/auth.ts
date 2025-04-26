import type { User } from '../types';

interface AuthResponse {
  user: User;
  token: string;
}

export const auth = {
  async signIn(email: string, password: string): Promise<AuthResponse> {
    const response = await fetch('https://gastos-back.vercel.app/api/users/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    
    if (!response.ok) {
      throw new Error('Invalid credentials');
    }
    
    return response.json();
  },

  async signInWithGoogle(): Promise<void> {
    window.location.href = '/api/auth/google';
  },

  async signUp(email: string, password: string): Promise<AuthResponse> {
    const response = await fetch('https://gastos-back.vercel.app/api/users/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    
    if (!response.ok) {
      throw new Error('Registration failed');
    }
    
    return response.json();
  },

  async signOut(): Promise<void> {
    await fetch('/api/auth/signout', { method: 'POST' });
    localStorage.removeItem('auth_token');
  }
};