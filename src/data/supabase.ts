/**
 * The Supabase client.
 *
 * Both values are PUBLIC and safe to ship in the browser — the anon key only
 * grants access that Row Level Security explicitly allows (each user sees only
 * their own row). The real secret (the Anthropic key) lives on the server in
 * `api/ai.ts`, never here.
 *
 * When these env vars aren't set, `supabase` is null and the whole app runs in
 * local-only mode (data stays in this browser) — so nothing ever breaks.
 */
import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

export const supabase: SupabaseClient | null =
  url && anonKey
    ? createClient(url, anonKey, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
        },
      })
    : null

/** True when a real cloud backend is configured (accounts + sync are on). */
export const cloudEnabled = supabase !== null
