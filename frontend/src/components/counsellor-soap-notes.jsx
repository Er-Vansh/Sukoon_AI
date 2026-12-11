import { useState } from "react"
import { Sparkles, Save, Printer, CheckCircle2, Copy, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"

export function CounsellorSoapNotes({ patientName = "Patient" }) {
  const [subjective, setSubjective] = useState("")
  const [objective, setObjective] = useState("")
  const [assessment, setAssessment] = useState("")
  const [plan, setPlan] = useState("")
  const [copied, setCopied] = useState(false)
  const [saved, setSaved] = useState(false)

  const handleCopy = () => {
    const fullNote = `SOAP CLINICAL NOTE - ${patientName.toUpperCase()}\nDate: ${new Date().toLocaleDateString()}\n\n[SUBJECTIVE]\n${subjective}\n\n[OBJECTIVE]\n${objective}\n\n[ASSESSMENT]\n${assessment}\n\n[PLAN]\n${plan}`
    navigator.clipboard.writeText(fullNote)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleSave = () => {
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const handleAutoFillAI = () => {
    setSubjective(
      "Patient reports feeling anxious during work hours (Mood rating 2/5). Mentions sleep disturbance and racing thoughts."
    )
    setObjective(
      "Patient engaged attentively during session. Speech rate normal, affect anxious but responsive to grounding exercises."
    )
    setAssessment("Generalized Anxiety Symptoms triggered by workplace stress. Good prognosis with CBT techniques.")
    setPlan(
      "1. Practice 5-minute Box Breathing daily.\n2. Complete 3 Gratitude Journal entries before next session.\n3. Follow up session scheduled in 1 week."
    )
  }

  return (
    <div className="border border-border rounded-lg bg-card overflow-hidden">
      <div className="border-b border-border p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h3 className="font-serif text-xl font-normal text-foreground">Clinical SOAP notes</h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Structured documentation for <strong className="font-medium text-foreground">{patientName}</strong>
          </p>
        </div>

        <Button type="button" variant="outline" size="sm" onClick={handleAutoFillAI} className="gap-1.5 text-xs">
          <Sparkles className="h-3.5 w-3.5 text-primary" /> AI draft assistant
        </Button>
      </div>

      <div className="p-5 sm:p-6 space-y-6">
        <div className="border-l-2 border-primary pl-4 py-0.5 space-y-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-xs font-mono uppercase tracking-wider text-primary flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5" /> Pre-session brief
            </h4>
            <span className="text-[11px] font-mono text-muted-foreground">Risk: Low / Stable</span>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Patient check-ins show consistent 4-7-8 breathing activity. Recent conversation themes include work-life
            balance and mindfulness grounding.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-foreground flex items-center gap-1">
              <span className="text-primary font-mono">S</span>ubjective — reported feelings
            </label>
            <Textarea
              placeholder="e.g. Patient reports panic feelings during presentations..."
              value={subjective}
              onChange={(e) => setSubjective(e.target.value)}
              className="min-h-[110px] text-xs p-3 bg-background border-border resize-y"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-foreground flex items-center gap-1">
              <span className="text-primary font-mono">O</span>bjective — clinical observations
            </label>
            <Textarea
              placeholder="e.g. Patient appeared calm, cooperative, affect receptive..."
              value={objective}
              onChange={(e) => setObjective(e.target.value)}
              className="min-h-[110px] text-xs p-3 bg-background border-border resize-y"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-foreground flex items-center gap-1">
              <span className="text-primary font-mono">A</span>ssessment — clinical evaluation
            </label>
            <Textarea
              placeholder="e.g. Mild anxiety response, responding well to grounding..."
              value={assessment}
              onChange={(e) => setAssessment(e.target.value)}
              className="min-h-[110px] text-xs p-3 bg-background border-border resize-y"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-foreground flex items-center gap-1">
              <span className="text-primary font-mono">P</span>lan — treatment &amp; homework
            </label>
            <Textarea
              placeholder="e.g. Prescribed daily gratitude journal + follow up next Tuesday..."
              value={plan}
              onChange={(e) => setPlan(e.target.value)}
              className="min-h-[110px] text-xs p-3 bg-background border-border resize-y"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-4 border-t border-border">
          <Button variant="outline" size="sm" onClick={() => window.print()} className="gap-1.5 text-xs">
            <Printer className="h-3.5 w-3.5" /> Export PDF
          </Button>

          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleCopy} className="gap-1.5 text-xs">
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? "Copied" : "Copy note"}
            </Button>
            <Button size="sm" onClick={handleSave} className="gap-1.5 text-xs">
              {saved ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Save className="h-3.5 w-3.5" />}
              {saved ? "Saved" : "Save clinical note"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
