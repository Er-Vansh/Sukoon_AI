import { useState, useRef, useEffect } from "react"
import { motion, AnimatePresence, useDragControls } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import {
  Brain,
  Send,
  X,
  Loader2,
  RefreshCw,
  MessageSquare,
  LogIn,
  Maximize2,
  Minimize2,
  Sparkles,
  GripHorizontal,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Printer,
  CheckCircle2,
  ArrowRight,
} from "lucide-react"
import { Link } from "react-router-dom"
import { createClient } from "@/lib/supabase"
import { apiFetch } from "@/lib/api"
import { FormattedMessage } from "@/components/formatted-message"
import { preloadIndianVoices, speakIndianFemale, stopSpeaking } from "@/lib/tts"

const TRIAL_LIMIT = 3

const CRISIS_KEYWORDS = [
  "suicide",
  "kill myself",
  "end my life",
  "want to die",
  "self harm",
  "cut myself",
  "no point in living",
  "hopeless",
  "can't take it anymore",
  "overdose",
  "hurt myself",
  "better off dead",
]

const SUGGESTED_PROMPTS = [
  "I'm feeling anxious today",
  "Help me practice a quick mindfulness exercise",
  "I need tips to deal with stress",
  "How can I sleep better tonight?",
]

export function AIChatWidget() {
  const [isOpen, setIsOpen] = useState(false)
  const [isMinimized, setIsMinimized] = useState(false)
  const [isListening, setIsListening] = useState(false)
  const [isSpeechEnabled, setIsSpeechEnabled] = useState(false)
  const [showInsights, setShowInsights] = useState(false)

  const dragControls = useDragControls()
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "📌 **Welcome to SukoonAI**\nHello and welcome! I'm Dr. Emily Hartman, a clinical psychologist here to listen and support you.\n\n🔹 **Key Guidance & Concepts**\n- **A Safe Space**: You're in a safe and non-judgmental space to explore your thoughts and feelings.\n- **Active Listening**: I'll listen attentively to what you share, and respond with empathy.\n- **Your Journey**: Our conversation is about your journey, and we'll navigate it together at your pace.\n\n💡 **Practical Action / Tip**\nTake a deep breath in, and as you exhale, allow yourself to settle into this moment, feeling calm and supported.",
    },
  ])
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [userId, setUserId] = useState(null)
  const [sessionId, setSessionId] = useState(null)
  const [anonMsgCount, setAnonMsgCount] = useState(0)

  const messagesEndRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    preloadIndianVoices()
  }, [])

  const speakText = (text) => {
    if (!isSpeechEnabled) return
    speakIndianFemale(text)
  }

  const toggleSpeech = () => {
    setIsSpeechEnabled((prev) => {
      const next = !prev
      if (!next) {
        stopSpeaking()
      }
      return next
    })
  }

  const toggleListening = () => {
    if (isListening) {
      setIsListening(false)
      if (window._speechRec) {
        window._speechRec.stop()
      }
    } else {
      if (typeof window === "undefined") return
      const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition
      if (!SpeechRec) {
        alert("Speech recognition is not supported in your browser. Please try Google Chrome or Microsoft Edge.")
        return
      }
      const rec = new SpeechRec()
      rec.continuous = false
      rec.interimResults = true
      rec.lang = "en-US"
      rec.onresult = (e) => {
        const transcript = Array.from(e.results)
          .map((r) => r[0].transcript)
          .join("")
        setInput(transcript)
      }
      rec.onend = () => setIsListening(false)
      rec.onerror = () => setIsListening(false)
      window._speechRec = rec
      rec.start()
      setIsListening(true)
    }
  }

  useEffect(() => {
    if (isOpen) {
      setTimeout(scrollToBottom, 100)
    }
  }, [messages, isOpen, isMinimized])

  useEffect(() => {
    const handleOpen = () => {
      setIsOpen(true)
      setIsMinimized(false)
    }
    window.addEventListener("open-ai-chat", handleOpen)
    return () => window.removeEventListener("open-ai-chat", handleOpen)
  }, [])

  useEffect(() => {
    const loadSession = async () => {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (user) {
        setUserId(user.id)

        const { data: existingSession } = await supabase
          .from("chat_sessions")
          .select("id")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false })
          .limit(1)

        if (existingSession && existingSession.length > 0) {
          const sId = existingSession[0].id
          setSessionId(sId)

          const { data: pastMessages } = await supabase
            .from("chat_messages")
            .select("role, content")
            .eq("session_id", sId)
            .order("created_at", { ascending: true })

          if (pastMessages && pastMessages.length > 0) {
            setMessages(
              pastMessages.map((m) => ({
                role: m.role,
                content: m.content,
              }))
            )
          }
        } else {
          const { data: newSession } = await supabase
            .from("chat_sessions")
            .insert({ user_id: user.id, mood: "neutral" })
            .select()
            .single()

          if (newSession) {
            setSessionId(newSession.id)
          }
        }
      } else {
        const storedCount = localStorage.getItem("sukoon_anon_chat_count")
        if (storedCount) {
          const count = parseInt(storedCount, 10)
          setAnonMsgCount(count)
          if (count >= TRIAL_LIMIT) {
            setMessages((prev) => [
              ...prev,
              {
                role: "system",
                content:
                  "You have reached your limit of 3 free trial messages. Please log in or sign up to save your history and continue chatting.",
              },
            ])
          }
        }
      }
    }

    loadSession()
  }, [])

  const handleSend = async (customMessage) => {
    const textToSend = customMessage || input.trim()
    if (!textToSend || isLoading) return

    const isCrisis = CRISIS_KEYWORDS.some((kw) => textToSend.toLowerCase().includes(kw))
    if (isCrisis) {
      window.dispatchEvent(new CustomEvent("open-emergency-sos"))
      const userMessage = { role: "user", content: textToSend }
      const crisisMessage = {
        role: "assistant",
        content:
          "❤️ **I care deeply about your safety and well-being.**\nIt sounds like you are going through a very painful moment. You do not have to carry this alone. Please reach out to a compassionate professional immediately.\n\n📞 **National Mental Health Helpline (Kiran)**: 1800-599-0019\n📞 **Vandrevala 24/7 Helpline**: 9999666555\n📞 **iCall Helpline**: 9152987821\n\nI have automatically launched the **Emergency Support** window on your screen. Please talk to someone right now.",
      }
      setMessages((prev) => [...prev, userMessage, crisisMessage])
      if (!customMessage) setInput("")
      return
    }

    if (!userId && anonMsgCount >= TRIAL_LIMIT) return

    const userMessage = { role: "user", content: textToSend }

    setMessages((prev) => [...prev, userMessage])
    if (!customMessage) setInput("")
    setIsLoading(true)

    try {
      const supabase = createClient()

      if (userId && sessionId) {
        await supabase.from("chat_messages").insert({
          session_id: sessionId,
          role: "user",
          content: textToSend,
        })
      }

      const backendUrl = import.meta.env.VITE_AI_AGENT_URL
      let res = null

      if (backendUrl) {
        try {
          res = await fetch(`${backendUrl}/ask`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ message: textToSend }),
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
          body: JSON.stringify({ message: textToSend, history: recentHistory }),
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

      if (userId && sessionId) {
        await supabase.from("chat_messages").insert({
          session_id: sessionId,
          role: "assistant",
          content: aiMessage.content,
        })
      } else {
        const nextCount = anonMsgCount + 1
        setAnonMsgCount(nextCount)
        localStorage.setItem("sukoon_anon_chat_count", nextCount.toString())

        if (nextCount >= TRIAL_LIMIT) {
          setMessages((prev) => [
            ...prev,
            aiMessage,
            {
              role: "system",
              content:
                "You have reached your limit of 3 free trial messages. Please log in or sign up to save your history and continue chatting.",
            },
          ])
          setIsLoading(false)
          return
        }
      }

      setMessages((prev) => [...prev, aiMessage])
      speakText(aiMessage.content)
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

  const resetChat = async () => {
    if (userId) {
      const supabase = createClient()
      const { data: newSession } = await supabase
        .from("chat_sessions")
        .insert({ user_id: userId, mood: "neutral" })
        .select()
        .single()

      if (newSession) {
        setSessionId(newSession.id)
        setMessages([
          {
            role: "assistant",
            content: "Hello! I'm Dr. Emily Hartman, your AI therapy companion. How are you feeling today?",
          },
        ])
      }
    } else {
      localStorage.removeItem("sukoon_anon_chat_count")
      setAnonMsgCount(0)
      setMessages([
        {
          role: "assistant",
          content: "Hello! I'm Dr. Emily Hartman, your AI therapy companion. How are you feeling today?",
        },
      ])
    }
  }

  const toggleTrigger = () => {
    if (!isOpen) {
      setIsOpen(true)
      setIsMinimized(false)
    } else {
      setIsOpen(false)
    }
  }

  const isTrialExceeded = !userId && anonMsgCount >= TRIAL_LIMIT

  return (
    <>
      <div className="fixed bottom-6 right-6 z-50">
        <Button
          onClick={toggleTrigger}
          size="icon"
          className="h-12 w-12 rounded-full bg-primary hover:bg-primary/90 shadow-md border-2 border-background"
          title={isOpen ? "Close Chat" : "Open Dr. Emily Hartman AI Therapy"}
        >
          {isOpen ? <X className="h-5 w-5 text-white" /> : <MessageSquare className="h-5 w-5 text-white" />}
        </Button>
      </div>

      <AnimatePresence>
        {isOpen &&
          (isMinimized ? (
            <motion.div
              key="minimized-view"
              drag
              dragControls={dragControls}
              dragListener={false}
              dragMomentum={false}
              dragElastic={0.05}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.2 }}
              className="fixed bottom-22 right-6 w-96 max-w-[calc(100vw-2rem)] h-[520px] max-h-[calc(100vh-8rem)] rounded-lg shadow-lg border border-border bg-card flex flex-col z-50 overflow-hidden"
            >
              <div
                onPointerDown={(e) => dragControls.start(e)}
                className="p-3.5 border-b border-border bg-muted/30 flex items-center justify-between cursor-grab active:cursor-grabbing select-none touch-none"
                title="Click and drag header to move window"
              >
                <div className="flex items-center gap-2">
                  <GripHorizontal className="h-4 w-4 text-muted-foreground/70 mr-0.5" />
                  <div className="relative">
                    <div className="h-8 w-8 rounded-md bg-background flex items-center justify-center border border-border">
                      <Brain className="h-4 w-4 text-primary" />
                    </div>
                    <span className="absolute -bottom-0.5 -right-0.5 block h-2 w-2 rounded-full bg-emerald-500 ring-2 ring-card" />
                  </div>
                  <div>
                    <h4 className="font-medium text-xs text-foreground">Dr. Emily Hartman</h4>
                    <p className="text-[10px] text-muted-foreground">AI Therapy Companion</p>
                  </div>
                </div>

                <div className="flex items-center gap-1" onPointerDown={(e) => e.stopPropagation()}>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-muted-foreground hover:text-foreground"
                    onClick={() => setIsMinimized(false)}
                    title="Expand to Full Page View"
                  >
                    <Maximize2 className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-muted-foreground hover:text-foreground"
                    onClick={resetChat}
                    title="Reset Chat"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-muted-foreground hover:text-foreground"
                    onClick={() => setIsOpen(false)}
                    title="Close"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div className="flex-1 p-3.5 overflow-y-auto space-y-3 bg-background">
                {messages.map((message, index) => {
                  if (message.role === "system") {
                    return (
                      <div
                        key={index}
                        className="p-3 rounded-md bg-destructive/8 border border-destructive/25 text-center space-y-2"
                      >
                        <p className="text-xs text-destructive font-medium">{message.content}</p>
                        <div className="flex justify-center gap-2">
                          <Link to="/auth/login">
                            <Button size="sm" className="h-7 text-[10px] gap-1 px-3">
                              <LogIn className="h-3 w-3" /> Log In
                            </Button>
                          </Link>
                          <Link to="/auth/sign-up">
                            <Button size="sm" variant="outline" className="h-7 text-[10px] px-3">
                              Sign Up
                            </Button>
                          </Link>
                        </div>
                      </div>
                    )
                  }

                  const isUser = message.role === "user"
                  return (
                    <div key={index} className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
                      <div
                        className={`max-w-[85%] rounded-lg p-3 ${
                          isUser
                            ? "bg-primary text-primary-foreground"
                            : "bg-card border border-border text-foreground"
                        }`}
                      >
                        <FormattedMessage content={message.content} isUser={isUser} />
                      </div>
                    </div>
                  )
                })}
                {isLoading && (
                  <div className="flex justify-start">
                    <div className="bg-card border border-border rounded-lg p-3 flex items-center gap-1.5">
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
                      <span className="text-[11px] text-muted-foreground">Thinking...</span>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              <div className="p-3 border-t border-border bg-card">
                {isTrialExceeded ? (
                  <div className="text-center py-2 space-y-2">
                    <p className="text-[11px] text-muted-foreground">Sign in to save history and keep talking</p>
                    <Link to="/auth/login" className="block w-full">
                      <Button className="w-full gap-2 text-xs h-9">
                        <LogIn className="h-4 w-4" /> Sign in to continue
                      </Button>
                    </Link>
                  </div>
                ) : (
                  <div className="flex gap-1.5 items-end">
                    <Textarea
                      placeholder={!userId ? `Trial: ${anonMsgCount}/${TRIAL_LIMIT} messages...` : "Type your message..."}
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={handleKeyPress}
                      className="min-h-[40px] max-h-[100px] h-[40px] resize-none text-xs rounded-md py-2 px-3 flex-1 bg-background"
                      disabled={isLoading}
                    />
                    <Button
                      onClick={() => handleSend()}
                      disabled={isLoading || !input.trim()}
                      size="icon"
                      className="h-10 w-10 rounded-md shrink-0"
                    >
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                )}
                <p className="text-[9px] text-muted-foreground text-center mt-2">
                  AI support is not a replacement for professional therapy.
                </p>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="fullpage-view"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="fixed inset-0 z-50 bg-background flex flex-col overflow-hidden"
            >
              <header className="border-b border-border bg-background px-4 sm:px-8 py-3.5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <div className="h-9 w-9 rounded-md bg-card flex items-center justify-center border border-border">
                      <Brain className="h-5 w-5 text-primary" />
                    </div>
                    <span className="absolute -bottom-0.5 -right-0.5 block h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-background" />
                  </div>
                  <div>
                    <div className="flex items-baseline gap-2.5">
                      <h3 className="font-serif text-lg font-normal text-foreground">Dr. Emily Hartman</h3>
                      <span className="text-[11px] font-mono text-muted-foreground hidden sm:inline">
                        AI Companion
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">Confidential &amp; empathetic support</p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowInsights(true)}
                    className="gap-1.5 text-xs"
                    title="Session Insights"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-primary" />
                    <span className="hidden sm:inline">Insights</span>
                  </Button>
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
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setIsMinimized(true)}
                    className="gap-1.5 text-xs"
                    title="Minimize View"
                  >
                    <Minimize2 className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Minimize</span>
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={resetChat}
                    className="h-8 w-8 text-muted-foreground hover:text-foreground"
                    title="Reset Session"
                  >
                    <RefreshCw className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setIsOpen(false)}
                    className="h-8 w-8 text-muted-foreground hover:text-foreground"
                    title="Close Chat"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </header>

              <div className="flex-1 w-full max-w-4xl mx-auto flex flex-col p-4 sm:p-6 overflow-hidden">
                <div className="flex-1 overflow-y-auto pr-2 space-y-4">
                  {messages.map((message, index) => {
                    if (message.role === "system") {
                      return (
                        <div
                          key={index}
                          className="p-4 rounded-lg bg-destructive/8 border border-destructive/25 text-center space-y-3 max-w-md mx-auto my-4"
                        >
                          <p className="text-sm text-destructive font-medium">{message.content}</p>
                          <div className="flex justify-center gap-3">
                            <Link to="/auth/login">
                              <Button size="sm" className="gap-1.5 px-4">
                                <LogIn className="h-4 w-4" /> Sign in
                              </Button>
                            </Link>
                            <Link to="/auth/sign-up">
                              <Button size="sm" variant="outline" className="px-4">
                                Sign up
                              </Button>
                            </Link>
                          </div>
                        </div>
                      )
                    }

                    const isUser = message.role === "user"
                    return (
                      <div key={index} className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
                        <div
                          className={`max-w-[85%] sm:max-w-[78%] rounded-lg p-4 sm:p-5 ${
                            isUser
                              ? "bg-primary text-primary-foreground"
                              : "bg-card border border-border text-foreground"
                          }`}
                        >
                          <FormattedMessage content={message.content} isUser={isUser} />
                        </div>
                      </div>
                    )
                  })}

                  {messages.length <= 2 && !isLoading && !isTrialExceeded && (
                    <div className="pt-4 pb-2 space-y-2.5">
                      <p className="text-xs font-mono uppercase tracking-wider text-muted-foreground">
                        Suggested starting points
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {SUGGESTED_PROMPTS.map((prompt, idx) => (
                          <button
                            key={idx}
                            onClick={() => handleSend(prompt)}
                            className="text-xs text-left bg-card hover:border-primary/60 border border-border text-foreground px-3.5 py-2.5 rounded-md transition-colors flex items-center justify-between group"
                          >
                            <span>{prompt}</span>
                            <Send className="h-3.5 w-3.5 text-muted-foreground group-hover:text-primary transition-colors shrink-0 ml-2" />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {isLoading && (
                    <div className="flex justify-start">
                      <div className="bg-card border border-border rounded-lg px-4 py-3 flex items-center gap-2">
                        <Loader2 className="h-4 w-4 animate-spin text-primary" />
                        <span className="text-xs text-muted-foreground">Dr. Emily Hartman is typing...</span>
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>

                <div className="pt-4 border-t border-border">
                  {isTrialExceeded ? (
                    <div className="p-5 rounded-lg bg-card border border-border text-center space-y-3 max-w-lg mx-auto">
                      <p className="text-sm text-muted-foreground">
                        Sign in to save history and continue your conversation with Dr. Emily Hartman.
                      </p>
                      <div className="flex justify-center gap-3">
                        <Link to="/auth/login">
                          <Button className="gap-2 px-5">
                            <LogIn className="h-4 w-4" /> Sign in
                          </Button>
                        </Link>
                        <Link to="/auth/sign-up">
                          <Button variant="outline" className="px-5">
                            Create account
                          </Button>
                        </Link>
                      </div>
                    </div>
                  ) : (
                    <div className="flex gap-2 items-end">
                      <Textarea
                        placeholder={
                          !userId
                            ? `Trial: ${anonMsgCount}/${TRIAL_LIMIT} messages... Ask anything on your mind...`
                            : isListening
                              ? "Listening to your voice..."
                              : "Write or dictate your message..."
                        }
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={handleKeyPress}
                        className="min-h-[54px] max-h-[140px] h-[54px] resize-none text-sm rounded-md py-3 px-3.5 flex-1 bg-card border-border"
                        disabled={isLoading}
                      />
                      <Button
                        type="button"
                        onClick={toggleListening}
                        variant={isListening ? "destructive" : "outline"}
                        size="icon"
                        className="h-[54px] w-[54px] rounded-md shrink-0"
                        title={isListening ? "Stop Listening" : "Voice Dictation"}
                      >
                        {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4 text-primary" />}
                      </Button>
                      <Button
                        onClick={() => handleSend()}
                        disabled={isLoading || !input.trim()}
                        size="icon"
                        className="h-[54px] w-[54px] rounded-md shrink-0"
                      >
                        <Send className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                  <p className="text-[11px] text-muted-foreground text-center mt-2">
                    SukoonAI provides compassionate support for mental wellness. It is not a replacement for clinical
                    emergency services.
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
      </AnimatePresence>

      <Dialog open={showInsights} onOpenChange={setShowInsights}>
        <DialogContent className="sm:max-w-[500px] max-h-[85vh] overflow-y-auto bg-card border-border rounded-lg">
          <DialogHeader className="border-b border-border pb-3">
            <DialogTitle className="font-serif text-xl font-normal">Session insights &amp; takeaways</DialogTitle>
            <DialogDescription className="text-xs">
              Emotional summary and recommended actions from your session with Dr. Emily Hartman.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-5 py-2">
            <div className="border-l-2 border-primary pl-4 py-0.5 space-y-1.5">
              <h4 className="text-xs font-mono uppercase tracking-wider text-primary">Emotional shift</h4>
              <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                <span>Anxious &amp; Overwhelmed</span>
                <ArrowRight className="h-4 w-4 text-primary shrink-0" />
                <span className="text-emerald-600 dark:text-emerald-400">Calm &amp; Supported</span>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-mono uppercase tracking-wider text-muted-foreground">Takeaways</h4>
              <ul className="divide-y divide-border border-y border-border text-xs">
                <li className="py-3 flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                  <span>Practice 5 minutes of 4-7-8 box breathing before sleeping tonight.</span>
                </li>
                <li className="py-3 flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                  <span>Acknowledge stressful thoughts without self-judgment.</span>
                </li>
                <li className="py-3 flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                  <span>Write down 3 things you are grateful for in your journal today.</span>
                </li>
              </ul>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-border">
              <Button variant="outline" size="sm" onClick={() => window.print()} className="gap-1.5 text-xs">
                <Printer className="h-3.5 w-3.5" /> Print / Export PDF
              </Button>
              <Button size="sm" onClick={() => setShowInsights(false)} className="text-xs">
                Close
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}

