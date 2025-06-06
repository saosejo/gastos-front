import type { User } from '../types';

interface AuthResponse {
  user: User;
  token: string;
}

const API_USERS_URL = import.meta.env.VITE_API_URL + '/users';
const API_BASE_URL = import.meta.env.VITE_API_URL;
const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;
const GOOGLE_REDIRECT_URI = import.meta.env.VITE_GOOGLE_REDIRECT_URI;

// Validate OAuth configuration
if (!GOOGLE_CLIENT_ID) {
  console.error('Missing VITE_GOOGLE_CLIENT_ID environment variable');
}

if (!GOOGLE_REDIRECT_URI) {
  console.error('Missing VITE_GOOGLE_REDIRECT_URI environment variable');
}

// Generate a random state string
const generateState = () => {
  const array = new Uint32Array(8);
  window.crypto.getRandomValues(array);
  return Array.from(array, dec => ('0' + dec.toString(16)).slice(-2)).join('');
};

export const auth = {
  async signIn(email: string, password: string): Promise<AuthResponse> {
    const response = await fetch(`${API_USERS_URL}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Invalid credentials' }));
      throw new Error(error.message || 'Invalid credentials');
    }
    
    return response.json();
  },

  async signInWithGoogle(): Promise<void> {
    console.log('GOOGLE_CLIENT_ID', GOOGLE_CLIENT_ID);
    console.log('GOOGLE_REDIRECT_URI', GOOGLE_REDIRECT_URI);
    if (!GOOGLE_CLIENT_ID) {
      throw new Error('Google OAuth client ID is not configured');
    }

    const googleAuthUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
    const state = generateState();
    console.log('Generated state:', state);
    // Store state in sessionStorage for validation when the user returns
    sessionStorage.setItem('googleOAuthState', state);
    
    const params = {
      client_id: GOOGLE_CLIENT_ID,
      redirect_uri: GOOGLE_REDIRECT_URI,
      response_type: 'code',
      scope: 'email profile openid',
      state,
      access_type: 'offline',
      prompt: 'consent select_account'
    };

    // Debug OAuth URL parameters
    console.log('Google OAuth URL parameters:', params);

    googleAuthUrl.search = new URLSearchParams(params).toString();
    const finalUrl = googleAuthUrl.toString();
    
    // Debug final URL
    console.log('Redirecting to:', finalUrl);
    
    window.location.href = finalUrl;
  },

  async handleGoogleCallback(code: string, state: string): Promise<AuthResponse> {
    // Validate state parameter
    const storedState = sessionStorage.getItem('googleOAuthState');
    console.log('Stored state:', storedState);
    //sessionStorage.removeItem('googleOAuthState'); // Clean up

    if (!storedState || storedState !== state) {
      throw new Error('Invalid state parameter');
    }

    const response = await fetch(`${API_BASE_URL}/list/auth/google/callback`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        code,
        redirect_uri: GOOGLE_REDIRECT_URI 
      }),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Google authentication failed' }));
      throw new Error(error.message || 'Google authentication failed');
    }

    return response.json();
  },

  async signUp(email: string, password: string): Promise<AuthResponse> {
    const response = await fetch(`${API_USERS_URL}/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Registration failed' }));
      throw new Error(error.message || 'Registration failed');
    }
    
    return response.json();
  },

  async signOut(): Promise<void> {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user_id');
    sessionStorage.removeItem('googleOAuthState');
  }
};