import express from "express"
import cors from "cors"
import morgan from "morgan"
import { env } from "./config/env.js"
import apiRoutes from "./routes/index.js"
import { errorHandler, notFoundHandler } from "./middleware/errorMiddleware.js"

export function createApp() {
  const app = express()
  const allowedOrigins = env.corsOrigin
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean)

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin) return callback(null, true)
        if (allowedOrigins.includes("*") || allowedOrigins.includes(origin)) {
          return callback(null, true)
        }
        if (env.isVercel && /^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(origin)) {
          return callback(null, true)
        }
        return callback(null, false)
      },
      credentials: true,
    })
  )
  app.use(express.json({ limit: "2mb" }))
  app.use(express.urlencoded({ extended: true }))

  if (env.nodeEnv !== "test") {
    app.use(morgan("dev"))
  }

  app.get("/", (_req, res) => {
    res.json({
      name: "SukoonAI Backend",
      status: "running",
      health: "/api/health",
    })
  })

  app.use("/api", apiRoutes)

  app.use(notFoundHandler)
  app.use(errorHandler)

  return app
}
