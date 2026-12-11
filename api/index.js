import { createApp } from "../backend/src/app.js"

const app = createApp()

/**
 * Vercel Serverless Function entry point for all /api/* routes.
 * Preserves the original /api/<route> path whether invoked directly or via vercel.json rewrite.
 */
export default function handler(req, res) {
  if (req.url && req.url.startsWith("/api/index.js")) {
    const parsed = new URL(req.url, "http://localhost")
    const subPath = parsed.searchParams.get("__path") || ""
    parsed.searchParams.delete("__path")
    const remainingQuery = parsed.searchParams.toString()
    req.url = `/api/${subPath.replace(/^\/+/, "")}${remainingQuery ? `?${remainingQuery}` : ""}`
  }

  return app(req, res)
}

