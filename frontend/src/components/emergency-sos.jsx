import { useState, useEffect } from "react"
import { AlertCircle, Phone, Heart, Wind } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"

export function EmergencySOS() {
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    const handleOpenEmergency = () => setIsOpen(true)
    window.addEventListener("open-emergency-sos", handleOpenEmergency)
    return () => window.removeEventListener("open-emergency-sos", handleOpenEmergency)
  }, [])

  const helplines = [
    { name: "Kiran (National)", number: "1800-599-0019", desc: "Mental Health Helpline (Govt)" },
    { name: "iCall (TISS)", number: "9152987821", desc: "Professional counselling support" },
    { name: "Vandrevala Foundation", number: "9999666555", desc: "24/7 Crisis Support" },
    { name: "NIMHANS", number: "080-46110007", desc: "Psychosocial Support Line" },
  ]

  return (
    <>
      <div className="fixed bottom-6 right-6 z-50">
        <Button
          onClick={() => setIsOpen(true)}
          size="icon"
          aria-label="Emergency SOS"
          title="Emergency Support"
          className="h-12 w-12 rounded-full bg-destructive hover:bg-destructive/90 shadow-md border-2 border-background"
        >
          <AlertCircle className="h-5 w-5 text-white" />
        </Button>
      </div>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-[460px] max-h-[85vh] overflow-y-auto border-border bg-card rounded-lg">
          <DialogHeader className="space-y-2 border-b border-border pb-4">
            <p className="text-xs font-mono uppercase tracking-[0.16em] text-destructive">Immediate support</p>
            <DialogTitle className="font-serif text-2xl font-normal text-foreground">Emergency helplines</DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground leading-relaxed">
              If you are in immediate danger or experiencing thoughts of self-harm, please reach out right now. You are
              not alone.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-5 py-2">
            <div className="divide-y divide-border border-y border-border">
              {helplines.map((helpline) => (
                <div key={helpline.name} className="py-3.5 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <h4 className="font-medium text-foreground text-sm">{helpline.name}</h4>
                    <p className="text-xs text-muted-foreground">{helpline.desc}</p>
                    <p className="text-base font-mono font-medium text-primary mt-0.5 tabular-nums">
                      {helpline.number}
                    </p>
                  </div>
                  <Button variant="outline" size="sm" asChild className="gap-1.5 shrink-0">
                    <a href={`tel:${helpline.number.replace(/-/g, "")}`}>
                      <Phone className="h-3.5 w-3.5" />
                      Call
                    </a>
                  </Button>
                </div>
              ))}
            </div>

            <div className="space-y-2">
              <p className="text-xs font-mono uppercase tracking-wider text-muted-foreground">Quick grounding</p>
              <div className="grid grid-cols-2 gap-2">
                <Button variant="outline" className="gap-2 justify-start h-10 text-xs" onClick={() => setIsOpen(false)}>
                  <Wind className="h-4 w-4 text-primary" />
                  <span>Breathe now</span>
                </Button>
                <Button variant="outline" className="gap-2 justify-start h-10 text-xs" asChild>
                  <a href="https://www.psychologytoday.com/in/counsellors" target="_blank" rel="noopener noreferrer">
                    <Heart className="h-4 w-4 text-destructive" />
                    <span>Find help nearby</span>
                  </a>
                </Button>
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-2 border-t border-border">
            <Button variant="ghost" size="sm" className="text-muted-foreground text-xs" onClick={() => setIsOpen(false)}>
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
