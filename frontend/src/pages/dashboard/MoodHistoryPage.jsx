import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase"
import { AppHeader } from "@/components/app-header"
import { AppFooter } from "@/components/app-footer"
import { MoodHeatmap } from "@/components/mood-heatmap"
import { ArrowLeft } from "lucide-react"
import { Link } from "react-router-dom"
import { Skeleton } from "@/components/ui/skeleton"
import { motion } from "framer-motion"

const MOOD_EMOJIS = {
  0: "😔",
  1: "😊",
  2: "😌",
  3: "🤗",
  4: "✨",
}

export default function MoodHistoryPage() {
  const [entries, setEntries] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function loadMoodHistory() {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (user) {
        const { data } = await supabase
          .from("mood_entries")
          .select("*")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false })

        if (data) setEntries(data)
      }
      setIsLoading(false)
    }

    loadMoodHistory()
  }, [])

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <AppHeader />

      <main className="flex-1 container mx-auto px-4 sm:px-6 lg:px-8 py-10 max-w-5xl space-y-10">
        <header className="space-y-3 border-b border-border pb-8">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary transition-colors mb-3"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to dashboard
          </Link>
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">Emotional Timeline</p>
          <h1 className="font-poppins text-3xl sm:text-4xl font-bold text-foreground">Mood History</h1>
          <p className="text-muted-foreground">Reflect on your emotional patterns over the past 6 months.</p>
        </header>

        <section className="space-y-3">
          <div>
            <h2 className="font-poppins text-xl font-semibold text-foreground">6-Month Calendar</h2>
            <p className="text-xs text-muted-foreground mt-0.5">Hover over squares to inspect individual days.</p>
          </div>
          <div className="border border-border rounded-2xl bg-card p-5 shadow-xs">
            {isLoading ? (
              <Skeleton className="h-[180px] w-full" />
            ) : entries.length > 0 ? (
              <MoodHeatmap entries={entries} />
            ) : (
              <p className="text-center py-10 text-sm text-muted-foreground">
                No mood entries recorded yet. Log a check-in from your dashboard to populate this view.
              </p>
            )}
          </div>
        </section>

        <section className="space-y-4">
          <div className="flex items-baseline justify-between">
            <h2 className="font-poppins text-xl font-semibold text-foreground">Detailed Log</h2>
            <span className="text-xs font-mono text-muted-foreground tabular-nums">{entries.length} entries</span>
          </div>

          {isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          ) : entries.length > 0 ? (
            <div className="space-y-2.5">
              {entries.map((entry, idx) => (
                <motion.div
                  key={entry.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(idx * 0.03, 0.3) }}
                  className="p-4 border border-border rounded-xl bg-card flex items-center justify-between gap-4 hover:border-primary/30 transition-colors"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span className="text-2xl shrink-0">{MOOD_EMOJIS[entry.mood_value] || "✨"}</span>
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-foreground">{entry.mood_label}</p>
                      <p className="text-xs text-muted-foreground font-mono">
                        {new Date(entry.created_at).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-mono text-primary border border-primary/25 bg-primary/5 rounded-md px-2.5 py-1 tabular-nums shrink-0">
                    Score {entry.mood_value}
                  </span>
                </motion.div>
              ))}
            </div>
          ) : (
            <p className="py-8 text-sm text-muted-foreground border border-border rounded-xl text-center">
              Nothing to show yet.
            </p>
          )}
        </section>
      </main>

      <AppFooter />
    </div>
  )
}
