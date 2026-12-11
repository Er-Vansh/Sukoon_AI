import { AppHeader } from "@/components/app-header"
import { AppFooter } from "@/components/app-footer"

export default function TermsPage() {
  const provisions = [
    {
      num: "01",
      title: "Medical disclaimer & crisis alert",
      content:
        "SukoonAI's AI companion (Dr. Emily Hartman) is an emotional guidance system and wellness utility; she is NOT a qualified physician, psychologist, or medical provider. AI responses do not constitute medical advice or diagnosis. If you are experiencing thoughts of self-harm or a severe psychiatric crisis, please seek professional emergency care or access safety hotlines using our Emergency SOS button.",
    },
    {
      num: "02",
      title: "Marketplace engagement",
      content:
        "We provide a directory of licensed professional counsellors. The request, acceptance, and scheduling of appointments represent agreements exclusively between the patient and the counsellor. SukoonAI is not liable for counsellor diagnostic accuracy, consultation quality, or meeting availability.",
    },
    {
      num: "03",
      title: "User conduct guidelines",
      content:
        "You agree to provide true, accurate account registration data. Abuse, harassment, threatening behavior, or spam directed at professional counsellors or other users will lead to immediate account termination and permanent blocking from the platform.",
    },
    {
      num: "04",
      title: "Limitations of liability",
      content:
        "To the maximum extent permitted by law, SukoonAI and its developers (CodeTitans) shall not be liable for any direct, indirect, incidental, or consequential damages resulting from the use or inability to use our AI chat widgets, database integrations, or consultation networks.",
    },
  ]

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <AppHeader />

      <main className="flex-1 container mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 max-w-3xl space-y-10">
        <header className="space-y-3 border-b border-border pb-8">
          <p className="text-xs font-mono uppercase tracking-[0.18em] text-muted-foreground">Legal</p>
          <h1 className="font-serif text-3xl md:text-5xl font-normal tracking-tight text-foreground">
            Terms of service
          </h1>
          <p className="text-base text-muted-foreground leading-relaxed">
            Guidelines, clinical disclaimers, and responsibilities for using SukoonAI.
          </p>
        </header>

        <section className="border-l-2 border-border pl-5 py-1 space-y-1">
          <h2 className="text-sm font-medium text-foreground">Agreement to terms</h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            By accessing SukoonAI, you represent that you are at least 18 years of age (or have explicit parental/guardian
            consent) and agree to be bound by these terms. If you do not agree, please stop using our services.
          </p>
        </section>

        <div className="divide-y divide-border border-y border-border">
          {provisions.map((prov) => (
            <section key={prov.num} className="py-7 grid sm:grid-cols-12 gap-3 sm:gap-6">
              <div className="sm:col-span-4 space-y-1">
                <span className="text-xs font-mono text-primary block">{prov.num}</span>
                <h2 className="font-medium text-base text-foreground">{prov.title}</h2>
              </div>
              <p className="sm:col-span-8 text-sm text-muted-foreground leading-relaxed">{prov.content}</p>
            </section>
          ))}
        </div>
      </main>

      <AppFooter />
    </div>
  )
}
