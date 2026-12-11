import { createClient as createSupabaseClient } from "@supabase/supabase-js"

let browserClient = null

function getPublicEnv() {
  const url = import.meta.env.VITE_SUPABASE_URL || import.meta.env.NEXT_PUBLIC_SUPABASE_URL
  const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || import.meta.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!url || !anonKey) {
    throw new Error("Missing Supabase public environment variables.")
  }

  return { url, anonKey }
}

export function createClient() {
  if (!browserClient) {
    const { url, anonKey } = getPublicEnv()
    browserClient = createSupabaseClient(url, anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  }

  return browserClient
}

export function createBrowserClient() {
  return createClient()
}

