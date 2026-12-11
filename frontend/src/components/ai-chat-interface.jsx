import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Brain, Send, ArrowLeft, Loader2, Volume2, VolumeX } from "lucide-react"
import { Link } from "react-router-dom"
import { createClient } from "@/lib/supabase"
import { apiFetch } from "@/lib/api"
import { FormattedMessage } from "@/components/formatted-message"
import { preloadIndianVoices, speakIndianFemale, stopSpeaking } from "@/lib/tts"

export function AIChatInterface({ userId }) {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "📌 **Welcome to SukoonAI**\nHello and welcome! I'm Dr. Emily Hartman, a clinical psychologist here to listen and support you.\n\n🔹 **Key Guidance & Concepts**\n- **A Safe Space**: You're in a safe and non-judgmental space to explore your thoughts and feelings.\n- **Active Listening**: I'll listen attentively to what you share, and respond with empathy.\n- **Your Journey**: Our conversation is about your journey, and we'll navigate it together at your pace.\n\n💡 **Practical Action / Tip**\nTake a deep breath in, and as you exhale, allow yourself to settle into this moment, feeling calm and supported.",
    },
  ])
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [sessionId, setSessionId] = useState(null)
  const [isSpeechEnabled, setIsSpeechEnabled] = useState(false)
  const messagesEndRef = useRef(null)

  useEffect(() => {
    preloadIndianVoices()
  }, [])

  const toggleSpeech = () => {
    setIsSpeechEnabled((prev) => {
      const next = !prev
      if (!next) stopSpeaking()
      return next
    })
  }

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  useEffect(() => {
    const createSession = async () => {
      const supabase = createClient()
      const { data, error } = await supabase
        .from("chat_sessions")
        .insert({
          user_id: userId,
          mood: "neutral",
        })
        .select()
        .single()

      if (!error && data) {
        setSessionId(data.id)
      }
    }

    if (userId) {
      createSession()
    }
  }, [userId])

  const handleSend = async () => {
    if (!input.trim() || isLoading || !sessionId) return

    const userMessage = { role: "user", content: input.trim() }
    setMessages((prev) => [...prev, userMessage])
    setInput("")
    setIsLoading(true)

    try {
      const supabase = createClient()

      await supabase.from("chat_messages").insert({
        session_id: sessionId,
        role: "user",
        content: userMessage.content,
      })

      const backendUrl = import.meta.env.VITE_AI_AGENT_URL
      let res = null

      if (backendUrl) {
        try {
          res = await fetch(`${backendUrl}/ask`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ message: userMessage.content }),
          })
        } catch (e) {
          console.warn("Primary endpoint failed, falling back to /api/chat", e)
        }
      }

      if (!res || !res.ok) {
        const recentHistory = messages
          .filter((m) => m.role === "user" || m.role === "assistant")
          .slice(-8)
          .map((m) => ({ role: m.role, content: m.content }))

        res = await apiFetch("/api/chat", {
          method: "POST",
          body: JSON.stringify({ message: userMessage.content, history: recentHistory }),
        })
      }

      if (!res.ok) {
        throw new Error(`AI agent backend returned an error: ${res.statusText}`)
      }

      const data = await res.json()
      const aiResponseContent = data.response

      const aiMessage = {
        role: "assistant",
        content: aiResponseContent || "I'm here to support you, but I couldn't generate a response just now.",
      }

      await supabase.from("chat_messages").insert({
        session_id: sessionId,
        role: "assistant",
        content: aiMessage.content,
      })

      setMessages((prev) => [...prev, aiMessage])
      if (isSpeechEnabled) {
        speakIndianFemale(aiMessage.content)
      }
    } catch (error) {
      console.error("Error sending message to AI agent:", error)
      const errorMessage = {
        role: "assistant",
        content: "I'm experiencing a temporary connection issue. Please try sending your message again.",
      }
      setMessages((prev) => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="border-b border-border bg-background/95 backdrop-blur-sm sticky top-0 z-40">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-3.5 max-w-4xl">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Button asChild variant="ghost" size="icon" aria-label="Back to dashboard">
                <Link to="/dashboard">
                  <ArrowLeft className="h-4 w-4" />
                </Link>
              </Button>
              <div className="flex items-center gap-2.5">
                <Brain className="h-5 w-5 text-primary" />
                <div>
                  <h1 className="font-serif text-lg font-normal text-foreground leading-none">
                    Dr. Emily Hartman
                  </h1>
                  <p className="text-xs text-muted-foreground mt-0.5">Private reflection &amp; therapy companion</p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <Button
                variant="ghost"
                size="icon"
                onClick={toggleSpeech}
                className={`h-8 w-8 ${
                  isSpeechEnabled ? "text-primary bg-primary/10" : "text-muted-foreground hover:text-foreground"
                }`}
                title={isSpeechEnabled ? "Indian Female Voice Active" : "Enable Indian Female Voice Output"}
              >
                {isSpeechEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
              </Button>
              <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Active
              </span>
            </div>
          </div>
        </div>
      </header>

      <div className="flex-1 container mx-auto px-4 sm:px-6 lg:px-8 py-8 max-w-4xl overflow-y-auto">
        <div className="space-y-4">
          {messages.map((message, index) => (
            <div
              key={index}
              className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[82%] rounded-lg p-4 ${
                  message.role === "user"
                    ? "bg-primary text-primary-foreground"
                    : "bg-card border border-border text-foreground"
                }`}
              >
                <FormattedMessage content={message.content} isUser={message.role === "user"} />
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start">
              <div className="rounded-lg border border-border bg-card px-4 py-3 flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin text-primary" />
                <span className="text-xs text-muted-foreground">Dr. Emily is thinking...</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      <div className="border-t border-border bg-background sticky bottom-0">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4 max-w-4xl">
          <div className="flex gap-2 items-end">
            <Textarea
              placeholder="Write your message... (Enter to send, Shift+Enter for new line)"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyPress}
              className="min-h-[56px] max-h-[140px] resize-none bg-card border-border"
              disabled={isLoading}
            />
            <Button onClick={handleSend} disabled={isLoading || !input.trim()} size="icon" className="h-[56px] w-[56px] shrink-0">
              <Send className="h-4 w-4" />
            </Button>
          </div>
          <p className="text-[11px] text-muted-foreground mt-2 text-center">
            Emotional support companion — not a replacement for licensed medical diagnosis or emergency care.
          </p>
        </div>
      </div>
    </div>
  )
}
