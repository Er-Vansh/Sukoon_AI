import { useState } from "react"
import { Plus, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

const PRESET_TASKS = [
  { title: "5-minute Box Breathing", freq: "Daily before sleep" },
  { title: "Gratitude Journal Reflection", freq: "3x per week" },
  { title: "5-4-3-2-1 Sensory Grounding", freq: "As needed during anxiety" },
  { title: "Binaural 432Hz Soundscape", freq: "15 mins daily" },
]

export function CarePlanAssigner({ patientName = "Patient" }) {
  const [tasks, setTasks] = useState([
    { id: "1", title: "5-minute Box Breathing", frequency: "Daily before sleep", status: "completed" },
    { id: "2", title: "Gratitude Journal Reflection", frequency: "3x per week", status: "assigned" },
  ])
  const [customTitle, setCustomTitle] = useState("")
  const [customFreq, setCustomFreq] = useState("Daily")

  const handleAddTask = (title, freq) => {
    if (!title.trim()) return
    const newTask = {
      id: Date.now().toString(),
      title: title.trim(),
      frequency: freq,
      status: "assigned",
    }
    setTasks([newTask, ...tasks])
    setCustomTitle("")
  }

  const handleRemoveTask = (id) => {
    setTasks(tasks.filter((t) => t.id !== id))
  }

  return (
    <div className="border border-border rounded-lg bg-card overflow-hidden">
      <div className="border-b border-border p-5 sm:p-6">
        <h3 className="font-serif text-xl font-normal text-foreground">Care plan &amp; homework</h3>
        <p className="text-xs text-muted-foreground mt-0.5">
          Assign therapeutic exercises to <strong className="font-medium text-foreground">{patientName}</strong>
        </p>
      </div>

      <div className="p-5 sm:p-6 space-y-6">
        <div className="space-y-2.5">
          <span className="text-xs font-mono uppercase tracking-wider text-muted-foreground block">
            Quick prescribe presets
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {PRESET_TASKS.map((preset, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleAddTask(preset.title, preset.freq)}
                className="p-3 rounded-md border border-border bg-background hover:border-primary/60 text-left transition-colors text-xs flex items-center justify-between group"
              >
                <div>
                  <div className="font-medium text-foreground">{preset.title}</div>
                  <div className="text-[11px] text-muted-foreground">{preset.freq}</div>
                </div>
                <Plus className="h-4 w-4 text-muted-foreground group-hover:text-primary shrink-0" />
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-2">
          <Input
            placeholder="Custom exercise title..."
            value={customTitle}
            onChange={(e) => setCustomTitle(e.target.value)}
            className="text-xs bg-background border-border flex-1"
          />
          <Input
            placeholder="Frequency (e.g. Daily)"
            value={customFreq}
            onChange={(e) => setCustomFreq(e.target.value)}
            className="text-xs bg-background border-border w-36 hidden sm:block"
          />
          <Button
            onClick={() => handleAddTask(customTitle, customFreq)}
            disabled={!customTitle.trim()}
            size="sm"
            className="gap-1 text-xs"
          >
            <Plus className="h-3.5 w-3.5" /> Add
          </Button>
        </div>

        <div className="space-y-3 pt-4 border-t border-border">
          <h4 className="text-xs font-mono uppercase tracking-wider text-muted-foreground">
            Assigned plan ({tasks.length})
          </h4>

          {tasks.length === 0 ? (
            <p className="text-xs text-muted-foreground italic">No homework exercises currently assigned.</p>
          ) : (
            <div className="divide-y divide-border border-y border-border">
              {tasks.map((task) => {
                const isDone = task.status === "completed"
                return (
                  <div key={task.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                    <div className="min-w-0">
                      <div className="font-medium text-foreground">{task.title}</div>
                      <div className="text-[11px] text-muted-foreground">{task.frequency}</div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
                        <span className={`h-1.5 w-1.5 rounded-full ${isDone ? "bg-emerald-500" : "bg-amber-500"}`} />
                        {isDone ? "Completed" : "Pending"}
                      </span>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-muted-foreground hover:text-destructive"
                        onClick={() => handleRemoveTask(task.id)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
