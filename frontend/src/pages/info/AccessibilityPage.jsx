import { Link } from "react-router-dom"
import { AppHeader } from "@/components/app-header"
import { AppFooter } from "@/components/app-footer"

export default function AccessibilityPage() {
  const complianceItems = [
    {
      num: "01",
      title: "Contrast & visual semantics",
      description:
        "Our warm Sage Cream light palette and dark charcoal palette are tuned to satisfy WCAG 2.1 AA contrast ratios. We use semantic HTML headings, landmarks, and descriptive labels for screen-readers and low-vision users.",
    },
    {
      num: "02",
      title: "Screen reader adaptability",
      description:
        "Interactive buttons, dialogs, tabs, and inputs are built with Radix UI primitives and explicit ARIA attributes so assistive technologies announce state changes accurately.",
    },
    {
      num: "03",
      title: "Keyboard navigation",
      description:
        "You can navigate through dashboards, counsellor listings, wellness exercises, and chat windows using standard keyboard shortcuts (Tab, Enter, Escape, Space) without keyboard traps.",
    },
  ]

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <AppHeader />

      <main className="flex-1 container mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 max-w-3xl space-y-10">
        <header className="space-y-3 border-b border-border pb-8">
          <p className="text-xs font-mono uppercase tracking-[0.18em] text-muted-foreground">Inclusion</p>
          <h1 className="font-serif text-3xl md:text-5xl font-normal tracking-tight text-foreground">
            Accessibility statement
          </h1>
          <p className="text-base text-muted-foreground leading-relaxed">
            Our commitment to making mental wellness support and counselling tools usable by everyone.
          </p>
        </header>

        <section className="space-y-2">
          <h2 className="text-base font-medium text-foreground">Standards commitment</h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            SukoonAI is actively developed and tested to align with the Web Content Accessibility Guidelines (WCAG) 2.1
            Level AA specifications.
          </p>
        </section>

        <div className="divide-y divide-border border-y border-border">
          {complianceItems.map((item) => (
            <section key={item.num} className="py-7 grid sm:grid-cols-12 gap-3 sm:gap-6">
              <div className="sm:col-span-4 space-y-1">
                <span className="text-xs font-mono text-primary block">{item.num}</span>
                <h3 className="font-medium text-base text-foreground">{item.title}</h3>
              </div>
              <p className="sm:col-span-8 text-sm text-muted-foreground leading-relaxed">{item.description}</p>
            </section>
          ))}
        </div>

        <aside className="border-l-2 border-primary pl-5 py-1 space-y-1">
          <h3 className="text-sm font-medium text-foreground">Help us improve</h3>
          <p className="text-sm text-muted-foreground leading-relaxed">
            If you run into any accessibility barriers while booking sessions, tracking moods, or chatting, please let us
            know via our{" "}
            <Link to="/contact" className="underline underline-offset-4 text-primary hover:text-primary/80">
              contact page
            </Link>
            .
          </p>
        </aside>
      </main>

      <AppFooter />
    </div>
  )
}
