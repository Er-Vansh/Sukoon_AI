import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { ChevronLeft, ChevronRight, Quote } from "lucide-react"

const TESTIMONIALS = [
  {
    id: 1,
    quote:
      "Having calm, thoughtful support available during late-night anxiety gave me space to breathe. When I felt ready, booking a video session with Dr. Ananya was effortless.",
    author: "Priya S.",
    role: "Working Professional",
    location: "Mumbai",
  },
  {
    id: 2,
    quote:
      "As a clinician, SukoonAI lets me manage client scheduling cleanly while giving my patients a grounded reflection space between our weekly sessions.",
    author: "Dr. Vikram Sethi",
    role: "Licensed Clinical Psychologist",
    location: "Delhi",
  },
  {
    id: 3,
    quote:
      "The daily emoji mood check-in, gratitude notes, and breathing exercises became part of my morning routine. Nothing feels harsh—just comforting and genuinely helpful.",
    author: "Aarav M.",
    role: "University Student",
    location: "Bengaluru",
  },
  {
    id: 4,
    quote:
      "I was hesitant to open up at first, but the gentle, unhurried questions helped me sort through grief at my own pace.",
    author: "Meera R.",
    role: "Graphic Designer",
    location: "Pune",
  },
]

export function TestimonialCarousel() {
  const [active, setActive] = useState(0)

  const handlePrev = () => {
    setActive((prev) => (prev === 0 ? TESTIMONIALS.length - 1 : prev - 1))
  }

  const handleNext = () => {
    setActive((prev) => (prev === TESTIMONIALS.length - 1 ? 0 : prev + 1))
  }

  const current = TESTIMONIALS[active]

  return (
    <section className="border-y border-border bg-primary/5 py-18 md:py-24">
      <div className="container mx-auto px-4 sm:px-6 max-w-4xl">
        <div className="flex items-center justify-between mb-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">Community Stories</p>
          <span className="font-mono text-xs text-muted-foreground">
            0{active + 1} / 0{TESTIMONIALS.length}
          </span>
        </div>

        <div className="rounded-2xl border border-primary/15 bg-card p-6 sm:p-10 shadow-sm relative overflow-hidden">
          <Quote className="h-8 w-8 text-primary/20 mb-4" />

          <div className="min-h-[150px] flex flex-col justify-between">
            <AnimatePresence mode="wait">
              <motion.div
                key={current.id}
                initial={{ opacity: 0, x: 14 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -14 }}
                transition={{ duration: 0.25 }}
                className="space-y-6"
              >
                <blockquote className="font-poppins text-xl sm:text-2xl font-medium leading-relaxed text-foreground">
                  &ldquo;{current.quote}&rdquo;
                </blockquote>

                <div className="flex items-center gap-3.5 pt-2">
                  <div className="h-10 w-10 rounded-full bg-primary/10 border border-primary/25 flex items-center justify-center font-poppins font-bold text-sm text-primary shrink-0">
                    {current.author.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">{current.author}</p>
                    <p className="text-xs text-muted-foreground">
                      {current.role} · {current.location}
                    </p>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="mt-8 pt-6 border-t border-border/80 flex items-center justify-between">
            <div className="flex items-center gap-2">
              {TESTIMONIALS.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActive(idx)}
                  aria-label={`View story ${idx + 1}`}
                  className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                    idx === active ? "w-7 bg-primary" : "w-2 bg-border hover:bg-primary/40"
                  }`}
                />
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous story"
                className="h-9 w-9 rounded-lg border border-border bg-background hover:bg-secondary flex items-center justify-center text-foreground transition-colors cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next story"
                className="h-9 w-9 rounded-lg border border-border bg-background hover:bg-secondary flex items-center justify-center text-foreground transition-colors cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
