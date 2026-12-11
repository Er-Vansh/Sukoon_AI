import { createClient } from "./supabase"

const API_BASE = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "")

export function getApiUrl(path) {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`
  return `${API_BASE}${normalizedPath}`
}

export async function apiFetch(path, options = {}) {
  const supabase = createClient()
  const {
    data: { session },
  } = await supabase.auth.getSession()

  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  }

  if (session?.access_token) {
    headers.Authorization = `Bearer ${session.access_token}`
  }

  return fetch(getApiUrl(path), {
    ...options,
    headers,
  })
}

