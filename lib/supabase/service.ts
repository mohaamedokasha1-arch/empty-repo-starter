import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import { getSupabaseUrl } from './env';

export { hasServiceConfig } from './env';

/**
 * Service-role Supabase client — SERVER ONLY (Meta webhook).
 * Bypasses Row Level Security so the webhook can look up channels by
 * recipient ID and write conversation history without a user session.
 * Never import this from client code.
 */
export function createServiceClient() {
  return createSupabaseClient(getSupabaseUrl(), process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}