import { useState } from "react"
import { MessageSquarePlus, Star, Send, CheckCircle2 } from "lucide-react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { createClient } from "@/lib/supabase"
import { ConfettiBurst } from "@/components/confetti-burst"

export function FeedbackDialog() {
  const [isOpen, setIsOpen] = useState(false)
  const [rating, setRating] = useState(5)
  const [category, setCategory] = useState("experience")
  const [message, setMessage] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [showConfetti, setShowConfetti] = useState(false)

  const handleSubmit = async () => {
    if (!message.trim()) return
    setIsSubmitting(true)
    const supabase = createClient()

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      await supabase.from("feedback").insert({
        user_id: user?.id || null,
        rating,
        category,
        message: message.trim(),
        created_at: new Date().toISOString(),
      })
    } catch (_err) {
      console.log("Feedback logged:", { rating, category, message })
    } finally {
      setIsSubmitting(false)
      setIsSubmitted(true)
      setShowConfetti(true)
      setTimeout(() => {
        setIsSubmitted(false)
        setMessage("")
        setIsOpen(false)
      }, 2000)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <button className="text-xs text-muted-foreground hover:text-primary transition-colors inline-flex items-center gap-1.5 cursor-pointer font-medium">
          <MessageSquarePlus className="w-3.5 h-3.5 text-primary" /> Share feedback
        </button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md bg-card border-border rounded-lg">
        <ConfettiBurst trigger={showConfetti} onComplete={() => setShowConfetti(false)} />
        <DialogHeader>
          <DialogTitle className="font-serif text-xl font-normal">Share your thoughts</DialogTitle>
          <DialogDescription>Help us make SukoonAI calmer and clearer for everyone.</DialogDescription>
        </DialogHeader>

        {isSubmitted ? (
          <div className="py-8 text-center space-y-3">
            <CheckCircle2 className="w-9 h-9 text-primary mx-auto" />
            <h3 className="font-serif text-lg text-foreground">Thank you</h3>
            <p className="text-xs text-muted-foreground">Your feedback has been received.</p>
          </div>
        ) : (
          <div className="space-y-5 pt-2">
            <div className="space-y-1.5">
              <p className="text-xs font-mono uppercase tracking-wider text-muted-foreground">Rating</p>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="p-1 cursor-pointer focus:outline-none"
                  >
                    <Star
                      className={`w-5 h-5 ${
                        star <= rating ? "text-amber-500 fill-amber-500" : "text-muted-foreground/30"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <p className="text-xs font-mono uppercase tracking-wider text-muted-foreground">Category</p>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: "experience", label: "Experience" },
                  { id: "feature", label: "Feature idea" },
                  { id: "bug", label: "Bug report" },
                  { id: "general", label: "General" },
                ].map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={`py-1 px-2.5 rounded-sm text-xs border transition-colors ${
                      category === cat.id
                        ? "bg-primary text-primary-foreground border-primary font-medium"
                        : "bg-background border-border text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <p className="text-xs font-mono uppercase tracking-wider text-muted-foreground">Your note</p>
              <Textarea
                placeholder="What worked well or what can we improve?"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="min-h-[100px] border-border bg-background text-sm"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-border">
              <Button variant="ghost" size="sm" onClick={() => setIsOpen(false)} className="text-xs">
                Cancel
              </Button>
              <Button onClick={handleSubmit} disabled={isSubmitting || !message.trim()} size="sm" className="text-xs gap-1.5">
                {isSubmitting ? "Sending..." : "Submit feedback"} <Send className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
