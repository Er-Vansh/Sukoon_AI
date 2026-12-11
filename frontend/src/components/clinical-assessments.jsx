import { useState } from "react"
import { CheckCircle2 } from "lucide-react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"

const GAD7_QUESTIONS = [
  "Feeling nervous, anxious, or on edge",
  "Not being able to stop or control worrying",
  "Worrying too much about different things",
  "Trouble relaxing",
  "Being so restless that it's hard to sit still",
  "Becoming easily annoyed or irritable",
  "Feeling afraid as if something awful might happen",
]

const PHQ9_QUESTIONS = [
  "Little interest or pleasure in doing things",
  "Feeling down, depressed, or hopeless",
  "Trouble falling or staying asleep, or sleeping too much",
  "Feeling tired or having little energy",
  "Poor appetite or overeating",
  "Feeling bad about yourself — or that you are a failure",
  "Trouble concentrating on things, such as reading or TV",
  "Moving or speaking so slowly that other people noticed",
  "Thoughts that you would be better off dead or hurting yourself",
]

const OPTIONS = [
  { label: "Not at all", value: 0 },
  { label: "Several days", value: 1 },
  { label: "More than half days", value: 2 },
  { label: "Nearly every day", value: 3 },
]

export function ClinicalAssessments() {
  const [gadScores, setGadScores] = useState(Array(7).fill(0))
  const [phqScores, setPhqScores] = useState(Array(9).fill(0))
  const [savedStatus, setSavedStatus] = useState(null)

  const gadTotal = gadScores.reduce((a, b) => a + b, 0)
  const phqTotal = phqScores.reduce((a, b) => a + b, 0)

  const getGadSeverity = (score) => {
    if (score <= 4) return { label: "Minimal anxiety", dot: "bg-emerald-500" }
    if (score <= 9) return { label: "Mild anxiety", dot: "bg-amber-500" }
    if (score <= 14) return { label: "Moderate anxiety", dot: "bg-orange-500" }
    return { label: "Severe anxiety", dot: "bg-red-500" }
  }

  const getPhqSeverity = (score) => {
    if (score <= 4) return { label: "Minimal depression", dot: "bg-emerald-500" }
    if (score <= 9) return { label: "Mild depression", dot: "bg-amber-500" }
    if (score <= 14) return { label: "Moderate depression", dot: "bg-orange-500" }
    if (score <= 19) return { label: "Moderately severe", dot: "bg-red-500" }
    return { label: "Severe depression", dot: "bg-red-600" }
  }

  const handleSave = (type, score) => {
    setSavedStatus(`${type} score (${score}) saved to patient record.`)
    setTimeout(() => setSavedStatus(null), 3000)
  }

  const gadSev = getGadSeverity(gadTotal)
  const phqSev = getPhqSeverity(phqTotal)

  return (
    <div className="border border-border rounded-lg bg-card overflow-hidden">
      <div className="border-b border-border p-5 sm:p-6">
        <h3 className="font-serif text-xl font-normal text-foreground">Clinical assessment scoring</h3>
        <p className="text-xs text-muted-foreground mt-0.5">
          Standardized GAD-7 anxiety and PHQ-9 depression screening scales.
        </p>
      </div>

      <div className="p-5 sm:p-6">
        {savedStatus && (
          <div className="mb-5 p-3 rounded-md bg-emerald-500/8 border border-emerald-500/30 text-xs font-medium text-emerald-700 dark:text-emerald-400 flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" /> {savedStatus}
          </div>
        )}

        <Tabs defaultValue="gad7" className="space-y-6">
          <TabsList className="max-w-xs">
            <TabsTrigger value="gad7" className="text-xs">
              GAD-7 (Anxiety)
            </TabsTrigger>
            <TabsTrigger value="phq9" className="text-xs">
              PHQ-9 (Depression)
            </TabsTrigger>
          </TabsList>

          <TabsContent value="gad7" className="space-y-5">
            <div className="flex items-center justify-between p-4 rounded-md bg-muted/30 border border-border">
              <div>
                <span className="text-xs font-mono uppercase tracking-wider text-muted-foreground">Total GAD-7 score</span>
                <div className="text-2xl font-mono text-foreground tabular-nums">{gadTotal} / 21</div>
              </div>
              <span className="inline-flex items-center gap-2 text-xs font-medium text-foreground border border-border rounded-sm px-2.5 py-1 bg-background">
                <span className={`h-2 w-2 rounded-full ${gadSev.dot}`} />
                {gadSev.label}
              </span>
            </div>

            <div className="divide-y divide-border border-y border-border">
              {GAD7_QUESTIONS.map((q, idx) => (
                <div key={idx} className="py-4 space-y-2.5">
                  <p className="text-sm text-foreground">
                    <span className="font-mono text-xs text-muted-foreground mr-2">{idx + 1}.</span>
                    {q}
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                    {OPTIONS.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => {
                          const updated = [...gadScores]
                          updated[idx] = opt.value
                          setGadScores(updated)
                        }}
                        className={`p-2 rounded-md text-xs border transition-colors ${
                          gadScores[idx] === opt.value
                            ? "bg-primary text-primary-foreground border-primary font-medium"
                            : "bg-background hover:bg-muted/40 border-border text-muted-foreground"
                        }`}
                      >
                        {opt.label} ({opt.value})
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <Button onClick={() => handleSave("GAD-7", gadTotal)} className="w-full text-xs gap-2">
              <CheckCircle2 className="h-4 w-4" /> Save GAD-7 score to chart
            </Button>
          </TabsContent>

          <TabsContent value="phq9" className="space-y-5">
            <div className="flex items-center justify-between p-4 rounded-md bg-muted/30 border border-border">
              <div>
                <span className="text-xs font-mono uppercase tracking-wider text-muted-foreground">Total PHQ-9 score</span>
                <div className="text-2xl font-mono text-foreground tabular-nums">{phqTotal} / 27</div>
              </div>
              <span className="inline-flex items-center gap-2 text-xs font-medium text-foreground border border-border rounded-sm px-2.5 py-1 bg-background">
                <span className={`h-2 w-2 rounded-full ${phqSev.dot}`} />
                {phqSev.label}
              </span>
            </div>

            <div className="divide-y divide-border border-y border-border">
              {PHQ9_QUESTIONS.map((q, idx) => (
                <div key={idx} className="py-4 space-y-2.5">
                  <p className="text-sm text-foreground">
                    <span className="font-mono text-xs text-muted-foreground mr-2">{idx + 1}.</span>
                    {q}
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                    {OPTIONS.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => {
                          const updated = [...phqScores]
                          updated[idx] = opt.value
                          setPhqScores(updated)
                        }}
                        className={`p-2 rounded-md text-xs border transition-colors ${
                          phqScores[idx] === opt.value
                            ? "bg-primary text-primary-foreground border-primary font-medium"
                            : "bg-background hover:bg-muted/40 border-border text-muted-foreground"
                        }`}
                      >
                        {opt.label} ({opt.value})
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <Button onClick={() => handleSave("PHQ-9", phqTotal)} className="w-full text-xs gap-2">
              <CheckCircle2 className="h-4 w-4" /> Save PHQ-9 score to chart
            </Button>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
