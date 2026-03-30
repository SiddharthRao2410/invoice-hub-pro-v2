/**
 * Authentication Service
 * Uses Supabase Auth — this file is kept for backward compatibility
 * Prefer using useAuth() hook from AuthContext instead
 */

import { supabase } from '@/lib/supabase';

export interface User {
  id: string;
  email: string;
  name: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
}

/**
 * Get current auth state from Supabase
 */
export async function getAuthState(): Promise<AuthState> {
  const { data: { user } } = await supabase.auth.getUser();
  if (user) {
    return {
      user: {
        id: user.id,
        email: user.email || '',
        name: user.user_metadata?.full_name || user.email?.split('@')[0] || '',
      },
      isAuthenticated: true,
    };
  }
  return { user: null, isAuthenticated: false };
}

/**
 * Login via Supabase Auth
 */
export async function login(email: string, password: string): Promise<{ success: boolean; error?: string }> {
  if (!email || !password) {
    return { success: false, error: 'Email and password are required' };
  }

  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true };
}

/**
 * Register via Supabase Auth
 */
export async function register(
  email: string,
  password: string,
  name: string
): Promise<{ success: boolean; error?: string }> {
  if (!email || !password || !name) {
    return { success: false, error: 'All fields are required' };
  }

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: name },
    },
  });

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true };
}

/**
 * Logout via Supabase Auth
 */
export async function logout(): Promise<void> {
  await supabase.auth.signOut();
}

/**
 * Check if user is authenticated
 */
export async function isAuthenticated(): Promise<boolean> {
  const { data: { session } } = await supabase.auth.getSession();
  return !!session;
}
