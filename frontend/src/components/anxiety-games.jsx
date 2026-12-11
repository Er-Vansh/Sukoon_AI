import { lazy, Suspense, useEffect, useState } from "react"
import { motion } from "framer-motion"
import { Flower2, Wind, TreePine, Waves, Brain, Dumbbell, NotebookPen, Sparkles, Clock } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { SpotlightCard } from "@/components/reactbits/SpotlightCard"
import { createClient } from "@/lib/supabase"

const BreathingGame = lazy(() => import("./breathing-game").then((mod) => ({ default: mod.BreathingGame })))
const ZenGarden = lazy(() => import("./zen-garden").then((mod) => ({ default: mod.ZenGarden })))
const ForestGame = lazy(() => import("./forest-game").then((mod) => ({ default: mod.ForestGame })))
const OceanWaves = lazy(() => import("./ocean-waves").then((mod) => ({ default: mod.OceanWaves })))
const MemoryMap = lazy(() => import("./memory-map").then((mod) => ({ default: mod.MemoryMap })))

const GuidedRoutine = ({ title, description, steps, tip, image }) => {
  const [completedSteps, setCompletedSteps] = useState([])
  const progressPercent = Math.round((completedSteps.length / steps.length) * 100)

  const toggleStep = (index) => {
    setCompletedSteps((prev) => (prev.includes(index) ? prev.filter((item) => item !== index) : [...prev, index]))
  }

  return (
    <div className="space-y-4">
      <div className="relative h-36 w-full rounded-md overflow-hidden border border-border">
        <img src={image || "/placeholder.svg"} alt={title} className="w-full h-full object-cover" />
      </div>
      <p className="text-sm text-muted-foreground">{description}</p>
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>Progress</span>
          <span className="font-mono">{progressPercent}%</span>
        </div>
        <div className="h-1.5 rounded-sm bg-secondary overflow-hidden">
          <div className="h-full bg-primary transition-all" style={{ width: `${progressPercent}%` }} />
        </div>
      </div>
      <div className="rounded-md border border-border bg-secondary/30 p-4 space-y-2.5">
        <h4 className="font-medium text-sm">{title} Steps</h4>
        <div className="space-y-1.5">
          {steps.map((step, index) => {
            const isDone = completedSteps.includes(index)
            return (
              <button
                key={step}
                type="button"
                onClick={() => toggleStep(index)}
                className={`w-full text-left text-sm rounded-md border px-3 py-2 transition-colors ${
                  isDone ? "bg-primary/10 border-primary/30 line-through text-muted-foreground" : "bg-background border-border"
                }`}
              >
                {index + 1}. {step}
              </button>
            )
          })}
        </div>
      </div>
      <p className="text-xs text-muted-foreground">
        <span className="font-medium text-foreground">Tip:</span> {tip}
      </p>
    </div>
  )
}

function GratitudeJournal({ userId }) {
  const [entry, setEntry] = useState("")
  const [isSaving, setIsSaving] = useState(false)
  const [savedEntries, setSavedEntries] = useState([])
  const [error, setError] = useState(null)
  const supabase = createClient()

  const loadEntries = async () => {
    const { data, error: loadError } = await supabase
      .from("gratitude_entries")
      .select("id, content, created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(5)

    if (!loadError && data) {
      setSavedEntries(data)
    }
  }

  useEffect(() => {
    loadEntries()
  }, [])

  const handleSave = async () => {
    if (!entry.trim()) return
    setError(null)
    setIsSaving(true)

    const { error: insertError } = await supabase.from("gratitude_entries").insert({
      user_id: userId,
      content: entry.trim(),
    })

    if (insertError) {
      setError(insertError.message)
      setIsSaving(false)
      return
    }

    setEntry("")
    setIsSaving(false)
    loadEntries()
  }

  return (
    <div className="space-y-4">
      <div className="relative h-36 w-full rounded-md overflow-hidden border border-border">
        <img
          src="https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=1200&q=80"
          alt="Gratitude journal"
          className="w-full h-full object-cover"
        />
      </div>
      <p className="text-sm text-muted-foreground">
        Write a few things you are grateful for today. Your notes are saved and visible on your dashboard.
      </p>
      <div className="space-y-2">
        <Textarea
          value={entry}
          onChange={(e) => setEntry(e.target.value)}
          rows={5}
          placeholder="Today I am grateful for..."
        />
        {error && <p className="text-sm text-destructive">{error}</p>}
        <Button onClick={handleSave} disabled={isSaving || !entry.trim()} className="w-full">
          {isSaving ? "Saving..." : "Save Gratitude Entry"}
        </Button>
      </div>

      <div className="space-y-2">
        <h4 className="text-sm font-medium">Recent Entries</h4>
        {savedEntries.length === 0 ? (
          <p className="text-sm text-muted-foreground">No entries yet. Start by writing your first one.</p>
        ) : (
          <div className="divide-y divide-border border border-border rounded-md max-h-40 overflow-y-auto">
            {savedEntries.map((saved) => (
              <div key={saved.id} className="p-3">
                <p className="text-sm">{saved.content}</p>
                <p className="text-xs text-muted-foreground mt-1">{new Date(saved.created_at).toLocaleString()}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

const games = [
  {
    id: "breathing",
    title: "Breathing Patterns",
    description: "Follow calming breathing exercises with visual guidance",
    icon: Wind,
    duration: "5 mins",
    image: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: "garden",
    title: "Zen Garden",
    description: "Create and maintain your digital peaceful space",
    icon: Flower2,
    duration: "10 mins",
    image: "https://images.unsplash.com/photo-1463320898484-cdee8141c787?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: "forest",
    title: "Mindful Forest",
    description: "Take a peaceful walk through a virtual forest",
    icon: TreePine,
    duration: "15 mins",
    image: "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: "waves",
    title: "Ocean Waves",
    description: "Match your breath with gentle ocean waves",
    icon: Waves,
    duration: "8 mins",
    image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: "memory-map",
    title: "Memory Map",
    description: "Improve focus and memory by matching pairs of icons",
    icon: Brain,
    duration: "5 mins",
    image: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: "yoga-flow",
    title: "Gentle Yoga Flow",
    description: "Simple anxiety-relief yoga poses you can do at home",
    icon: Sparkles,
    duration: "10 mins",
    image: "https://images.unsplash.com/photo-1545389336-cf090694435e?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: "desk-stretch",
    title: "Desk Stretch Break",
    description: "Release neck, shoulder, and back tension in a few minutes",
    icon: Dumbbell,
    duration: "7 mins",
    image: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: "grounding-54321",
    title: "5-4-3-2-1 Grounding",
    description: "Reset racing thoughts with sensory grounding",
    icon: Brain,
    duration: "5 mins",
    image: "https://images.unsplash.com/photo-1493836512294-502baa1986e2?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: "gratitude-journal",
    title: "Gratitude Journal",
    description: "Shift focus toward supportive and positive moments",
    icon: NotebookPen,
    duration: "6 mins",
    image: "https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: "body-scan",
    title: "Body Scan Relaxation",
    description: "Calm your nervous system by scanning from head to toe",
    icon: Wind,
    duration: "8 mins",
    image: "https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=1200&q=80",
  },
]

export const AnxietyGames = ({ userId, onGamePlayed }) => {
  const [selectedGame, setSelectedGame] = useState(null)
  const [showGame, setShowGame] = useState(false)

  const handleGameStart = async (gameId) => {
    setSelectedGame(gameId)
    setShowGame(true)

    if (onGamePlayed) {
      try {
        await onGamePlayed(gameId, games.find((g) => g.id === gameId)?.description || "")
      } catch (error) {
        console.error("Error logging game activity:", error)
      }
    }
  }

  const renderGame = () => {
    switch (selectedGame) {
      case "breathing":
        return <BreathingGame />
      case "garden":
        return <ZenGarden />
      case "forest":
        return <ForestGame />
      case "waves":
        return <OceanWaves />
      case "memory-map":
        return <MemoryMap />
      case "yoga-flow":
        return (
          <GuidedRoutine
            title="Gentle Yoga Flow"
            description="Move slowly and stay within your comfort range. Focus on smooth breathing."
            steps={[
              "Mountain pose (1 min): stand tall, shoulders soft, steady breaths.",
              "Forward fold (1 min): relax neck and let your upper body hang.",
              "Cat-cow (2 mins): on hands/knees, alternate spine rounding and arching.",
              "Child's pose (2 mins): rest hips back and breathe into your lower back.",
              "Seated twist (2 mins): gentle twist each side to release tension.",
              "Legs-up-the-wall or resting pose (2 mins): finish with calm breaths.",
            ]}
            tip="If any pose feels uncomfortable, skip it and continue with breathing."
            image={games.find((g) => g.id === "yoga-flow")?.image || "/placeholder.svg"}
          />
        )
      case "desk-stretch":
        return (
          <GuidedRoutine
            title="Desk Stretch Break"
            description="Great for study/work sessions when anxiety builds as body tension."
            steps={[
              "Neck stretch: tilt ear to shoulder, hold 20s each side.",
              "Shoulder rolls: 10 forward + 10 backward.",
              "Chest opener: clasp hands behind back, gently lift for 30s.",
              "Seated spinal twist: hold 20s each side.",
              "Wrist and forearm stretch: hold 20s each side.",
              "Stand and shake out your body with 5 slow breaths.",
            ]}
            tip="Pair this with a glass of water to reset both body and mind."
            image={games.find((g) => g.id === "desk-stretch")?.image || "/placeholder.svg"}
          />
        )
      case "grounding-54321":
        return (
          <GuidedRoutine
            title="5-4-3-2-1 Grounding"
            description="Use your senses to return to the present moment."
            steps={[
              "Name 5 things you can see.",
              "Name 4 things you can feel (touch/texture).",
              "Name 3 things you can hear.",
              "Name 2 things you can smell.",
              "Name 1 thing you can taste or are grateful for.",
              "Take 3 slow breaths and notice your body again.",
            ]}
            tip="Say each item out loud for a stronger grounding effect."
            image={games.find((g) => g.id === "grounding-54321")?.image || "/placeholder.svg"}
          />
        )
      case "gratitude-journal":
        return <GratitudeJournal userId={userId} />
      case "body-scan":
        return (
          <GuidedRoutine
            title="Body Scan Relaxation"
            description="Release stored stress by gently observing each part of your body."
            steps={[
              "Close eyes and take 5 slow breaths.",
              "Notice forehead, jaw, and shoulders. Soften each area.",
              "Scan chest and belly. Let your breathing slow naturally.",
              "Scan arms and hands. Unclench fingers.",
              "Scan hips, legs, and feet. Feel heaviness and support below you.",
              "Finish with one deep inhale and a long exhale.",
            ]}
            tip="If your mind wanders, that's okay; gently bring attention back to the body."
            image={games.find((g) => g.id === "body-scan")?.image || "/placeholder.svg"}
          />
        )
      default:
        return null
    }
  }

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {games.map((game, idx) => {
          const Icon = game.icon
          const isSelected = selectedGame === game.id
          return (
            <motion.div
              key={game.id}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.35, delay: Math.min(idx * 0.04, 0.28) }}
            >
              <SpotlightCard
                spotlightColor="rgba(99, 102, 241, 0.14)"
                className={`p-0 transition-all ${isSelected ? "border-primary/50 ring-1 ring-primary/30" : ""}`}
              >
                <button
                  type="button"
                  onClick={() => handleGameStart(game.id)}
                  className="group w-full text-left p-4 flex items-center gap-4 cursor-pointer"
                >
                  <div className="w-20 h-20 rounded-xl overflow-hidden border border-border shrink-0">
                    <img
                      src={game.image || "/placeholder.svg"}
                      alt={game.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-poppins font-semibold text-sm text-foreground group-hover:text-primary transition-colors flex items-center gap-1.5 truncate">
                        <Icon className="h-4 w-4 text-primary shrink-0" />
                        {game.title}
                      </h4>
                      <span className="text-[11px] font-mono text-muted-foreground flex items-center gap-1 shrink-0">
                        <Clock className="h-3 w-3 text-primary" /> {game.duration}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">{game.description}</p>
                  </div>
                </button>
              </SpotlightCard>
            </motion.div>
          )
        })}
      </div>

      <Dialog open={showGame} onOpenChange={setShowGame}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>{games.find((g) => g.id === selectedGame)?.title}</DialogTitle>
          </DialogHeader>
          <Suspense
            fallback={
              <div className="h-[300px] flex items-center justify-center text-sm text-muted-foreground">
                Loading exercise...
              </div>
            }
          >
            {renderGame()}
          </Suspense>
        </DialogContent>
      </Dialog>
    </>
  )
}
