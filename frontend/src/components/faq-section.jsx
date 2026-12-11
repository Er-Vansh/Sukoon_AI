import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"

const FAQS = [
  {
    question: "Is my conversation with the AI therapist private?",
    answer:
      "Yes. All chats, mood logs, and journal entries are protected by PostgreSQL Row Level Security (RLS) so only you can access your records. Anonymous trial chats stay strictly in your browser.",
  },
  {
    question: "How does SukoonAI complement traditional counselling?",
    answer:
      "SukoonAI offers 24/7 reflective grounding, mood tracking, and calm soundscapes between appointments. Whenever you want deeper human guidance, you can schedule 1-on-1 video sessions with licensed counsellors directly inside the platform.",
  },
  {
    question: "Is SukoonAI suitable for acute medical or crisis emergencies?",
    answer:
      "No. SukoonAI is designed for everyday emotional support and scheduled counselling, not emergency intervention. If you are in immediate danger or experiencing thoughts of self-harm, please use the Emergency Support button in the bottom corner to reach national helplines immediately.",
  },
  {
    question: "How do 1-on-1 video consultations work?",
    answer:
      "Browse our directory of verified counsellors, review their credentials and specialties, and submit a consultation request. Once accepted, your scheduled session link appears in your dashboard.",
  },
  {
    question: "What parts of SukoonAI are free to use?",
    answer:
      "AI therapy conversations, daily mood check-ins, mindfulness exercises, gratitude journaling, and ambient soundscapes are free. Licensed human counsellor sessions are arranged transparently with your selected therapist.",
  },
]

export function FaqSection() {
  return (
    <section className="container mx-auto px-4 sm:px-6 max-w-6xl py-16 md:py-24">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
        <div className="lg:col-span-4 space-y-4">
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">Support &amp; Safety</p>
          <h2 className="font-poppins text-3xl md:text-4xl font-bold tracking-tight text-foreground leading-tight">
            Common questions, answered clearly.
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Privacy standards, clinical boundaries, and how licensed counselling fits alongside daily care.
          </p>
          <div className="pt-2">
            <Button asChild variant="outline" size="sm" className="border-primary/25">
              <Link to="/help">Visit full Help Center</Link>
            </Button>
          </div>
        </div>

        <div className="lg:col-span-8">
          <Accordion type="single" collapsible className="w-full space-y-3">
            {FAQS.map((faq, idx) => (
              <AccordionItem
                key={idx}
                value={`item-${idx}`}
                className="border border-border rounded-xl bg-card px-5 py-1 shadow-xs"
              >
                <AccordionTrigger className="text-sm sm:text-base font-semibold text-foreground hover:no-underline py-4 text-left">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground text-sm leading-relaxed pb-4">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  )
}
