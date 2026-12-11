import { AppHeader } from "@/components/app-header"
import { AppFooter } from "@/components/app-footer"

export default function PrivacyPage() {
  const sections = [
    {
      num: "01",
      title: "Information security & encryption",
      content:
        "All communication inside SukoonAI is encrypted in transit and at rest. Chat sessions with our AI companion and consulting requests with professional counsellors are protected by Row Level Security (RLS) policies inside our PostgreSQL database, meaning your logs are accessible exclusively by you (and the respective counsellor if an appointment is booked).",
    },
    {
      num: "02",
      title: "Anonymous trial sessions",
      content:
        "We support anonymous chat sessions. If you communicate with the AI companion without logging in, the trial runs in-memory on your device (messages are stored in localStorage only) and no conversation logs are stored on our servers or databases. Once you register or sign in, you can opt to sync your chats to your account.",
    },
    {
      num: "03",
      title: "What data we collect",
      content:
        "We collect account details (name, email, phone number, and specialization for counsellors) when you register. During consultations, we log date/time, description, subject of consultations, and appointment links. We track completed wellness activities to calculate streak points and rewards. We do not harvest or sell mental health logs for advertising purposes.",
    },
    {
      num: "04",
      title: "Compliance & consent",
      content:
        "By using our website, you consent to this Privacy Policy. You can delete your chat sessions, gratitude journal entries, and mood history at any time from your patient dashboard, which removes the associated data from our operational databases.",
    },
  ]

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <AppHeader />

      <main className="flex-1 container mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 max-w-3xl space-y-10">
        <header className="space-y-3 border-b border-border pb-8">
          <p className="text-xs font-mono uppercase tracking-[0.18em] text-muted-foreground">Legal · Updated July 2026</p>
          <h1 className="font-serif text-3xl md:text-5xl font-normal tracking-tight text-foreground">Privacy policy</h1>
          <p className="text-base text-muted-foreground leading-relaxed">
            Your trust is our foundation. Below is how we secure your conversations, session details, and personal data.
          </p>
        </header>

        <p className="text-sm text-muted-foreground leading-relaxed">
          At SukoonAI (Version 1.2 — Built by CodeTitans), we recognize that emotional guidance and mental wellness
          require absolute discretion. We are committed to protecting your personal information and clinical consultation
          logs under strict compliance frameworks.
        </p>

        <div className="divide-y divide-border border-y border-border">
          {sections.map((section) => (
            <section key={section.num} className="py-7 grid sm:grid-cols-12 gap-3 sm:gap-6">
              <div className="sm:col-span-4 space-y-1">
                <span className="text-xs font-mono text-primary block">{section.num}</span>
                <h2 className="font-medium text-base text-foreground">{section.title}</h2>
              </div>
              <p className="sm:col-span-8 text-sm text-muted-foreground leading-relaxed">{section.content}</p>
            </section>
          ))}
        </div>

        <aside className="border-l-2 border-primary pl-5 py-1 space-y-2">
          <h3 className="text-sm font-medium text-foreground">Core privacy guarantees</h3>
          <ul className="list-disc pl-4 text-sm text-muted-foreground space-y-1 leading-relaxed">
            <li>No data sales: We never exchange mental health profiles with advertisers or aggregators.</li>
            <li>Right to erasure: Users can purge mood records and gratitude journals directly.</li>
            <li>Supabase RLS enabled: Access checks are enforced at the PostgreSQL row level.</li>
          </ul>
        </aside>
      </main>

      <AppFooter />
    </div>
  )
}
