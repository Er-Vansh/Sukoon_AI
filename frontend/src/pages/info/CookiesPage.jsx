import { AppHeader } from "@/components/app-header"
import { AppFooter } from "@/components/app-footer"

export default function CookiesPage() {
  const cookieTypes = [
    {
      title: "Essential auth & session cookies",
      purpose: "Strictly necessary",
      description:
        "Required to authenticate your account and refresh Supabase auth sessions on page load. Without these, you cannot log in or access dashboard utilities safely.",
    },
    {
      title: "Theme & localization settings",
      purpose: "Preferences",
      description:
        "We use local browser storage to persist your preferred color mode (system, light, or dark) and language translation context.",
    },
    {
      title: "Anonymous trial tracker",
      purpose: "Functionality",
      description:
        "For visitors who have not signed in, we store a localStorage counter (`sukoon_anon_chat_count`) to manage the 3-message free trial limit.",
    },
  ]

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <AppHeader />

      <main className="flex-1 container mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 max-w-3xl space-y-10">
        <header className="space-y-3 border-b border-border pb-8">
          <p className="text-xs font-mono uppercase tracking-[0.18em] text-muted-foreground">Legal</p>
          <h1 className="font-serif text-3xl md:text-5xl font-normal tracking-tight text-foreground">Cookie policy</h1>
          <p className="text-base text-muted-foreground leading-relaxed">
            How we use cookies and local browser storage to keep your sessions secure and your preferences intact.
          </p>
        </header>

        <section className="space-y-2">
          <h2 className="text-base font-medium text-foreground">What are cookies?</h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Cookies and local browser storage are small text files saved on your device when you browse websites. They
            allow web applications to keep you signed in, remember theme preferences, and protect your account state.
          </p>
        </section>

        <div className="divide-y divide-border border-y border-border">
          {cookieTypes.map((cookie, index) => (
            <section key={index} className="py-7 grid sm:grid-cols-12 gap-3 sm:gap-6">
              <div className="sm:col-span-4 space-y-1">
                <span className="text-xs font-mono uppercase tracking-wider text-primary block">{cookie.purpose}</span>
                <h3 className="font-medium text-base text-foreground">{cookie.title}</h3>
              </div>
              <p className="sm:col-span-8 text-sm text-muted-foreground leading-relaxed">{cookie.description}</p>
            </section>
          ))}
        </div>
      </main>

      <AppFooter />
    </div>
  )
}
