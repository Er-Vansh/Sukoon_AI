import { AppHeader } from "@/components/app-header"
import { AppFooter } from "@/components/app-footer"
import { ArrowUpRight } from "lucide-react"
import { Link } from "react-router-dom"

export default function SitemapPage() {
  const groups = [
    {
      title: "Main navigation",
      links: [
        { href: "/", label: "Home" },
        { href: "/counsellors", label: "Find counsellors" },
        { href: "/journal", label: "Mindfulness journal" },
        { href: "/chat", label: "AI companion chat" },
        { href: "/contact", label: "Contact us" },
      ],
    },
    {
      title: "Accounts & portals",
      links: [
        { href: "/auth/login", label: "Sign in" },
        { href: "/auth/sign-up", label: "Create account" },
        { href: "/dashboard", label: "Patient dashboard" },
        { href: "/dashboard/mood-history", label: "Mood history" },
        { href: "/counsellor/dashboard", label: "Counsellor dashboard" },
      ],
    },
    {
      title: "Help & support",
      links: [{ href: "/help", label: "Help center & FAQs" }],
    },
    {
      title: "Legal & compliance",
      links: [
        { href: "/privacy", label: "Privacy policy" },
        { href: "/terms", label: "Terms of service" },
        { href: "/accessibility", label: "Accessibility statement" },
        { href: "/cookies", label: "Cookie policy" },
      ],
    },
  ]

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <AppHeader />

      <main className="flex-1 container mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 max-w-4xl space-y-12">
        <header className="space-y-3 border-b border-border pb-8">
          <p className="text-xs font-mono uppercase tracking-[0.18em] text-muted-foreground">Index</p>
          <h1 className="font-serif text-3xl md:text-5xl font-normal tracking-tight text-foreground">Sitemap</h1>
          <p className="text-base text-muted-foreground leading-relaxed">
            Every public page, portal, and support document available on SukoonAI.
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10">
          {groups.map((group, index) => (
            <section key={index} className="space-y-3">
              <h2 className="text-xs font-mono uppercase tracking-[0.16em] text-muted-foreground pb-2 border-b border-border">
                {group.title}
              </h2>

              <ul className="divide-y divide-border/60">
                {group.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      to={link.href}
                      className="py-3 text-sm text-foreground hover:text-primary transition-colors flex items-center justify-between group"
                    >
                      <span>{link.label}</span>
                      <span className="text-xs text-muted-foreground font-mono group-hover:text-primary transition-colors flex items-center gap-1">
                        {link.href}
                        <ArrowUpRight className="h-3.5 w-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </main>

      <AppFooter />
    </div>
  )
}
