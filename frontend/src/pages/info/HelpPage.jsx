import { useState } from "react"
import { AppHeader } from "@/components/app-header"
import { AppFooter } from "@/components/app-footer"
import { Input } from "@/components/ui/input"
import { ChevronDown, Search } from "lucide-react"

const faqs = [
  {
    category: "general",
    question: "What is SukoonAI?",
    answer:
      "SukoonAI is an integrated mental wellness companion platform. We combine 24/7 empathetic AI therapy support with a marketplace of licensed professional counsellors whom you can browse, request consultations, and attend video sessions with.",
  },
  {
    category: "ai-chat",
    question: "How does the AI Companion work?",
    answer:
      "Dr. Emily Hartman, our AI companion, is a warm and experienced digital psychologist. She uses advanced language models trained on therapeutic guidance to chat with you, listen to your concerns, normalize your feelings, and suggest wellness activities. If you are not logged in, you can try 3 free trial messages before signing up.",
  },
  {
    category: "privacy",
    question: "Is my chat history private and secure?",
    answer:
      "Absolutely. Privacy is our top priority. All chat sessions, messages, and counsellor requests are securely encrypted. We do not sell or share your conversational records with third parties. Anonymous trial chats are held entirely in-memory and are not logged.",
  },
  {
    category: "counselling",
    question: "How do I book an appointment with a counsellor?",
    answer:
      "First, sign up or log in as a Patient. Go to 'Find Counsellors' to browse profiles, credentials, ratings, and specializations. Click 'View profile & book' on any counsellor, complete the consultation form with your concerns and preferred date, and submit. The counsellor will review and schedule your session with a meeting link.",
  },
  {
    category: "general",
    question: "Is SukoonAI a replacement for clinical therapy?",
    answer:
      "No. Our AI companion provides immediate emotional attunement, grounding exercises, and wellness games, but it is not a medical device or a replacement for clinical therapy. If you are in immediate danger or self-harm crisis, please use our Emergency SOS button to access safety hotlines.",
  },
  {
    category: "counselling",
    question: "How do counsellors manage requests?",
    answer:
      "Counsellors have access to a dedicated Counsellor Dashboard. They can view incoming consultation requests, accept them by specifying a scheduled date, duration, platform (like Jitsi, Zoom, or Google Meet), meeting link, and notes. The patient receives a notification and can join directly from their dashboard.",
  },
]

export default function HelpPage() {
  const [search, setSearch] = useState("")
  const [openIndex, setOpenIndex] = useState(0)

  const filteredFaqs = faqs.filter(
    (faq) =>
      faq.question.toLowerCase().includes(search.toLowerCase()) ||
      faq.answer.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <AppHeader />

      <main className="flex-1 container mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 max-w-4xl space-y-12">
        <header className="space-y-3 border-b border-border pb-8">
          <p className="text-xs font-mono uppercase tracking-[0.18em] text-muted-foreground">Support &amp; documentation</p>
          <h1 className="font-serif text-3xl md:text-5xl font-normal tracking-tight text-foreground">Help center</h1>
          <p className="text-base text-muted-foreground max-w-xl leading-relaxed">
            Answers to common questions about the AI companion, counsellor consultations, and how your data is protected.
          </p>
        </header>

        <div className="relative max-w-lg">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search help articles..."
            className="pl-10 h-11 text-sm bg-card"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 border-y border-border py-8">
          <div className="space-y-1.5">
            <p className="text-xs font-mono text-primary">01</p>
            <h2 className="font-medium text-sm text-foreground">AI companion</h2>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Learn how to interact with Dr. Emily Hartman and use guided breathing &amp; grounding tools.
            </p>
          </div>
          <div className="space-y-1.5">
            <p className="text-xs font-mono text-primary">02</p>
            <h2 className="font-medium text-sm text-foreground">Counselling</h2>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Read about browsing verified counsellors, booking sessions, and joining video rooms.
            </p>
          </div>
          <div className="space-y-1.5">
            <p className="text-xs font-mono text-primary">03</p>
            <h2 className="font-medium text-sm text-foreground">Privacy &amp; trial</h2>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Understand encryption, row-level security, and our 3-message anonymous trial.
            </p>
          </div>
        </div>

        <section className="space-y-4">
          <h2 className="font-serif text-2xl font-normal text-foreground">Frequently asked questions</h2>
          {filteredFaqs.length > 0 ? (
            <div className="divide-y divide-border border-y border-border">
              {filteredFaqs.map((faq, index) => {
                const isOpen = openIndex === index
                return (
                  <div key={index}>
                    <button
                      type="button"
                      className="w-full text-left py-5 flex justify-between items-center gap-4 hover:text-primary transition-colors"
                      onClick={() => setOpenIndex(isOpen ? null : index)}
                    >
                      <span className="font-medium text-sm md:text-base text-foreground">{faq.question}</span>
                      <ChevronDown
                        className={`h-4 w-4 text-muted-foreground shrink-0 transition-transform duration-200 ${
                          isOpen ? "rotate-180 text-foreground" : ""
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="pb-5 pr-8 text-sm text-muted-foreground leading-relaxed">{faq.answer}</div>
                    )}
                  </div>
                )
              })}
            </div>
          ) : (
            <p className="py-8 text-sm text-muted-foreground border-y border-border">
              No help articles found matching &quot;{search}&quot;.
            </p>
          )}
        </section>
      </main>

      <AppFooter />
    </div>
  )
}
