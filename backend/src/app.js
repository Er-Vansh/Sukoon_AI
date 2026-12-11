import express from "express"
import cors from "cors"
import morgan from "morgan"
import { env } from "./config/env.js"
import apiRoutes from "./routes/index.js"
import { errorHandler, notFoundHandler } from "./middleware/errorMiddleware.js"

export function createApp() {
  const app = express()

  app.use(
    cors({
      origin: env.corsOrigin.split(",").map((origin) => origin.trim()),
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

