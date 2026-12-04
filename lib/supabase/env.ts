/**
 * Centralized, crash-safe access to environment variables.
 * Reading `process.env` inside functions (instead of at module scope) keeps
 * `next build` working even when env vars are not set yet.
 */

export function getSupabaseUrl(): string {
  return process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
}

export function getSupabaseAnonKey(): string {
  return process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '';
}

/** True when the public Supabase credentials exist (dashboard + auth). */
export function hasSupabaseConfig(): boolean {
  return Boolean(getSupabaseUrl() && getSupabaseAnonKey());
}

/** True when the server-only service-role key also exists (Meta webhook). */
export function hasServiceConfig(): boolean {
  return Boolean(getSupabaseUrl() && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

/** True when the Gemini API key exists (AI replies). */
export function hasGeminiConfig(): boolean {
  return Boolean(process.env.GEMINI_API_KEY);
}