import { createClient } from "@supabase/supabase-js"
import { env } from "./env.js"

if (!env.supabaseUrl || !env.supabaseAnonKey) {
  console.warn("[supabase] Missing SUPABASE_URL or SUPABASE_ANON_KEY in environment.")
}

export const supabasePublic =
  env.supabaseUrl && env.supabaseAnonKey
    ? createClient(env.supabaseUrl, env.supabaseAnonKey, {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      })
    : null

export const supabaseAdmin =
  env.supabaseUrl && env.supabaseServiceRoleKey
    ? createClient(env.supabaseUrl, env.supabaseServiceRoleKey, {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      })
    : null

export function createUserScopedClient(accessToken) {
  if (!env.supabaseUrl || !env.supabaseAnonKey) {
    throw new Error("Missing Supabase environment variables.")
  }

  return createClient(env.supabaseUrl, env.supabaseAnonKey, {
    global: {
      headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
    },
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  })
}

