import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Sparkles, Save, Printer, Loader2, BookOpen, Calendar } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { AppHeader } from "@/components/app-header"
import { AppFooter } from "@/components/app-footer"
import { FormattedMessage } from "@/components/formatted-message"
import { SpotlightCard } from "@/components/reactbits/SpotlightCard"
import { apiFetch } from "@/lib/api"

const MOODS = [
  { value: 1, label: "Overwhelmed", emoji: "😫", tint: "rgba(239, 68, 68, 0.12)" },
  { value: 2, label: "Down", emoji: "😔", tint: "rgba(249, 115, 22, 0.12)" },
  { value: 3, label: "Neutral", emoji: "😐", tint: "rgba(245, 158, 11, 0.12)" },
  { value: 4, label: "Peaceful", emoji: "😊", tint: "rgba(16, 185, 129, 0.13)" },
  { value: 5, label: "Grateful", emoji: "🌟", tint: "rgba(99, 102, 241, 0.14)" },
]

const PROMPT_IDEAS = [
  "What is something small that brought you peace today?",
  "What are 3 things you are deeply thankful for right now?",
  "How did you practice kindness or self-compassion today?",
  "What is a challenge you faced, and how did you handle it?",
]

export function JournalPage() {
  const [mood, setMood] = useState(4)
  const [entryText, setEntryText] = useState("")
  const [aiReflection, setAiReflection] = useState(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [savedEntries, setSavedEntries] = useState([])

  useEffect(() => {
    const stored = localStorage.getItem("sukoon_journal_entries")
    if (stored) {
      try {
        setSavedEntries(JSON.parse(stored))
      } catch (_e) {}
    }
  }, [])

  const saveToStorage = (entries) => {
    setSavedEntries(entries)
    localStorage.setItem("sukoon_journal_entries", JSON.stringify(entries))
  }

  const handleGetAIReflection = async () => {
    if (!entryText.trim() || isGenerating) return
    setIsGenerating(true)

    try {
      const prompt = `Below is a user's daily gratitude and mindfulness journal entry (Mood rating: ${mood}/5):\n\n"${entryText.trim()}"\n\nAs Dr. Emily Hartman, a compassionate clinical psychologist, provide a warm, 2-3 paragraph supportive reflection highlighting their positive mindset, gentle coping encouragement, and a brief grounding tip.`

      const res = await apiFetch("/api/chat", {
        method: "POST",
        body: JSON.stringify({ message: prompt }),
      })

      if (res.ok) {
        const data = await res.json()
        setAiReflection(data.response || "Thank you for reflecting today. Keep taking tender care of yourself.")
      } else {
        setAiReflection("Thank you for sharing your thoughts today. Taking time to journal is a wonderful act of self-care.")
      }
    } catch (_e) {
      setAiReflection("Thank you for sharing your thoughts today. Taking time to journal is a wonderful act of self-care.")
    } finally {
      setIsGenerating(false)
    }
  }

  const handleSaveEntry = () => {
    if (!entryText.trim()) return

    const newEntry = {
      id: Date.now().toString(),
      date: new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
      mood,
      text: entryText.trim(),
      aiReflection: aiReflection || undefined,
    }

    const updated = [newEntry, ...savedEntries]
    saveToStorage(updated)
    setEntryText("")
    setAiReflection(null)
  }

  const activeMood = MOODS.find((m) => m.value === mood) || MOODS[3]

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <AppHeader />

      <main className="flex-1 container mx-auto px-4 sm:px-6 lg:px-8 py-10 max-w-4xl space-y-10">
        <header className="space-y-2 border-b border-border pb-6">
          <p className="text-xs font-semibold uppercase tracking-widest text-primary flex items-center gap-1.5">
            <BookOpen className="h-3.5 w-3.5" /> Daily Mindfulness Journal
          </p>
          <h1 className="font-poppins text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
            Express Your Thoughts &amp; Gratitude
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground max-w-2xl leading-relaxed">
            Put words to how your day feels and optionally receive gentle, therapeutic reflections from Dr. Emily Hartman.
          </p>
        </header>

        <SpotlightCard spotlightColor={activeMood.tint} className="p-6 sm:p-8 border-primary/20">
          <div className="space-y-6">
            <div className="space-y-2.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block">
                How are you feeling right now?
              </label>
              <div className="grid grid-cols-5 gap-2 sm:gap-3">
                {MOODS.map((m) => {
                  const isSelected = mood === m.value
                  return (
                    <motion.button
                      key={m.value}
                      type="button"
                      onClick={() => setMood(m.value)}
                      whileHover={{ scale: 1.06, y: -2 }}
                      whileTap={{ scale: 0.94 }}
                      className={`relative p-3 rounded-xl border text-center flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors ${
                        isSelected
                          ? "border-primary bg-primary/12 text-foreground font-semibold shadow-xs"
                          : "border-border bg-background/60 hover:bg-secondary/50 text-muted-foreground"
                      }`}
                    >
                      <span className="text-2xl sm:text-3xl leading-none">{m.emoji}</span>
                      <span className="text-[11px] hidden sm:inline">{m.label}</span>
                    </motion.button>
                  )
                })}
              </div>
            </div>

            <div className="space-y-2.5">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block">
                Prompt inspiration (click to add)
              </span>
              <div className="flex flex-wrap gap-2">
                {PROMPT_IDEAS.map((prompt, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setEntryText((prev) => (prev ? `${prev}\n\n${prompt} ` : `${prompt} `))}
                    className="text-xs text-left bg-secondary/50 hover:bg-primary/10 hover:text-primary border border-border text-foreground px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                  >
                    + {prompt}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <Textarea
                placeholder="Write your entry here... Reflect on what you experienced, felt, or appreciate today..."
                value={entryText}
                onChange={(e) => setEntryText(e.target.value)}
                className="min-h-[180px] text-sm p-4 rounded-xl bg-background border-border resize-y leading-relaxed"
              />
            </div>

            <AnimatePresence>
              {aiReflection && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  className="p-5 rounded-xl bg-primary/8 border border-primary/20 space-y-2"
                >
                  <div className="flex items-center gap-1.5 text-primary font-semibold text-xs uppercase tracking-wider">
                    <Sparkles className="h-4 w-4" /> Dr. Emily Hartman&apos;s Reflection
                  </div>
                  <div className="text-sm leading-relaxed text-foreground">
                    <FormattedMessage content={aiReflection} isUser={false} />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-border">
              <Button
                type="button"
                variant="outline"
                onClick={handleGetAIReflection}
                disabled={!entryText.trim() || isGenerating}
                className="gap-2 text-xs rounded-xl border-primary/35 text-primary hover:bg-primary/10"
              >
                {isGenerating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4 text-primary" />}
                {isGenerating ? "Dr. Emily is reflecting..." : "Get Dr. Emily's Reflection"}
              </Button>

              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => window.print()}
                  className="gap-1.5 text-xs rounded-xl"
                  title="Print Journal Entry"
                >
                  <Printer className="h-4 w-4" /> Export PDF
                </Button>

                <Button
                  type="button"
                  onClick={handleSaveEntry}
                  disabled={!entryText.trim()}
                  className="gap-2 text-xs rounded-xl shadow-sm"
                >
                  <Save className="h-4 w-4" /> Save Entry
                </Button>
              </div>
            </div>
          </div>
        </SpotlightCard>

        {savedEntries.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-poppins text-xl font-semibold text-foreground flex items-center gap-2">
                <Calendar className="h-5 w-5 text-primary" /> Journal History
              </h2>
              <span className="text-xs font-mono text-muted-foreground">{savedEntries.length} saved</span>
            </div>

            <div className="space-y-3">
              {savedEntries.map((entry) => {
                const moodObj = MOODS.find((m) => m.value === entry.mood) || MOODS[2]
                return (
                  <motion.article
                    key={entry.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-5 rounded-xl border border-border bg-card space-y-3 shadow-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="inline-flex items-center gap-2 text-xs font-semibold text-foreground">
                        <span className="text-xl">{moodObj.emoji}</span>
                        <span>{moodObj.label}</span>
                      </div>
                      <time className="text-xs text-muted-foreground font-mono">{entry.date}</time>
                    </div>

                    <p className="text-sm text-foreground whitespace-pre-wrap leading-relaxed">{entry.text}</p>

                    {entry.aiReflection && (
                      <div className="p-3.5 rounded-lg bg-primary/5 border border-primary/15 text-xs text-muted-foreground space-y-1">
                        <span className="font-semibold text-primary flex items-center gap-1">
                          <Sparkles className="h-3.5 w-3.5" /> Dr. Emily&apos;s Note
                        </span>
                        <p className="leading-relaxed text-foreground/85">{entry.aiReflection}</p>
                      </div>
                    )}
                  </motion.article>
                )
              })}
            </div>
          </section>
        )}
      </main>

      <AppFooter />
    </div>
  )
}
