export function getHealth(_req, res) {
  res.json({
    status: "ok",
    service: "SukoonAI Express Backend",
    timestamp: new Date().toISOString(),
  })
}

