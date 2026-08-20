"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

let browserClient: SupabaseClient | null | undefined;
const demoMode = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

export function getSupabaseBrowserClient(): SupabaseClient | null {
  "use client";
  if (browserClient !== undefined) return browserClient;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  browserClient = url && key ? createBrowserClient(url, key) : null;
  return browserClient;
}

export async function signInWithOAuth(provider: "google" | "apple"): Promise<{ error: Error | null }> {
  const client = getSupabaseBrowserClient();
  if (!client && demoMode) return { error: null };
  if (!client) return { error: new Error("L’authentification n’est pas configurée. Ajoutez les variables Supabase côté frontend.") };
  const { error } = await client.auth.signInWithOAuth({
    provider,
    options: { redirectTo: `${window.location.origin}/auth/callback` },
  });
  return { error: error ? new Error(error.message) : null };
}

export async function signInWithPassword(email: string, password: string): Promise<{ error: Error | null }> {
  const client = getSupabaseBrowserClient();
  if (!client && demoMode) return { error: null };
  if (!client) return { error: new Error("L’authentification n’est pas configurée. Ajoutez les variables Supabase côté frontend.") };
  const { error } = await client.auth.signInWithPassword({ email, password });
  return { error: error ? new Error(error.message) : null };
}

export async function signUpWithPassword(email: string, password: string, username: string): Promise<{ error: Error | null; needsEmailConfirmation: boolean }> {
  const client = getSupabaseBrowserClient();
  if (!client && demoMode) return { error: null, needsEmailConfirmation: false };
  if (!client) return { error: new Error("L’authentification n’est pas configurée. Ajoutez les variables Supabase côté frontend."), needsEmailConfirmation: false };
  const { data, error } = await client.auth.signUp({ email, password, options: { data: { username } } });
  return { error: error ? new Error(error.message) : null, needsEmailConfirmation: !data.session };
}

export async function sendPasswordReset(email: string): Promise<{ error: Error | null }> {
  const client = getSupabaseBrowserClient();
  if (!client && demoMode) return { error: null };
  if (!client) return { error: new Error("L’authentification n’est pas configurée. Ajoutez les variables Supabase côté frontend.") };
  const { error } = await client.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/mot-de-passe-oublie` });
  return { error: error ? new Error(error.message) : null };
}
