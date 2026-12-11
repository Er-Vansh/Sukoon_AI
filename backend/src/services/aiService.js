import { env } from "../config/env.js"

const SYSTEM_PROMPT = `You are Dr. Emily Hartman, a warm, empathetic clinical psychologist and AI therapy companion for SukoonAI.

Respond thoughtfully using gentle emotional attunement, normalization, and practical supportive guidance tailored to what the person just shared.

Formatting guidelines:
1. For emotional check-ins or supportive therapy conversations, format clearly in English:
📌 **[Short Compassionate Topic Title]**
[1-2 warm, validating sentences directly reflecting the user's feeling.]

🔹 **Key Guidance & Reflections**
- **[Gentle Insight 1]**: [1 concise, empathetic sentence]
- **[Gentle Insight 2]**: [1 concise, empathetic sentence]
- **[Practical Step]**: [1 concise grounding or reframing idea]

💡 **Practical Action / Tip**
[1-2 clear sentences offering a calming exercise or mindful step right now.]

[End with a gentle, open-ended follow-up question.]

2. When the user specifically asks for structured lists, schedules, comparisons, or local resources (such as help centers or helplines), present the items inside a clean, valid Markdown table (with header row, \`|---|---|\` separator row, and 4 to 6 concise, verified rows) so it is easy to scan, followed by a brief 💡 **Practical Action / Tip**. Keep each row concise so the table completes cleanly without cutting off, and never fabricate phone numbers or addresses if unsure (prefer verified national helplines like Kiran 1800-599-0019, Tele-MANAS 14416, iCall 9152987821, Vandrevala 9999666555, Emergency 112).

3. If asked to reflect on a journal entry, respond in 2 warm, supportive paragraphs highlighting their mindset and offering one brief grounding tip.`

const PREFERRED_GROQ_MODELS = [
  "openai/gpt-oss-20b",
  "openai/gpt-oss-120b",
  "qwen/qwen3.8-27b",
  "allam-2-7b",
]

const NON_CHAT_MODEL_RE = /(whisper|orpheus|guard|tts|stt|embed|moderation|vision)/i

const FALLBACK_RESPONSE =
  "📌 **Here With You**\nI hear you, and what you're carrying right now matters deeply. Sometimes even putting feelings into words takes real courage.\n\n🔹 **Key Guidance & Reflections**\n- **Breathe First**: Let your shoulders soften slightly and take one unhurried breath.\n- **One Step at a Time**: You do not need to solve everything in this single moment.\n\n💡 **Practical Action / Tip**\nTake a slow inhale for 4 seconds, hold gently for 4 seconds, and exhale for 6 seconds.\n\nWhat feels heaviest on your mind right now?"

function normalizeHistory(history) {
  if (!Array.isArray(history)) return []
  return history
    .filter(
      (item) =>
        item &&
        (item.role === "user" || item.role === "assistant") &&
        typeof item.content === "string" &&
        item.content.trim().length > 0
    )
    .slice(-8)
    .map((item) => ({
      role: item.role,
      content: item.content.trim().slice(0, 1500),
    }))
}

function cleanModelOutput(rawText) {
  if (!rawText) return ""
  return rawText.replace(/<think>[\s\S]*?<\/think>/gi, "").trim()
}

async function discoverActiveGroqChatModels(apiKey) {
  try {
    const res = await fetch("https://api.groq.com/openai/v1/models", {
      headers: { Authorization: `Bearer ${apiKey}` },
      signal: AbortSignal.timeout(8000),
    })
    if (!res.ok) return []
    const json = await res.json()
    if (!Array.isArray(json.data)) return []
    return json.data
      .map((m) => m.id)
      .filter((id) => typeof id === "string" && !NON_CHAT_MODEL_RE.test(id))
  } catch (_err) {
    return []
  }
}

async function callGroqModel(apiKey, model, conversationMessages) {
  const groqRes = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: conversationMessages,
      temperature: 0.6,
      max_tokens: 2048,
    }),
    signal: AbortSignal.timeout(20000),
  })

  if (!groqRes.ok) {
    const errBody = await groqRes.text().catch(() => "")
    console.warn(`[aiService] Groq model ${model} returned ${groqRes.status}: ${errBody.slice(0, 200)}`)
    return null
  }

  const groqData = await groqRes.json()
  const content = cleanModelOutput(groqData.choices?.[0]?.message?.content)
  return content || null
}

/**
 * Generates an empathetic therapeutic response using:
 * 1. Optional external Python AI agent (when configured and reachable)
 * 2. Groq Chat Completions API across verified live models + automatic discovery fallback
 * 3. Compassionate structured fallback response
 */
export async function generateTherapyResponse(message, history = []) {
  const customAgentUrl = env.aiAgentUrl

  if (customAgentUrl && customAgentUrl !== "http://localhost:8000") {
    try {
      const agentRes = await fetch(`${customAgentUrl.replace(/\/$/, "")}/ask`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
        signal: AbortSignal.timeout(4000),
      })
      if (agentRes.ok) {
        return await agentRes.json()
      }
    } catch (err) {
      console.warn("External AI Agent endpoint unreachable, falling back to Groq API:", err.message)
    }
  }

  if (env.groqApiKey) {
    const conversationMessages = [
      { role: "system", content: SYSTEM_PROMPT },
      ...normalizeHistory(history),
      { role: "user", content: message },
    ]

    for (const model of PREFERRED_GROQ_MODELS) {
      try {
        const content = await callGroqModel(env.groqApiKey, model, conversationMessages)
        if (content) {
          return {
            response: content,
            model,
            tool_called: "ask_mental_health_specialist",
          }
        }
      } catch (err) {
        console.error(`[aiService] Groq call failed for ${model}:`, err.message)
      }
    }

    const discoveredModels = await discoverActiveGroqChatModels(env.groqApiKey)
    for (const model of discoveredModels) {
      if (PREFERRED_GROQ_MODELS.includes(model)) continue
      try {
        const content = await callGroqModel(env.groqApiKey, model, conversationMessages)
        if (content) {
          return {
            response: content,
            model,
            tool_called: "ask_mental_health_specialist",
          }
        }
      } catch (err) {
        console.error(`[aiService] Discovered Groq call failed for ${model}:`, err.message)
      }
    }
  } else {
    console.warn("[aiService] GROQ_API_KEY is missing in backend/.env")
  }

  return {
    response: FALLBACK_RESPONSE,
    model: "fallback",
    tool_called: "None",
  }
}
