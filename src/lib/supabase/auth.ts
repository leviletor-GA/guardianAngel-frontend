import { createClient } from "~/lib/supabase/client";
import type { AuthError } from "@supabase/supabase-js";

/**
 * Auth utility functions for authentication operations
 */

export interface SignUpResult {
  user: any;
  session: any;
  error: AuthError | null;
}

export interface SignInResult {
  user: any;
  session: any;
  error: AuthError | null;
}

/**
 * Sign up a new user with email and password
 * @param email - User's email address
 * @param password - User's password
 * @returns Promise with user, session, and error
 */
export async function signUp(
  email: string,
  password: string
): Promise<SignUpResult> {
  const supabase = createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  });

  return {
    user: data.user,
    session: data.session,
    error,
  };
}

/**
 * Sign in an existing user with email and password
 * @param email - User's email address
 * @param password - User's password
 * @returns Promise with user, session, and error
 */
export async function signIn(
  email: string,
  password: string
): Promise<SignInResult> {
  const supabase = createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  return {
    user: data.user,
    session: data.session,
    error,
  };
}

/**
 * Sign in with magic link (passwordless)
 * @param email - User's email address
 * @returns Promise with success status and error
 */
export async function signInWithMagicLink(
  email: string
): Promise<{ success: boolean; error: AuthError | null }> {
  const supabase = createClient();
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo: `${window.location.origin}/auth/callback`,
    },
  });

  return {
    success: !error,
    error,
  };
}

/**
 * Sign out the current user
 * @returns Promise with error if any
 */
export async function signOut(): Promise<{ error: AuthError | null }> {
  const supabase = createClient();
  const { error } = await supabase.auth.signOut();

  return { error };
}

/**
 * Get the current session
 * @returns Promise with session or null
 */
export async function getSession(): Promise<{
  session: any;
  error: AuthError | null;
}> {
  const supabase = createClient();
  const { data, error } = await supabase.auth.getSession();

  return {
    session: data.session,
    error,
  };
}

/**
 * Get the current user
 * @returns Promise with user or null
 */
export async function getUser(): Promise<{
  user: any;
  error: AuthError | null;
}> {
  const supabase = createClient();
  const { data, error } = await supabase.auth.getUser();

  return {
    user: data.user,
    error,
  };
}

/**
 * Listen to authentication state changes
 * @param callback - Function called when auth state changes
 * @returns Subscription object with unsubscribe method
 */
export function onAuthStateChange(
  callback: (event: string, session: any) => void
) {
  const supabase = createClient();
  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange((event, session) => {
    callback(event, session);
  });
  return { subscription };
}

/**
 * Request password reset email
 * @param email - User's email address
 * @returns Promise with success status and error
 */
export async function resetPassword(
  email: string
): Promise<{ success: boolean; error: AuthError | null }> {
  const supabase = createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/auth/reset-password`,
  });

  return {
    success: !error,
    error,
  };
}

/**
 * Update user password (requires valid session)
 * @param newPassword - New password
 * @returns Promise with user and error
 */
export async function updatePassword(
  newPassword: string
): Promise<{ user: any; error: AuthError | null }> {
  const supabase = createClient();
  const { data, error } = await supabase.auth.updateUser({
    password: newPassword,
  });

  return {
    user: data.user,
    error,
  };
}

/**
 * Update user profile (email, metadata, etc.)
 * @param updates - Object with fields to update
 * @returns Promise with user and error
 */
export async function updateProfile(updates: {
  email?: string;
  data?: Record<string, any>;
}): Promise<{ user: any; error: AuthError | null }> {
  const supabase = createClient();
  const { data, error } = await supabase.auth.updateUser(updates);

  return {
    user: data.user,
    error,
  };
}
