import { useState, useEffect } from "react"
import { Sparkles, Activity, Heart, Calendar } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"

const steps = [
  {
    title: "Welcome to SukoonAI",
    description: "Your calm, private space for everyday mental wellness. Here is a quick look at what you can use.",
    icon: Sparkles,
  },
  {
    title: "Track your mood",
    description:
      "Check in each day to observe your patterns over time. Grounding tools respond gently to how you feel in the moment.",
    icon: Activity,
  },
  {
    title: "Breathing & journaling",
    description:
      "Practice guided breathing, binaural soundscapes, and mindful gratitude journaling whenever you need to slow down.",
    icon: Heart,
  },
  {
    title: "Connect with a counsellor",
    description:
      "Browse verified professionals and request private in-app video sessions directly from your dashboard.",
    icon: Calendar,
  },
]

export function OnboardingTour() {
  const [isOpen, setIsOpen] = useState(false)
  const [currentStep, setCurrentStep] = useState(0)

  useEffect(() => {
    const hasSeenOnboarding = localStorage.getItem("sukoon_onboarding_completed")
    if (!hasSeenOnboarding) {
      setIsOpen(true)
    }
  }, [])

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep((prev) => prev + 1)
    } else {
      localStorage.setItem("sukoon_onboarding_completed", "true")
      setIsOpen(false)
    }
  }

  const handleSkip = () => {
    localStorage.setItem("sukoon_onboarding_completed", "true")
    setIsOpen(false)
  }

  const StepIcon = steps[currentStep].icon

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-[440px] bg-card border-border rounded-lg" showCloseButton={false}>
        <DialogHeader className="border-b border-border pb-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono uppercase tracking-[0.16em] text-muted-foreground">
              Orientation
            </span>
            <span className="text-xs font-mono text-muted-foreground tabular-nums">
              0{currentStep + 1} / 0{steps.length}
            </span>
          </div>
          <DialogTitle className="font-serif text-xl font-normal text-foreground pt-1">Getting started</DialogTitle>
        </DialogHeader>

        <div className="py-5 space-y-4">
          <div className="h-10 w-10 rounded-md border border-border bg-muted/40 flex items-center justify-center text-primary">
            <StepIcon className="h-5 w-5" />
          </div>
          <div className="space-y-1.5">
            <h3 className="font-medium text-base text-foreground">{steps[currentStep].title}</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">{steps[currentStep].description}</p>
          </div>
        </div>

        <div className="flex justify-between items-center pt-4 border-t border-border">
          <Button variant="ghost" size="sm" onClick={handleSkip} className="text-muted-foreground text-xs">
            Skip tour
          </Button>
          <Button size="sm" onClick={handleNext}>
            {currentStep === steps.length - 1 ? "Get started" : "Continue"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
