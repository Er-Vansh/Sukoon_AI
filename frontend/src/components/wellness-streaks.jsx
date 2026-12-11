import { useState } from "react"
import { motion } from "framer-motion"
import { Flame, Award, Heart, Sparkles, CheckCircle, Trophy } from "lucide-react"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import { ConfettiBurst } from "@/components/confetti-burst"
import { SpotlightCard } from "@/components/reactbits/SpotlightCard"
import { updateActivity } from "@/lib/gamification"

export function WellnessStreaks({ userId, stats, onStreakUpdated }) {
  const [showConfetti, setShowConfetti] = useState(false)
  const [isUpdating, setIsUpdating] = useState(false)

  const today = new Date().toISOString().split("T")[0]
  const streakDays = stats?.current_streak ?? 0
  const checkedInToday = stats?.last_activity_date === today

  const handleCheckIn = async () => {
    if (checkedInToday || isUpdating || !userId) return
    setIsUpdating(true)

    try {
      const updated = await updateActivity(userId, 10)
      if (updated) {
        setShowConfetti(true)
        if (onStreakUpdated) {
          onStreakUpdated(updated)
        }
      }
    } catch (err) {
      console.error("Error claiming daily streak:", err)
    } finally {
      setIsUpdating(false)
    }
  }

  const BADGES = [
    {
      id: "first_step",
      title: "First Step",
      desc: "Completed your 1st wellness check-in",
      icon: Heart,
      requiredStreak: 1,
      unlocked: streakDays >= 1,
    },
    {
      id: "3_day_zen",
      title: "3-Day Rhythm",
      desc: "Maintained a 3-day mindfulness streak",
      icon: Sparkles,
      requiredStreak: 3,
      unlocked: streakDays >= 3,
    },
    {
      id: "7_day_master",
      title: "Weekly Steadiness",
      desc: "Completed a full 7-day streak",
      icon: Flame,
      requiredStreak: 7,
      unlocked: streakDays >= 7,
    },
    {
      id: "gratitude_scholar",
      title: "Reflective Habit",
      desc: "Logged 14 days of check-ins",
      icon: Trophy,
      requiredStreak: 14,
      unlocked: streakDays >= 14,
    },
  ]

  const nextBadge = BADGES.find((b) => !b.unlocked) || BADGES[BADGES.length - 1]
  const progressPercent = Math.min(100, Math.round((streakDays / nextBadge.requiredStreak) * 100))

  return (
    <SpotlightCard spotlightColor="rgba(99, 102, 241, 0.12)" className="p-6 space-y-6">
      <ConfettiBurst trigger={showConfetti} onComplete={() => setShowConfetti(false)} />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <h3 className="font-poppins text-xl font-semibold text-foreground">{streakDays} Day Wellness Streak</h3>
            <span
              className={`text-xs font-medium px-2.5 py-0.5 rounded-md border ${
                checkedInToday
                  ? "border-primary/30 text-primary bg-primary/10"
                  : "border-border text-muted-foreground bg-secondary/60"
              }`}
            >
              {checkedInToday ? "Claimed today" : "Ready to claim"}
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            Check in daily to nurture your mindfulness habit and unlock milestones.
          </p>
        </div>

        <Button
          onClick={handleCheckIn}
          disabled={checkedInToday || isUpdating || !userId}
          variant={checkedInToday ? "outline" : "default"}
          size="sm"
          className="gap-2 shrink-0 rounded-xl"
        >
          <CheckCircle className="h-4 w-4" />
          {checkedInToday ? "Checked in today" : isUpdating ? "Claiming..." : "Claim daily check-in (+10 pts)"}
        </Button>
      </div>

      <div className="space-y-2 border-t border-border pt-4">
        <div className="flex justify-between text-xs">
          <span className="text-muted-foreground">
            Next milestone: <span className="text-foreground font-semibold">{nextBadge.title}</span>
          </span>
          <span className="font-mono text-primary font-medium">
            {streakDays} / {nextBadge.requiredStreak} days ({progressPercent}%)
          </span>
        </div>
        <Progress value={progressPercent} className="h-2 rounded-full bg-secondary" />
      </div>

      <div className="space-y-3 pt-1">
        <div className="flex items-center justify-between text-xs">
          <span className="uppercase tracking-wider text-muted-foreground font-semibold flex items-center gap-1.5">
            <Award className="h-3.5 w-3.5 text-primary" /> Wellness Milestones
          </span>
          <span className="font-mono text-muted-foreground">
            {BADGES.filter((b) => b.unlocked).length} of {BADGES.length} unlocked
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {BADGES.map((badge) => {
            const BIcon = badge.icon
            return (
              <motion.div
                key={badge.id}
                whileHover={badge.unlocked ? { y: -2 } : undefined}
                className={`p-3.5 rounded-xl border flex flex-col justify-between space-y-2.5 transition-all ${
                  badge.unlocked
                    ? "bg-primary/5 border-primary/25 text-foreground"
                    : "bg-secondary/25 border-border/60 opacity-65"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div
                    className={`h-8 w-8 rounded-lg flex items-center justify-center ${
                      badge.unlocked ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground"
                    }`}
                  >
                    <BIcon className="h-4 w-4" />
                  </div>
                  <span className="font-mono text-[10px] text-muted-foreground">
                    {badge.unlocked ? "Unlocked" : `${badge.requiredStreak}d`}
                  </span>
                </div>
                <div>
                  <h5 className="font-semibold text-xs text-foreground">{badge.title}</h5>
                  <p className="text-[11px] text-muted-foreground leading-snug mt-0.5">{badge.desc}</p>
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>
    </SpotlightCard>
  )
}
