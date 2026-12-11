export function notFoundHandler(req, res) {
  res.status(404).json({
    error: `Route not found: ${req.method} ${req.originalUrl}`,
  })
}

export function errorHandler(err, req, res, _next) {
  console.error("[Express Error]", err)
  const status = err.status || err.statusCode || 500
  res.status(status).json({
    error: err.message || "Internal server error",
  })
}

