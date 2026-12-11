import { supabasePublic } from "../config/supabase.js"

/**
 * Verifies the Bearer JWT token via Supabase Auth and attaches req.user and req.accessToken.
 */
export async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || ""
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : ""

    if (!token) {
      return res.status(401).json({ error: "Authentication token required." })
    }

    if (!supabasePublic) {
      return res.status(500).json({ error: "Supabase client is not configured." })
    }

    const { data, error } = await supabasePublic.auth.getUser(token)

    if (error || !data?.user) {
      return res.status(401).json({ error: "Invalid or expired session token." })
    }

    req.user = data.user
    req.accessToken = token
    next()
  } catch (err) {
    next(err)
  }
}

