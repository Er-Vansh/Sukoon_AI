import { useState, useEffect } from "react"
import { Link, useLocation } from "react-router-dom"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import { AppHeader } from "@/components/app-header"
import { AppFooter } from "@/components/app-footer"
import { BentoFeatures } from "@/components/bento-features"
import { TestimonialCarousel } from "@/components/testimonial-carousel"
import { FaqSection } from "@/components/faq-section"
import { useTheme } from "@/components/theme-provider"
import Aurora from "@/components/reactbits/Aurora"
import BlurText from "@/components/reactbits/BlurText"
import CountUp from "@/components/reactbits/CountUp"
import { SpotlightCard } from "@/components/reactbits/SpotlightCard"
import { ClickSpark } from "@/components/reactbits/ClickSpark"
import {
  ArrowRight,
  MessageCircle,
  Users,
  ShieldCheck,
  Star,
  Smile,
  Sparkles,
  Heart,
  Wind,
} from "lucide-react"

const MOODS = [
  {
    emoji: "😔",
    label: "Down",
    value: 0,
    tint: "rgba(100, 116, 139, 0.14)",
    note: "Go slowly today. A gentle check-in or talking things out with Dr. Emily can lighten the weight.",
    suggestion: "5-4-3-2-1 Grounding",
  },
  {
    emoji: "😊",
    label: "Content",
    value: 1,
    tint: "rgba(16, 185, 129, 0.15)",
    note: "Calm and steady ground. Pair this moment with soft ocean acoustics or a quick stretch.",
    suggestion: "Ocean Waves Audio",
  },
  {
    emoji: "😌",
    label: "Peaceful",
    value: 2,
    tint: "rgba(6, 182, 212, 0.16)",
    note: "A centered, clear headspace. Great time for mindful reflection or gratitude journaling.",
    suggestion: "Zen Garden & Journal",
  },
  {
    emoji: "🤗",
    label: "Happy",
    value: 3,
    tint: "rgba(245, 158, 11, 0.15)",
    note: "Warm energy! Capture what made today bright so you can revisit it whenever you need.",
    suggestion: "Gratitude Reflections",
  },
  {
    emoji: "✨",
    label: "Excited",
    value: 4,
    tint: "rgba(99, 102, 241, 0.18)",
    note: "High momentum — channel it mindfully into a goal or share a quick positive check-in.",
    suggestion: "Mindful Forest Flow",
  },
]

export default function HomePage() {
  const [selectedMood, setSelectedMood] = useState(2)
  const { hash } = useLocation()
  const { resolvedTheme } = useTheme()

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.replace("#", ""))
      if (target) {
        target.scrollIntoView({ behavior: "smooth" })
      }
    }
  }, [hash])

  const activeMood = MOODS[selectedMood]

  return (
    <div className="min-h-screen bg-background flex flex-col font-sans text-foreground selection:bg-primary/20">
      <AppHeader />

      {/* Hero Section: Original Calming Indigo + Teal Palette with Interactive Aurora & Mood Slider */}
      <section className="relative overflow-hidden border-b border-border/80">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <Aurora
            colorStops={["#4f46e5", "#0d9488", "#818cf8"]}
            amplitude={0.95}
            blend={0.58}
            speed={0.48}
            opacity={resolvedTheme === "dark" ? 0.24 : 0.22}
            lightMode={resolvedTheme !== "dark"}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/45 to-background" />
        </div>

        <div className="container mx-auto px-4 sm:px-6 max-w-6xl py-14 md:py-22">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Intro Copy */}
            <motion.div
              className="lg:col-span-6 space-y-6"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55 }}
            >
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-primary">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-primary" />
                </span>
                <span>24/7 AI Companion &amp; Licensed Counsellors</span>
              </div>

              <h1 className="font-poppins text-4xl sm:text-5xl lg:text-[3.4rem] font-bold tracking-tight text-foreground leading-[1.12]">
                <BlurText
                  text="A safe space to pause, talk, and heal."
                  delay={55}
                  animateBy="words"
                  direction="top"
                  className="inline-flex flex-wrap"
                />
              </h1>

              <p className="text-base md:text-lg text-muted-foreground max-w-xl leading-relaxed">
                Immediate, empathetic conversations with Dr. Emily Hartman alongside confidential 1-on-1 video sessions
                with verified counsellors—built to support every step of your mental well-being.
              </p>

              <div className="flex flex-col sm:flex-row gap-3.5 pt-1">
                <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
                  <Button
                    size="lg"
                    className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold rounded-xl px-7 h-12 shadow-lg shadow-primary/20 gap-2 w-full sm:w-auto cursor-pointer"
                    onClick={() => window.dispatchEvent(new CustomEvent("open-ai-chat"))}
                  >
                    <MessageCircle className="h-5 w-5" /> Start AI Therapy Session
                  </Button>
                </motion.div>
                <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
                  <Link to="/counsellors" className="block w-full sm:w-auto">
                    <Button
                      size="lg"
                      variant="outline"
                      className="border-primary/25 hover:bg-primary/10 font-semibold rounded-xl px-7 h-12 gap-2 w-full bg-background/80 backdrop-blur-xs"
                    >
                      <Users className="h-5 w-5 text-primary" /> Find Licensed Counsellor
                    </Button>
                  </Link>
                </motion.div>
              </div>
            </motion.div>

            {/* Right Interactive Emoji Mood Check-In Studio */}
            <motion.div
              className="lg:col-span-6"
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.12 }}
            >
              <ClickSpark sparkColor="#6366f1" sparkCount={8}>
                <SpotlightCard
                  spotlightColor={activeMood.tint}
                  className="p-6 sm:p-8 shadow-xl border-primary/20 backdrop-blur-md transition-colors duration-500"
                >
                  <div
                    className="absolute inset-0 pointer-events-none transition-all duration-500 -z-0"
                    style={{
                      background: `radial-gradient(circle at top right, ${activeMood.tint}, transparent 70%)`,
                    }}
                  />

                  <div className="relative z-10 space-y-6">
                    <div className="flex items-center justify-between border-b border-border/70 pb-4">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-primary flex items-center gap-1.5">
                          <Smile className="h-4 w-4" /> How are you feeling right now?
                        </p>
                        <h2 className="font-poppins text-xl font-semibold text-foreground mt-0.5">
                          Interactive Mood Check-In
                        </h2>
                      </div>
                      <AnimatePresence mode="wait">
                        <motion.span
                          key={activeMood.value}
                          initial={{ opacity: 0, y: -6, scale: 0.9 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 6, scale: 0.9 }}
                          transition={{ duration: 0.2 }}
                          className="text-2xl sm:text-3xl select-none"
                          aria-hidden="true"
                        >
                          {activeMood.emoji}
                        </motion.span>
                      </AnimatePresence>
                    </div>

                    {/* Emoji Selector Buttons with Layout Ring */}
                    <div className="grid grid-cols-5 gap-2" role="radiogroup" aria-label="Select mood">
                      {MOODS.map((mood, index) => {
                        const isActive = selectedMood === index
                        return (
                          <motion.button
                            key={mood.value}
                            type="button"
                            role="radio"
                            aria-checked={isActive}
                            onClick={() => setSelectedMood(mood.value)}
                            whileHover={{ scale: 1.08, y: -2 }}
                            whileTap={{ scale: 0.94 }}
                            className={`relative p-2.5 sm:p-3 rounded-xl flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors ${
                              isActive
                                ? "text-foreground"
                                : "text-muted-foreground opacity-70 hover:opacity-100 hover:bg-secondary/60"
                            }`}
                          >
                            {isActive && (
                              <motion.span
                                layoutId="heroMoodRing"
                                transition={{ type: "spring", stiffness: 360, damping: 28 }}
                                className="absolute inset-0 rounded-xl bg-primary/15 border-2 border-primary shadow-sm"
                              />
                            )}
                            <span className="relative z-10 text-2xl sm:text-3xl leading-none">{mood.emoji}</span>
                            <span className="relative z-10 text-[11px] font-semibold hidden sm:inline">
                              {mood.label}
                            </span>
                          </motion.button>
                        )
                      })}
                    </div>

                    {/* Range Slider */}
                    <div className="space-y-2 pt-1">
                      <input
                        type="range"
                        min="0"
                        max="4"
                        value={selectedMood}
                        onChange={(e) => setSelectedMood(Number(e.target.value))}
                        aria-label="Mood level slider"
                        className="w-full h-2.5 rounded-lg appearance-none cursor-pointer accent-primary bg-secondary"
                      />
                      <div className="flex justify-between items-center text-xs font-semibold text-muted-foreground px-0.5">
                        <span>😔 Down</span>
                        <span className="text-primary font-bold">
                          {activeMood.emoji} {activeMood.label}
                        </span>
                        <span>✨ Excited</span>
                      </div>
                    </div>

                    {/* Live Animated Mood Guidance */}
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={activeMood.value}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.22 }}
                        className="pt-4 border-t border-border/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="space-y-1 flex-1">
                          <p className="text-xs text-muted-foreground leading-relaxed">{activeMood.note}</p>
                          <p className="text-[11px] font-medium text-primary flex items-center gap-1">
                            <Wind className="h-3.5 w-3.5" /> Recommended: {activeMood.suggestion}
                          </p>
                        </div>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => window.dispatchEvent(new CustomEvent("open-ai-chat"))}
                          className="border-primary/30 text-primary hover:bg-primary/10 shrink-0 text-xs gap-1.5"
                        >
                          <Sparkles className="h-3.5 w-3.5" /> Reflect on this
                        </Button>
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </SpotlightCard>
              </ClickSpark>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Clean Trust & Social Proof Strip (No pill clutter) */}
      <div className="border-b border-border bg-primary/5">
        <div className="container mx-auto px-4 sm:px-6 max-w-6xl py-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs sm:divide-x divide-border">
            <div className="flex items-center justify-center sm:justify-start gap-2 text-foreground font-medium">
              <ShieldCheck className="h-4 w-4 text-primary shrink-0" />
              <span>100% Confidential &amp; RLS Encrypted</span>
            </div>
            <div className="flex items-center justify-center gap-2 text-muted-foreground sm:px-6">
              <Star className="h-4 w-4 fill-amber-500 text-amber-500 shrink-0" />
              <span>
                <strong className="text-foreground">4.9 / 5</strong> across{" "}
                <strong className="text-foreground">
                  <CountUp to={12000} separator="," duration={1.1} />+
                </strong>{" "}
                check-ins
              </span>
            </div>
            <div className="flex items-center justify-center sm:justify-end gap-2 text-emerald-600 dark:text-emerald-400 font-semibold sm:pl-6">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Dr. Emily AI &amp; Counsellors Online</span>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Sanctuary Showcase */}
      <BentoFeatures />

      {/* Community Voices */}
      <TestimonialCarousel />

      {/* FAQ */}
      <FaqSection />

      {/* Bottom Invitation Banner */}
      <section className="container mx-auto px-4 sm:px-6 max-w-5xl py-16 md:py-24">
        <SpotlightCard
          spotlightColor="rgba(20, 184, 166, 0.16)"
          className="p-8 md:p-14 border-primary/25 shadow-lg text-center relative overflow-hidden"
        >
          <div className="absolute -right-6 -top-6 opacity-10 pointer-events-none">
            <Heart className="h-44 w-44 text-primary" />
          </div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.5 }}
            className="max-w-2xl mx-auto space-y-5 relative z-10"
          >
            <p className="text-xs font-semibold uppercase tracking-widest text-primary">Start your free journey</p>
            <h2 className="font-poppins text-3xl md:text-4xl font-bold tracking-tight text-foreground">
              Take the first step toward peace of mind today.
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed">
              Free AI emotional support, daily mood insights, calming soundscapes, and licensed counsellor consultations in
              one gentle place.
            </p>
            <div className="flex flex-col sm:flex-row gap-3.5 justify-center items-center pt-2">
              <Link to="/auth/sign-up" className="w-full sm:w-auto">
                <Button size="lg" className="w-full rounded-xl px-7 h-12 font-semibold gap-2 shadow-md shadow-primary/20">
                  Create Free Account <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link to="/auth/login?type=counsellor" className="w-full sm:w-auto">
                <Button
                  size="lg"
                  variant="outline"
                  className="w-full rounded-xl px-7 h-12 font-semibold border-primary/25 hover:bg-primary/10"
                >
                  I&apos;m a Licensed Counsellor
                </Button>
              </Link>
            </div>
          </motion.div>
        </SpotlightCard>
      </section>

      <AppFooter />
    </div>
  )
}
