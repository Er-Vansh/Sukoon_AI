import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase"
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts"
import { Loader2, Activity } from "lucide-react"

const moodLabels = {
  0: { label: "Down", emoji: "😔", color: "#64748b" },
  1: { label: "Content", emoji: "😊", color: "#10b981" },
  2: { label: "Peaceful", emoji: "😌", color: "#06b6d4" },
  3: { label: "Happy", emoji: "🤗", color: "#f59e0b" },
  4: { label: "Excited", emoji: "✨", color: "#6366f1" },
}

export function MoodAnalytics({ userId }) {
  const [data, setData] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function loadMoodHistory() {
      const supabase = createClient()
      const { data: moodData } = await supabase
        .from("mood_entries")
        .select("id, mood_value, created_at")
        .eq("user_id", userId)
        .order("created_at", { ascending: true })

      if (moodData) {
        setData(moodData)
      }
      setIsLoading(false)
    }

    if (userId) {
      loadMoodHistory()
    }
  }, [userId])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16 border border-border rounded-xl bg-card">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    )
  }

  if (data.length === 0) {
    return (
      <div className="p-8 text-center border border-dashed border-border rounded-xl bg-secondary/20">
        <Activity className="h-8 w-8 mx-auto text-muted-foreground/40 mb-3" />
        <p className="text-sm text-foreground font-medium">No mood check-ins recorded yet</p>
        <p className="text-xs text-muted-foreground mt-1">
          Log your mood daily to track emotional trends over time.
        </p>
      </div>
    )
  }

  const chartData = data.map((entry) => {
    const date = new Date(entry.created_at)
    return {
      date: date.toLocaleDateString(undefined, { month: "short", day: "numeric" }),
      time: date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      mood: entry.mood_value,
      fullDate: entry.created_at,
    }
  })

  const avgMood = (data.reduce((acc, curr) => acc + curr.mood_value, 0) / data.length).toFixed(1)
  const avgMoodIndex = Math.min(4, Math.max(0, Math.round(Number(avgMood))))

  const yAxisTicks = [0, 1, 2, 3, 4]
  const tickFormatter = (val) => {
    const info = moodLabels[val]
    return info ? `${info.emoji} ${info.label}` : ""
  }

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const dataItem = payload[0].payload
      const moodInfo = moodLabels[dataItem.mood] || moodLabels[2]
      return (
        <div className="rounded-xl border border-border bg-card p-3 shadow-lg space-y-1 text-xs">
          <div className="text-muted-foreground font-mono border-b border-border pb-1">
            {dataItem.date} · {dataItem.time}
          </div>
          <div className="flex items-center gap-2 pt-0.5">
            <span className="text-base">{moodInfo.emoji}</span>
            <span className="font-semibold text-foreground">{moodInfo.label}</span>
            <span className="text-muted-foreground font-mono">({dataItem.mood}/4)</span>
          </div>
        </div>
      )
    }
    return null
  }

  return (
    <div className="border border-border rounded-xl bg-background/50 p-5 sm:p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-border">
        <div>
          <h3 className="font-poppins text-lg font-semibold text-foreground">Mood Trend</h3>
          <p className="text-xs text-muted-foreground mt-0.5">Emotional pattern across recent check-ins</p>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-muted-foreground tabular-nums">
          <span className="inline-flex items-center gap-1.5 text-foreground font-semibold">
            <span>{moodLabels[avgMoodIndex]?.emoji}</span>
            Avg {avgMood} / 4
          </span>
          <span>{data.length} check-ins</span>
        </div>
      </div>

      <div className="h-[260px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 10, right: 12, left: 5, bottom: 10 }}>
            <defs>
              <linearGradient id="moodGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.32} />
                <stop offset="95%" stopColor="var(--primary)" stopOpacity={0.0} />
              </linearGradient>
            </defs>

            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" strokeOpacity={0.6} />

            <XAxis
              dataKey="date"
              tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
              axisLine={false}
              tickLine={false}
              dy={8}
            />

            <YAxis
              domain={[0, 4]}
              ticks={yAxisTicks}
              tickFormatter={tickFormatter}
              tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
              axisLine={false}
              tickLine={false}
              width={86}
            />

            <Tooltip content={<CustomTooltip />} />

            <Area
              type="monotone"
              dataKey="mood"
              stroke="var(--primary)"
              strokeWidth={2.5}
              fillOpacity={1}
              fill="url(#moodGradient)"
              dot={{ r: 4, fill: "var(--primary)", stroke: "var(--card)", strokeWidth: 2 }}
              activeDot={{ r: 6.5, fill: "var(--primary)", stroke: "var(--background)", strokeWidth: 2 }}
              animationDuration={900}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
