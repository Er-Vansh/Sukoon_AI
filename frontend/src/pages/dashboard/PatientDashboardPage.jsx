import { lazy, Suspense, useEffect, useState } from "react"
import { useNavigate, Link } from "react-router-dom"
import { motion, AnimatePresence } from "framer-motion"
import { createClient } from "@/lib/supabase"
import { Button } from "@/components/ui/button"
import {
  MessageCircle,
  Users,
  Calendar,
  LogOut,
  Clock,
  NotebookPen,
  RefreshCw,
  PlayCircle,
  Plus,
  ChevronRight,
  Sparkles,
  Flame,
  Activity,
  Award,
} from "lucide-react"
import { AppHeader } from "@/components/app-header"
import { AppFooter } from "@/components/app-footer"
import { Skeleton } from "@/components/ui/skeleton"
import { getUserStats, updateActivity } from "@/lib/gamification"
import { ConfettiBurst } from "@/components/confetti-burst"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import CountUp from "@/components/reactbits/CountUp"
import { SpotlightCard } from "@/components/reactbits/SpotlightCard"
import { ClickSpark } from "@/components/reactbits/ClickSpark"

const MoodAnalytics = lazy(() => import("@/components/mood-analytics").then((mod) => ({ default: mod.MoodAnalytics })))
const MoodHeatmap = lazy(() => import("@/components/mood-heatmap").then((mod) => ({ default: mod.MoodHeatmap })))
const AnxietyGames = lazy(() => import("@/components/anxiety-games").then((mod) => ({ default: mod.AnxietyGames })))
const BreathingGame = lazy(() => import("@/components/breathing-game").then((mod) => ({ default: mod.BreathingGame })))
const OnboardingTour = lazy(() => import("@/components/onboarding-tour").then((mod) => ({ default: mod.OnboardingTour })))
const LeaveReviewDialog = lazy(() =>
  import("@/components/leave-review-dialog").then((mod) => ({ default: mod.LeaveReviewDialog }))
)
const WellnessStreaks = lazy(() =>
  import("@/components/wellness-streaks").then((mod) => ({ default: mod.WellnessStreaks }))
)

const moods = [
  { emoji: "😔", label: "Down", value: 0, tint: "rgba(100, 116, 139, 0.14)" },
  { emoji: "😊", label: "Content", value: 1, tint: "rgba(16, 185, 129, 0.14)" },
  { emoji: "😌", label: "Peaceful", value: 2, tint: "rgba(6, 182, 212, 0.15)" },
  { emoji: "🤗", label: "Happy", value: 3, tint: "rgba(245, 158, 11, 0.14)" },
  { emoji: "✨", label: "Excited", value: 4, tint: "rgba(99, 102, 241, 0.16)" },
]

const moodSuggestions = {
  0: [
    { name: "5-4-3-2-1 Grounding", tag: "Calming" },
    { name: "Body Scan Relaxation", tag: "Body" },
    { name: "Breathing Patterns", tag: "Mind" },
  ],
  1: [
    { name: "Desk Stretch Break", tag: "Energy" },
    { name: "Ocean Waves", tag: "Audio" },
    { name: "Memory Map", tag: "Focus" },
  ],
  2: [
    { name: "Gentle Yoga Flow", tag: "Body" },
    { name: "Mindful Forest", tag: "Zen" },
    { name: "Zen Garden", tag: "Peace" },
  ],
  3: [
    { name: "Gratitude Journal", tag: "Reflect" },
    { name: "Memory Map", tag: "Focus" },
    { name: "Gentle Yoga Flow", tag: "Body" },
  ],
  4: [
    { name: "Mindful Forest", tag: "Explore" },
    { name: "Zen Garden", tag: "Creative" },
    { name: "Gratitude Journal", tag: "Reflect" },
  ],
}

const WELLNESS_QUOTES = [
  { text: "Peace comes from within. Do not seek it without.", author: "Buddha" },
  { text: "You don't have to control your thoughts. You just have to stop letting them control you.", author: "Dan Millman" },
  { text: "Wherever you go, go with all your heart.", author: "Confucius" },
  { text: "The secret of health for both mind and body is to live in the present moment wisely and earnestly.", author: "Proverb" },
  { text: "Breathe. Let go. And remind yourself that this very moment is the only one you know for sure.", author: "Oprah Winfrey" },
  { text: "Self-care is how you take your power back.", author: "Lalah Delia" },
]

export default function PatientDashboardPage() {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [requests, setRequests] = useState([])
  const [appointments, setAppointments] = useState([])
  const [pastAppointments, setPastAppointments] = useState([])
  const [gratitudeEntries, setGratitudeEntries] = useState([])
  const [allMoodEntries, setAllMoodEntries] = useState([])
  const [selectedMood, setSelectedMood] = useState(2)
  const [savedMood, setSavedMood] = useState(null)
  const [isSavingMood, setIsSavingMood] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [todayActivityCount, setTodayActivityCount] = useState(0)
  const [stats, setStats] = useState(null)
  const [showConfetti, setShowConfetti] = useState(false)

  const [newNote, setNewNote] = useState("")
  const [isAddingNote, setIsAddingNote] = useState(false)
  const [isNoteModalOpen, setIsNoteModalOpen] = useState(false)
  const [isBreathingModalOpen, setIsBreathingModalOpen] = useState(false)
  const [quoteIndex, setQuoteIndex] = useState(0)

  const navigate = useNavigate()

  useEffect(() => {
    setQuoteIndex(new Date().getDate() % WELLNESS_QUOTES.length)
  }, [])

  useEffect(() => {
    async function loadData() {
      const supabase = createClient()
      try {
        const {
          data: { user: currentUser },
        } = await supabase.auth.getUser()

        if (!currentUser) {
          navigate("/auth/login")
          return
        }

        setUser(currentUser)

        const [
          profileRes,
          requestsRes,
          appointmentsRes,
          pastAppointmentsRes,
          activityLogsRes,
          gratitudeRes,
          moodRes,
          allMoodsRes,
          statsData,
        ] = await Promise.all([
          supabase.from("profiles").select("*").eq("id", currentUser.id).single(),
          supabase
            .from("consultation_requests")
            .select("*, profiles!consultation_requests_counsellor_id_fkey(full_name)")
            .eq("patient_id", currentUser.id)
            .order("created_at", { ascending: false })
            .limit(5),
          supabase
            .from("appointments")
            .select("*, profiles!appointments_counsellor_id_fkey(full_name)")
            .eq("patient_id", currentUser.id)
            .gte("scheduled_date", new Date().toISOString())
            .order("scheduled_date", { ascending: true })
            .limit(5),
          supabase
            .from("appointments")
            .select("*, profiles!appointments_counsellor_id_fkey(full_name), counsellor_reviews(id)")
            .eq("patient_id", currentUser.id)
            .lt("scheduled_date", new Date().toISOString())
            .order("scheduled_date", { ascending: false })
            .limit(5),
          supabase
            .from("activity_logs")
            .select("id")
            .eq("user_id", currentUser.id)
            .gte("completed_at", new Date(new Date().setHours(0, 0, 0, 0)).toISOString()),
          supabase
            .from("gratitude_entries")
            .select("id, content, created_at")
            .eq("user_id", currentUser.id)
            .order("created_at", { ascending: false })
            .limit(5),
          supabase
            .from("mood_entries")
            .select("mood_value")
            .eq("user_id", currentUser.id)
            .order("created_at", { ascending: false })
            .limit(1),
          supabase
            .from("mood_entries")
            .select("mood_value, created_at")
            .eq("user_id", currentUser.id)
            .order("created_at", { ascending: false })
            .limit(180),
          getUserStats(currentUser.id),
        ])

        const userType = profileRes.data?.user_type || currentUser.user_metadata?.user_type

        if (userType === "counsellor") {
          navigate("/counsellor/dashboard")
          return
        }

        setProfile(profileRes.data)
        setRequests(requestsRes.data || [])
        setAppointments(appointmentsRes.data || [])
        setPastAppointments(pastAppointmentsRes.data || [])
        setTodayActivityCount(activityLogsRes.data?.length || 0)
        setGratitudeEntries(gratitudeRes.data || [])
        setAllMoodEntries(allMoodsRes.data || [])
        setStats(statsData)

        const latestMood = moodRes.data?.[0]?.mood_value
        if (typeof latestMood === "number") {
          setSelectedMood(latestMood)
          setSavedMood(latestMood)
        }
      } catch (error) {
        console.error("Error loading dashboard:", error)
      } finally {
        setIsLoading(false)
      }
    }

    loadData()
  }, [navigate])

  const handleGamePlayed = async (gameName, description) => {
    if (!user) return
    const supabase = createClient()

    try {
      const { error } = await supabase.from("activity_logs").insert({
        user_id: user.id,
        activity_type: "wellness_game",
        activity_name: gameName,
        activity_description: description,
        completed_at: new Date().toISOString(),
      })

      if (!error) {
        setTodayActivityCount((prev) => prev + 1)
        const updatedStats = await updateActivity(user.id, 20)
        if (updatedStats) setStats(updatedStats)
        setShowConfetti(true)
      }
    } catch (error) {
      console.error("Error logging activity:", error)
    }
  }

  const handleSignOut = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    navigate("/auth/login")
  }

  const saveMood = async () => {
    if (!user) return
    setIsSavingMood(true)
    const supabase = createClient()
    try {
      const currentMood = moods[selectedMood]
      const { error } = await supabase.from("mood_entries").insert({
        user_id: user.id,
        mood_value: selectedMood,
        mood_label: currentMood.label,
      })
      if (!error) {
        setSavedMood(selectedMood)
        setShowConfetti(true)
        setAllMoodEntries((prev) => [{ mood_value: selectedMood, created_at: new Date().toISOString() }, ...prev])
        const updatedStats = await updateActivity(user.id, 10)
        if (updatedStats) setStats(updatedStats)
      }
    } catch (error) {
      console.error("Error saving mood:", error)
    } finally {
      setIsSavingMood(false)
    }
  }

  const handleAddGratitude = async () => {
    if (!user || !newNote.trim()) return
    setIsAddingNote(true)
    const supabase = createClient()

    try {
      const { data, error } = await supabase
        .from("gratitude_entries")
        .insert({
          user_id: user.id,
          content: newNote.trim(),
        })
        .select()
        .single()

      if (!error && data) {
        setGratitudeEntries((prev) => [data, ...prev])
        setNewNote("")
        setIsNoteModalOpen(false)
        setShowConfetti(true)
        const updatedStats = await updateActivity(user.id, 15)
        if (updatedStats) setStats(updatedStats)
      }
    } catch (err) {
      console.error("Error adding gratitude entry:", err)
    } finally {
      setIsAddingNote(false)
    }
  }

  const getTimeOfDayGreeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return { text: "Good Morning", subtext: "Start your day with calm awareness" }
    if (hour < 17) return { text: "Good Afternoon", subtext: "Take a mindful pause and recharge" }
    return { text: "Good Evening", subtext: "Unwind gently and reflect on your day" }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <AppHeader />
        <div className="flex-1 container mx-auto px-4 sm:px-6 max-w-6xl py-10 space-y-6">
          <Skeleton className="h-32 w-full rounded-2xl" />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Skeleton className="h-24 w-full rounded-2xl" />
            <Skeleton className="h-24 w-full rounded-2xl" />
            <Skeleton className="h-24 w-full rounded-2xl" />
          </div>
          <Skeleton className="h-[300px] w-full rounded-2xl" />
        </div>
      </div>
    )
  }

  const greeting = getTimeOfDayGreeting()
  const currentQuote = WELLNESS_QUOTES[quoteIndex]
  const activeMood = moods[selectedMood]

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col relative overflow-x-hidden">
      <Suspense fallback={null}>
        <OnboardingTour />
      </Suspense>
      <ConfettiBurst trigger={showConfetti} onComplete={() => setShowConfetti(false)} />
      <AppHeader />

      {/* Warm Calming Sanctuary Header */}
      <div className="border-b border-border/80 bg-gradient-to-r from-primary/8 via-background to-teal-500/8">
        <div className="container mx-auto px-4 sm:px-6 max-w-6xl py-8 md:py-10">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="flex flex-col lg:flex-row lg:items-center justify-between gap-6"
          >
            <div className="space-y-1.5">
              <div className="flex items-center gap-2.5 text-xs text-muted-foreground">
                <span className="uppercase tracking-wider font-semibold text-primary">{greeting.text}</span>
                <span>•</span>
                <span>
                  {new Date().toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" })}
                </span>
              </div>
              <h1 className="font-poppins text-3xl md:text-4xl font-bold tracking-tight text-foreground">
                Welcome back, {profile?.full_name || "Friend"}
              </h1>
              <p className="text-sm text-muted-foreground">{greeting.subtext}</p>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="rounded-xl border border-primary/20 bg-card/85 backdrop-blur-sm px-4 py-3 max-w-sm shadow-xs">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={quoteIndex}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.2 }}
                  >
                    <p className="text-xs italic text-foreground/90 leading-relaxed">&ldquo;{currentQuote.text}&rdquo;</p>
                    <div className="flex items-center justify-between mt-1.5">
                      <span className="text-[11px] text-primary font-medium">— {currentQuote.author}</span>
                      <button
                        type="button"
                        onClick={() => setQuoteIndex((prev) => (prev + 1) % WELLNESS_QUOTES.length)}
                        className="text-muted-foreground hover:text-primary p-1 rounded-md transition-colors cursor-pointer"
                        title="Next reflection"
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <Dialog open={isBreathingModalOpen} onOpenChange={setIsBreathingModalOpen}>
                  <DialogTrigger asChild>
                    <Button size="sm" className="gap-1.5 rounded-xl shadow-sm">
                      <PlayCircle className="h-4 w-4" /> Quick Breath
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                      <DialogTitle>Mindful Breathing Exercise</DialogTitle>
                      <DialogDescription>Take 2 minutes to center your focus and settle your breath.</DialogDescription>
                    </DialogHeader>
                    <Suspense fallback={<Skeleton className="h-[300px] w-full" />}>
                      <BreathingGame />
                    </Suspense>
                  </DialogContent>
                </Dialog>

                <Button onClick={handleSignOut} variant="outline" size="icon-sm" title="Sign out">
                  <LogOut className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      <main className="container mx-auto px-4 sm:px-6 max-w-6xl py-10 space-y-10 flex-1">
        {/* Interactive Spotlight Metrics */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <SpotlightCard spotlightColor="rgba(99, 102, 241, 0.14)" className="p-5">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-xs font-medium text-muted-foreground">Mindful Acts Today</span>
                <div className="font-poppins text-3xl font-bold text-foreground">
                  <CountUp to={todayActivityCount} duration={0.8} />
                </div>
              </div>
              <div className="h-10 w-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
                <Activity className="h-5 w-5" />
              </div>
            </div>
          </SpotlightCard>

          <SpotlightCard spotlightColor="rgba(245, 158, 11, 0.14)" className="p-5">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-xs font-medium text-muted-foreground">Active Wellness Streak</span>
                <div className="font-poppins text-3xl font-bold text-foreground">
                  <CountUp to={stats?.current_streak || 0} duration={0.8} />{" "}
                  <span className="text-sm font-normal text-muted-foreground">days</span>
                </div>
              </div>
              <div className="h-10 w-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500">
                <Flame className="h-5 w-5" />
              </div>
            </div>
          </SpotlightCard>

          <SpotlightCard spotlightColor="rgba(20, 184, 166, 0.15)" className="p-5">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-xs font-medium text-muted-foreground">Wellness Points</span>
                <div className="font-poppins text-3xl font-bold text-primary">
                  <CountUp to={stats?.points || 0} separator="," duration={0.9} />
                </div>
              </div>
              <div className="h-10 w-10 rounded-xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-center text-teal-600 dark:text-teal-400">
                <Award className="h-5 w-5" />
              </div>
            </div>
          </SpotlightCard>
        </section>

        {/* Streaks & Milestones */}
        <Suspense fallback={<Skeleton className="h-[220px] w-full rounded-2xl" />}>
          <WellnessStreaks userId={user?.id} stats={stats} onStreakUpdated={(updated) => setStats(updated)} />
        </Suspense>

        {/* Daily Mood Check-In WITH Emojis, Slider, Animations & Dynamic Color Atmosphere */}
        <ClickSpark sparkColor="#6366f1" sparkCount={8}>
          <SpotlightCard spotlightColor={activeMood.tint} className="p-6 sm:p-8 border-primary/20">
            <div
              className="absolute inset-0 pointer-events-none transition-all duration-500"
              style={{
                background: `linear-gradient(135deg, transparent 35%, ${activeMood.tint} 100%)`,
              }}
            />

            <div className="relative z-10 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border/70 pb-4">
                <div>
                  <h2 className="font-poppins text-2xl font-semibold text-foreground flex items-center gap-2">
                    <span>{activeMood.emoji}</span> Daily Mood Check-In
                  </h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Slide or tap how you feel today to receive curated calming activities.
                  </p>
                </div>
                {savedMood !== null && (
                  <span className="text-xs font-semibold text-primary flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5" /> Checked in today ({moods[savedMood]?.emoji}{" "}
                    {moods[savedMood]?.label})
                  </span>
                )}
              </div>

              {/* Interactive Emoji Selector Row */}
              <div className="grid grid-cols-5 gap-2 sm:gap-3" role="radiogroup" aria-label="Select your mood">
                {moods.map((mood) => {
                  const isSelected = selectedMood === mood.value
                  return (
                    <motion.button
                      key={mood.value}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => setSelectedMood(mood.value)}
                      whileHover={{ scale: 1.06, y: -2 }}
                      whileTap={{ scale: 0.94 }}
                      className={`relative p-3 rounded-xl flex flex-col items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                        isSelected
                          ? "text-foreground"
                          : "text-muted-foreground opacity-70 hover:opacity-100 hover:bg-secondary/50"
                      }`}
                    >
                      {isSelected && (
                        <motion.span
                          layoutId="dashMoodRing"
                          transition={{ type: "spring", stiffness: 360, damping: 28 }}
                          className="absolute inset-0 rounded-xl bg-primary/15 border-2 border-primary shadow-sm"
                        />
                      )}
                      <span className="relative z-10 text-3xl sm:text-4xl leading-none">{mood.emoji}</span>
                      <span className="relative z-10 text-xs font-semibold">{mood.label}</span>
                    </motion.button>
                  )
                })}
              </div>

              {/* Emoji-annotated Slider */}
              <div className="space-y-2">
                <input
                  type="range"
                  min="0"
                  max="4"
                  value={selectedMood}
                  onChange={(e) => setSelectedMood(Number(e.target.value))}
                  aria-label="Mood slider"
                  className="w-full h-2.5 rounded-lg appearance-none cursor-pointer accent-primary bg-secondary"
                />
                <div className="flex justify-between items-center text-xs font-medium text-muted-foreground px-0.5">
                  <span>😔 Down</span>
                  <span className="text-primary font-bold">
                    {activeMood.emoji} {activeMood.label}
                  </span>
                  <span>✨ Excited</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-4 border-t border-border/70">
                <p className="text-xs text-muted-foreground">
                  Selected: <span className="font-semibold text-foreground">{activeMood.emoji} {activeMood.label}</span> — daily check-ins nurture steady self-awareness.
                </p>
                <Button onClick={saveMood} disabled={isSavingMood} size="sm" className="w-full sm:w-auto rounded-xl">
                  {isSavingMood ? "Saving..." : "Log Mood (+10 pts)"}
                </Button>
              </div>

              {/* Animated Tailored Wellness Recommendations */}
              <AnimatePresence>
                {savedMood !== null && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    className="pt-4 border-t border-border/70 space-y-2.5"
                  >
                    <span className="text-xs font-semibold text-primary flex items-center gap-1.5">
                      <Sparkles className="h-3.5 w-3.5" /> Recommended for {moods[savedMood]?.emoji}{" "}
                      {moods[savedMood]?.label}:
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {moodSuggestions[savedMood].map((suggestion) => (
                        <div
                          key={suggestion.name}
                          className="px-3.5 py-2.5 rounded-xl border border-primary/15 bg-background/80 flex items-center justify-between text-xs"
                        >
                          <span className="font-semibold text-foreground">{suggestion.name}</span>
                          <span className="text-[11px] text-primary font-medium">{suggestion.tag}</span>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </SpotlightCard>
        </ClickSpark>

        {/* Mood Analytics & Heatmap */}
        <section className="border border-border rounded-2xl bg-card p-6 shadow-xs">
          <Tabs defaultValue="trends" className="w-full">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4">
              <div>
                <h2 className="font-poppins text-2xl font-semibold text-foreground">Mood &amp; Sentiment History</h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Observe your emotional patterns and check-in cadence over time.
                </p>
              </div>
              <TabsList>
                <TabsTrigger value="trends">Weekly Trends</TabsTrigger>
                <TabsTrigger value="heatmap">6-Month Heatmap</TabsTrigger>
              </TabsList>
            </div>
            <TabsContent value="trends" className="mt-2">
              <Suspense fallback={<Skeleton className="h-[280px] w-full" />}>
                <MoodAnalytics userId={user.id} />
              </Suspense>
            </TabsContent>
            <TabsContent value="heatmap" className="mt-2 pt-2">
              <div className="space-y-4">
                <p className="text-xs text-muted-foreground">Daily mood check-ins across the last 6 months:</p>
                <Suspense fallback={<Skeleton className="h-[200px] w-full" />}>
                  <MoodHeatmap entries={allMoodEntries} />
                </Suspense>
              </div>
            </TabsContent>
          </Tabs>
        </section>

        {/* Mindfulness & Anxiety Exercises */}
        <section className="space-y-4">
          <div>
            <h2 className="font-poppins text-2xl font-semibold text-foreground">Mindfulness &amp; Grounding Exercises</h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Interactive exercises, gentle yoga flows, calming waves, and guided breathing.
            </p>
          </div>
          <Suspense fallback={<Skeleton className="h-[400px] w-full rounded-2xl" />}>
            <AnxietyGames userId={user.id} onGamePlayed={handleGamePlayed} />
          </Suspense>
        </section>

        {/* Gratitude Reflections */}
        <section className="border border-border rounded-2xl bg-card p-6 space-y-5 shadow-xs">
          <div className="flex items-center justify-between border-b border-border pb-4">
            <div>
              <h2 className="font-poppins text-2xl font-semibold text-foreground">Gratitude Reflections</h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Keep track of moments and thoughts worth remembering.
              </p>
            </div>

            <Dialog open={isNoteModalOpen} onOpenChange={setIsNoteModalOpen}>
              <DialogTrigger asChild>
                <Button size="sm" variant="outline" className="gap-1.5 border-primary/25">
                  <Plus className="h-4 w-4 text-primary" /> New reflection
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <NotebookPen className="h-4 w-4 text-primary" /> Write a Gratitude Reflection
                  </DialogTitle>
                  <DialogDescription>What is one thing you are thankful for today?</DialogDescription>
                </DialogHeader>
                <div className="space-y-4 pt-2">
                  <Textarea
                    placeholder="Today I am grateful for..."
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    className="min-h-[120px]"
                  />
                  <div className="flex justify-end gap-2">
                    <Button variant="ghost" onClick={() => setIsNoteModalOpen(false)}>
                      Cancel
                    </Button>
                    <Button onClick={handleAddGratitude} disabled={isAddingNote || !newNote.trim()}>
                      {isAddingNote ? "Saving..." : "Save entry (+15 pts)"}
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {gratitudeEntries.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground space-y-2">
              <p className="text-sm font-medium text-foreground">No gratitude entries yet</p>
              <p className="text-xs max-w-sm mx-auto">
                Click &quot;New reflection&quot; above to record your first note and earn wellness points.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {gratitudeEntries.map((entry, idx) => (
                <motion.div
                  key={entry.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="p-4 rounded-xl border border-border bg-secondary/20 flex flex-col justify-between space-y-3"
                >
                  <div className="space-y-2">
                    <span className="font-mono text-[11px] text-primary">
                      #{String(gratitudeEntries.length - idx).padStart(2, "0")}
                    </span>
                    <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">&ldquo;{entry.content}&rdquo;</p>
                  </div>
                  <p className="text-[11px] text-muted-foreground pt-2 border-t border-border/60">
                    {new Date(entry.created_at).toLocaleDateString(undefined, {
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </motion.div>
              ))}
            </div>
          )}
        </section>

        {/* AI Chat & Counsellor Split Showcase */}
        <section className="grid md:grid-cols-2 gap-6">
          <SpotlightCard spotlightColor="rgba(99, 102, 241, 0.16)" className="p-6 flex flex-col justify-between space-y-5">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span className="uppercase tracking-wider font-semibold text-primary">AI Companion</span>
                <span className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-medium">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" /> Online 24/7
                </span>
              </div>
              <h3 className="font-poppins text-2xl font-semibold text-foreground">AI Therapy Chat</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Speak openly with Dr. Emily Hartman for confidential emotional grounding and guided reflection whenever you need it.
              </p>
            </div>
            <Button onClick={() => window.dispatchEvent(new CustomEvent("open-ai-chat"))} className="w-fit gap-2 rounded-xl">
              <MessageCircle className="h-4 w-4" /> Start chat session <ChevronRight className="h-4 w-4" />
            </Button>
          </SpotlightCard>

          <SpotlightCard spotlightColor="rgba(20, 184, 166, 0.16)" className="p-6 flex flex-col justify-between space-y-5">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span className="uppercase tracking-wider font-semibold text-primary">Human Care</span>
                <span>Licensed professionals</span>
              </div>
              <h3 className="font-poppins text-2xl font-semibold text-foreground">Professional Counsellors</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Schedule 1-on-1 private video consultations with accredited therapy professionals tailored to your goals.
              </p>
            </div>
            <Link to="/counsellors">
              <Button variant="outline" className="w-fit gap-2 rounded-xl border-primary/25">
                <Users className="h-4 w-4 text-primary" /> Browse counsellors <ChevronRight className="h-4 w-4" />
              </Button>
            </Link>
          </SpotlightCard>
        </section>

        {/* Appointments & Requests */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 border border-border rounded-2xl bg-card shadow-xs">
            <div className="p-5 border-b border-border">
              <h3 className="font-poppins text-xl font-semibold text-foreground flex items-center gap-2">
                <Calendar className="h-4 w-4 text-primary" /> Upcoming Appointments
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                Your scheduled sessions with professional counsellors
              </p>
            </div>
            <div className="divide-y divide-border">
              {appointments.length === 0 ? (
                <div className="text-center py-10 px-6 text-muted-foreground space-y-2">
                  <p className="text-sm">No upcoming appointments scheduled</p>
                  <Link to="/counsellors">
                    <Button variant="link" className="text-primary">
                      Book a session →
                    </Button>
                  </Link>
                </div>
              ) : (
                appointments.map((appointment) => (
                  <div
                    key={appointment.id}
                    className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <p className="font-semibold text-foreground">{appointment.profiles?.full_name}</p>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground">
                        <span>
                          {new Date(appointment.scheduled_date).toLocaleDateString(undefined, {
                            weekday: "short",
                            month: "short",
                            day: "numeric",
                          })}
                        </span>
                        <span>•</span>
                        <span>
                          {new Date(appointment.scheduled_date).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>
                    </div>
                    {appointment.meeting_link && (
                      <Button size="sm" asChild className="rounded-xl">
                        <a href={appointment.meeting_link} target="_blank" rel="noopener noreferrer">
                          Join video call
                        </a>
                      </Button>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div className="border border-border rounded-2xl bg-card shadow-xs">
              <div className="p-5 border-b border-border">
                <h3 className="font-poppins text-lg font-semibold text-foreground">Consultation Requests</h3>
              </div>
              <div className="divide-y divide-border">
                {requests.length === 0 ? (
                  <p className="text-xs text-muted-foreground text-center py-6">No active consultation requests</p>
                ) : (
                  requests.map((req) => (
                    <div key={req.id} className="p-4 flex items-center justify-between text-xs">
                      <div className="space-y-0.5 min-w-0 pr-3">
                        <p className="font-medium text-foreground truncate">{req.subject}</p>
                        <p className="text-muted-foreground">
                          {req.profiles?.full_name ? `With ${req.profiles.full_name}` : "Pending assignment"}
                        </p>
                      </div>
                      <span className="capitalize font-mono text-[11px] px-2 py-0.5 border border-border rounded-md text-muted-foreground shrink-0">
                        {req.status}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="border border-border rounded-2xl bg-card shadow-xs">
              <div className="p-5 border-b border-border">
                <h3 className="font-poppins text-lg font-semibold text-foreground flex items-center gap-2">
                  <Clock className="h-4 w-4 text-primary" /> Past Sessions
                </h3>
              </div>
              <div className="divide-y divide-border">
                {pastAppointments.length === 0 ? (
                  <p className="text-xs text-muted-foreground text-center py-6">No past appointments recorded</p>
                ) : (
                  pastAppointments.map((past) => (
                    <div key={past.id} className="p-4 flex items-center justify-between text-xs">
                      <div>
                        <p className="font-medium text-foreground">{past.profiles?.full_name}</p>
                        <p className="text-muted-foreground">{new Date(past.scheduled_date).toLocaleDateString()}</p>
                      </div>
                      <div>
                        {past.counsellor_reviews && past.counsellor_reviews.length > 0 ? (
                          <span className="text-[11px] font-medium text-primary border border-primary/30 px-2 py-0.5 rounded-md">
                            Reviewed
                          </span>
                        ) : (
                          <Suspense fallback={null}>
                            <LeaveReviewDialog
                              patientId={user.id}
                              counsellorId={past.counsellor_id}
                              appointmentId={past.id}
                            />
                          </Suspense>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      <AppFooter />
    </div>
  )
}
