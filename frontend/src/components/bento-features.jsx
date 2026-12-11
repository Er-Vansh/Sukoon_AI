import { useState, useEffect } from "react"
import { Link } from "react-router-dom"
import { motion, AnimatePresence } from "framer-motion"
import {
  ArrowRight,
  Play,
  Pause,
  Volume2,
  VolumeX,
  MessageCircle,
  Wind,
  Users,
  Sparkles,
  Star,
  Video,
  Activity,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { SpotlightCard } from "@/components/reactbits/SpotlightCard"

const SAMPLE_PROMPTS = [
  {
    label: "Work pressure felt heavy",
    prompt: "Work pressure felt heavy today and I feel mentally drained.",
    response:
      "I hear how exhausting carrying that weight all day can be. Before we unpack anything, let your shoulders drop — what single moment today took the most out of you?",
  },
  {
    label: "Racing thoughts at night",
    prompt: "It's late and my thoughts won't slow down enough to sleep.",
    response:
      "Nighttime quiets the room, which often makes worries sound louder. Let's slow down together: exhale two seconds longer than you inhale, and let's gently park one thought at a time.",
  },
  {
    label: "Overwhelmed with exams",
    prompt: "I have deadlines piling up and I don't know where to start.",
    response:
      "When everything feels urgent, the nervous system freezes. Let's pick just one tiny 10-minute step together so your mind can regain a sense of steadiness.",
  },
]

const SOUNDTRACKS = [
  { id: "waves", name: "Gentle Ocean Waves", tone: "60 BPM Calm Tide", emoji: "🌊" },
  { id: "rain", name: "Soft Forest Rain", tone: "Brown Noise Focus", emoji: "🌿" },
  { id: "zen", name: "432Hz Theta Drift", tone: "Deep Sleep Resonance", emoji: "🕯️" },
]

const SPECIALTIES = [
  {
    id: "anxiety",
    label: "Anxiety & Stress",
    therapist: "Dr. Ananya Sharma",
    title: "Clinical Psychologist · CBT & Mindfulness",
    rating: "4.9",
    sessions: "420+ sessions",
    note: "Helps working professionals & students untangle chronic worry and panic cycles.",
  },
  {
    id: "burnout",
    label: "Career & Burnout",
    therapist: "Dr. Rohan Kapoor",
    title: "Counselling Psychologist · Stress Recovery",
    rating: "4.8",
    sessions: "310+ sessions",
    note: "Supports sustainable work boundaries, fatigue recovery, and life transitions.",
  },
  {
    id: "sleep",
    label: "Sleep & Emotional Care",
    therapist: "Meera Nair, M.Phil",
    title: "Therapist · Somatic & Acceptance Care",
    rating: "4.9",
    sessions: "275+ sessions",
    note: "Gentle body-aware grounding and emotional processing at your own comfort pace.",
  },
]

const BREATH_PHASES = [
  { label: "Breathe In", seconds: 4, scale: 1.24 },
  { label: "Hold Gently", seconds: 4, scale: 1.24 },
  { label: "Exhale Slow", seconds: 6, scale: 0.92 },
]

export function BentoFeatures() {
  const [selectedPromptIdx, setSelectedPromptIdx] = useState(0)
  const [displayedResponse, setDisplayedResponse] = useState("")
  const [isTyping, setIsTyping] = useState(false)

  const [playingTrack, setPlayingTrack] = useState("waves")
  const [isPlayingAudio, setIsPlayingAudio] = useState(true)
  const [isMuted, setIsMuted] = useState(false)

  const [activeSpecialty, setActiveSpecialty] = useState(0)
  const [breathIndex, setBreathIndex] = useState(0)

  useEffect(() => {
    setIsTyping(true)
    setDisplayedResponse("")
    const fullText = SAMPLE_PROMPTS[selectedPromptIdx].response
    let currentIdx = 0

    const interval = setInterval(() => {
      if (currentIdx < fullText.length) {
        setDisplayedResponse((prev) => prev + fullText.charAt(currentIdx))
        currentIdx++
      } else {
        setIsTyping(false)
        clearInterval(interval)
      }
    }, 17)

    return () => clearInterval(interval)
  }, [selectedPromptIdx])

  useEffect(() => {
    const timer = setInterval(() => {
      setBreathIndex((prev) => (prev + 1) % BREATH_PHASES.length)
    }, 3800)
    return () => clearInterval(timer)
  }, [])

  const currentSpec = SPECIALTIES[activeSpecialty]
  const currentBreath = BREATH_PHASES[breathIndex]

  return (
    <section id="features" className="container mx-auto px-4 sm:px-6 max-w-6xl py-16 md:py-24 space-y-14">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.5 }}
        className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-border/80 pb-6"
      >
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">Interactive Sanctuary</p>
          <h2 className="font-poppins text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
            Everything you need to feel heard, calm, and supported.
          </h2>
        </div>
        <p className="text-sm text-muted-foreground max-w-md leading-relaxed">
          Try the interactive spaces below—preview a conversation with Dr. Emily, breathe with the pacer, or explore our
          verified counsellor network.
        </p>
      </motion.div>

      {/* Row 1: Interactive AI Companion + Live Audio & Breathing Studio */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Interactive AI Companion Preview */}
        <SpotlightCard
          spotlightColor="rgba(99, 102, 241, 0.14)"
          className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6"
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center">
                  <MessageCircle className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <h3 className="font-poppins font-semibold text-lg text-foreground">24/7 AI Therapy Companion</h3>
                  <p className="text-xs text-muted-foreground">Dr. Emily Hartman · Gentle, reflective support</p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" /> Online
              </span>
            </div>

            {/* Interactive Prompt Switcher */}
            <div className="flex flex-wrap gap-2">
              {SAMPLE_PROMPTS.map((item, idx) => {
                const active = selectedPromptIdx === idx
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => setSelectedPromptIdx(idx)}
                    className={`relative px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? "text-primary-foreground"
                        : "bg-secondary/70 hover:bg-secondary text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="aiPreviewTab"
                        transition={{ type: "spring", stiffness: 360, damping: 28 }}
                        className="absolute inset-0 rounded-lg bg-primary"
                      />
                    )}
                    <span className="relative z-10">{item.label}</span>
                  </button>
                )
              })}
            </div>

            {/* Dialogue Window */}
            <div className="rounded-xl border border-border bg-background/80 p-4 space-y-3 min-h-[168px]">
              <div className="flex justify-end">
                <div className="bg-primary/10 text-foreground border border-primary/20 rounded-xl rounded-tr-xs px-3.5 py-2 text-xs max-w-[85%]">
                  {SAMPLE_PROMPTS[selectedPromptIdx].prompt}
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <div className="h-7 w-7 rounded-lg bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                  EH
                </div>
                <div className="bg-card border border-border rounded-xl rounded-tl-xs px-3.5 py-2.5 text-xs sm:text-sm text-foreground leading-relaxed flex-1">
                  {displayedResponse}
                  {isTyping && (
                    <span className="inline-block w-1.5 h-3.5 bg-primary ml-1 align-middle animate-pulse" />
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-border/70">
            <span className="text-xs text-muted-foreground">Try 3 anonymous messages free</span>
            <Button
              size="sm"
              className="gap-1.5 rounded-lg"
              onClick={() => window.dispatchEvent(new CustomEvent("open-ai-chat"))}
            >
              <Sparkles className="h-3.5 w-3.5" /> Talk to Dr. Emily
            </Button>
          </div>
        </SpotlightCard>

        {/* Live Calming Audio & Breathing Pacer Studio */}
        <SpotlightCard
          spotlightColor="rgba(20, 184, 166, 0.16)"
          className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between gap-6"
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-center">
                  <Wind className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                </div>
                <div>
                  <h3 className="font-poppins font-semibold text-lg text-foreground">Breath &amp; Calm Acoustics</h3>
                  <p className="text-xs text-muted-foreground">Paced nervous system reset</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsMuted(!isMuted)}
                className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary cursor-pointer"
                aria-label={isMuted ? "Unmute" : "Mute"}
              >
                {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4 text-primary" />}
              </button>
            </div>

            {/* Interactive Breathing Circle + Equalizer */}
            <div className="rounded-xl border border-border bg-secondary/25 p-5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="relative h-16 w-16 flex items-center justify-center">
                  <motion.div
                    animate={{ scale: isPlayingAudio ? currentBreath.scale : 1 }}
                    transition={{ duration: 2.4, ease: "easeInOut" }}
                    className="h-12 w-12 rounded-full bg-primary/20 border-2 border-primary/50 flex items-center justify-center"
                  >
                    <div className="h-4 w-4 rounded-full bg-primary" />
                  </motion.div>
                </div>
                <div>
                  <AnimatePresence mode="wait">
                    <motion.p
                      key={currentBreath.label}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      className="font-poppins text-sm font-semibold text-foreground"
                    >
                      {currentBreath.label}
                    </motion.p>
                  </AnimatePresence>
                  <p className="text-xs text-muted-foreground">4-4-6 calming rhythm</p>
                </div>
              </div>

              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() => setIsPlayingAudio(!isPlayingAudio)}
                className="rounded-full h-10 w-10 border-primary/30 text-primary"
                aria-label={isPlayingAudio ? "Pause visualizer" : "Play visualizer"}
              >
                {isPlayingAudio ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 ml-0.5" />}
              </Button>
            </div>

            {/* Ambient Sound Track Picker */}
            <div className="space-y-2">
              {SOUNDTRACKS.map((track) => {
                const active = playingTrack === track.id
                return (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() => {
                      setPlayingTrack(track.id)
                      setIsPlayingAudio(true)
                    }}
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                      active
                        ? "border-primary/40 bg-primary/8 text-foreground"
                        : "border-border/70 bg-background/60 hover:bg-secondary/50 text-muted-foreground"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="text-base">{track.emoji}</span>
                      <div>
                        <p className="text-xs font-semibold text-foreground">{track.name}</p>
                        <p className="text-[11px] text-muted-foreground">{track.tone}</p>
                      </div>
                    </div>

                    <div className="flex items-end gap-0.5 h-4">
                      {[0.4, 0.9, 0.6, 1].map((h, i) => (
                        <motion.span
                          key={i}
                          animate={
                            active && isPlayingAudio && !isMuted
                              ? { height: ["25%", `${h * 100}%`, "35%"] }
                              : { height: "25%" }
                          }
                          transition={{
                            repeat: Infinity,
                            duration: 0.7 + i * 0.15,
                            ease: "easeInOut",
                          }}
                          className={`w-1 rounded-full ${active ? "bg-primary" : "bg-muted-foreground/30"}`}
                        />
                      ))}
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          <Link
            to="/dashboard"
            className="text-xs font-semibold text-primary hover:underline inline-flex items-center gap-1 pt-2 border-t border-border/70"
          >
            Open full grounding &amp; audio studio <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </SpotlightCard>
      </div>

      {/* Row 2: Licensed Counsellor Match Preview + Continuity & Video Sessions */}
      <div id="how-it-works" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <SpotlightCard spotlightColor="rgba(99, 102, 241, 0.12)" className="lg:col-span-7 p-6 sm:p-8 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center">
                <Users className="h-4 w-4 text-primary" />
              </div>
              <div>
                <h3 className="font-poppins font-semibold text-lg text-foreground">Licensed Human Counsellors</h3>
                <p className="text-xs text-muted-foreground">Filter by focus area &amp; request 1-on-1 consultations</p>
              </div>
            </div>
            <Link to="/counsellors">
              <Button variant="outline" size="sm" className="gap-1.5 border-primary/25 text-xs">
                Browse directory <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>

          <div className="flex flex-wrap gap-2">
            {SPECIALTIES.map((spec, idx) => {
              const active = activeSpecialty === idx
              return (
                <button
                  key={spec.id}
                  type="button"
                  onClick={() => setActiveSpecialty(idx)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                    active
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-background border-border text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {spec.label}
                </button>
              )
            })}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={currentSpec.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
              className="rounded-xl border border-border bg-background/80 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex items-center gap-3">
                  <span className="font-poppins font-semibold text-base text-foreground">{currentSpec.therapist}</span>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-600 dark:text-amber-400">
                    <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" /> {currentSpec.rating}
                  </span>
                </div>
                <p className="text-xs font-medium text-primary">{currentSpec.title}</p>
                <p className="text-xs text-muted-foreground leading-relaxed">{currentSpec.note}</p>
              </div>
              <div className="flex flex-col sm:items-end gap-2 shrink-0">
                <span className="text-xs font-mono text-muted-foreground">{currentSpec.sessions}</span>
                <Link to="/counsellors">
                  <Button size="sm" className="text-xs">
                    Request Session
                  </Button>
                </Link>
              </div>
            </motion.div>
          </AnimatePresence>
        </SpotlightCard>

        <SpotlightCard
          spotlightColor="rgba(20, 184, 166, 0.14)"
          className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between gap-5"
        >
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-center">
                <Activity className="h-4 w-4 text-teal-600 dark:text-teal-400" />
              </div>
              <div>
                <h3 className="font-poppins font-semibold text-lg text-foreground">Mood Tracking &amp; Video Rooms</h3>
                <p className="text-xs text-muted-foreground">Consistent care between appointments</p>
              </div>
            </div>

            <div className="space-y-3 pt-1">
              <div className="p-3.5 rounded-xl border border-border bg-background/70 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-xl">😌</span>
                  <div>
                    <p className="text-xs font-semibold text-foreground">6-Month Emotional Heatmap</p>
                    <p className="text-[11px] text-muted-foreground">Daily check-ins, streaks &amp; trend graphs</p>
                  </div>
                </div>
                <Link to="/journal" className="text-xs font-medium text-primary hover:underline">
                  Journal →
                </Link>
              </div>

              <div className="p-3.5 rounded-xl border border-border bg-background/70 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Video className="h-5 w-5 text-primary shrink-0" />
                  <div>
                    <p className="text-xs font-semibold text-foreground">Encrypted In-App Video Calls</p>
                    <p className="text-[11px] text-muted-foreground">Join counsellor sessions seamlessly</p>
                  </div>
                </div>
                <Link to="/counsellors" className="text-xs font-medium text-primary hover:underline">
                  Book →
                </Link>
              </div>
            </div>
          </div>

          <p className="text-xs text-muted-foreground border-t border-border/70 pt-3">
            Includes gratitude journaling, GAD-7 / PHQ-9 counsellor screeners, and personalized homework care plans.
          </p>
        </SpotlightCard>
      </div>
    </section>
  )
}
