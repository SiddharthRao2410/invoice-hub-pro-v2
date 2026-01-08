/**
 * Authentication Service
 * Mock authentication for frontend demonstration
 */

export interface User {
  id: string;
  email: string;
  name: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
}

const STORAGE_KEY = 'invoiceai_auth';

/**
 * Get current auth state from localStorage
 */
export function getAuthState(): AuthState {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (error) {
    console.error('Failed to parse auth state:', error);
  }
  return { user: null, isAuthenticated: false };
}

/**
 * Save auth state to localStorage
 */
function saveAuthState(state: AuthState): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

/**
 * Mock login function
 */
export async function login(email: string, password: string): Promise<{ success: boolean; error?: string }> {
  // Simulate API delay
  await new Promise((resolve) => setTimeout(resolve, 1000));

  // Basic validation
  if (!email || !password) {
    return { success: false, error: 'Email and password are required' };
  }

  if (password.length < 6) {
    return { success: false, error: 'Invalid credentials' };
  }

  // Mock successful login
  const user: User = {
    id: `user_${Date.now()}`,
    email,
    name: email.split('@')[0],
  };

  saveAuthState({ user, isAuthenticated: true });
  return { success: true };
}

/**
 * Mock register function
 */
export async function register(
  email: string,
  password: string,
  name: string
): Promise<{ success: boolean; error?: string }> {
  // Simulate API delay
  await new Promise((resolve) => setTimeout(resolve, 1000));

  // Basic validation
  if (!email || !password || !name) {
    return { success: false, error: 'All fields are required' };
  }

  if (password.length < 6) {
    return { success: false, error: 'Password must be at least 6 characters' };
  }

  if (!email.includes('@')) {
    return { success: false, error: 'Invalid email format' };
  }

  // Mock successful registration
  const user: User = {
    id: `user_${Date.now()}`,
    email,
    name,
  };

  saveAuthState({ user, isAuthenticated: true });
  return { success: true };
}

/**
 * Logout function
 */
export function logout(): void {
  localStorage.removeItem(STORAGE_KEY);
}

/**
 * Check if user is authenticated
 */
export function isAuthenticated(): boolean {
  return getAuthState().isAuthenticated;
}
