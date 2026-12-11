import { generateTherapyResponse } from "../services/aiService.js"

export async function handleChat(req, res) {
  try {
    const { message, history } = req.body || {}
    if (!message || typeof message !== "string" || !message.trim()) {
      return res.status(400).json({ error: "Message is required" })
    }

    const result = await generateTherapyResponse(message.trim(), history)
    return res.json(result)
  } catch (error) {
    console.error("API Chat Error:", error)
    return res.status(500).json({
      response:
        "I'm here to support you, but I encountered a brief technical delay. Please try sending your message again.",
      tool_called: "None",
    })
  }
}
