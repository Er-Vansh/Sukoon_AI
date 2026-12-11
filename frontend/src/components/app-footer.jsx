import { Link } from "react-router-dom"
import { Brain, Mail, Phone } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { FeedbackDialog } from "@/components/feedback-dialog"

export function AppFooter() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="border-t border-border bg-secondary/20 mt-auto">
      <div className="container mx-auto px-4 sm:px-6 max-w-6xl py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12">
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center">
                <Brain className="h-4 w-4 text-primary" />
              </div>
              <span className="font-poppins text-xl font-bold tracking-tight text-foreground">
                Sukoon<span className="text-primary">AI</span>
              </span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-xs">
              Compassionate mental wellness support blending 24/7 AI therapy guidance with licensed human counsellors.
            </p>
            <div className="space-y-1.5 pt-1 text-xs text-muted-foreground">
              <div className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-primary shrink-0" />
                <span>support@SukoonAI.com</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 text-primary shrink-0" />
                <span>1-800-Sukoon-AI</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground">Explore</h3>
            <ul className="space-y-2">
              {[
                { href: "/#features", label: "Interactive Care" },
                { href: "/counsellors", label: "Counsellors" },
                { href: "/journal", label: "Mindfulness Journal" },
                { href: "/chat", label: "AI Therapy" },
              ].map((link) => (
                <li key={link.href}>
                  {link.href === "/chat" ? (
                    <button
                      type="button"
                      onClick={() => window.dispatchEvent(new CustomEvent("open-ai-chat"))}
                      className="text-sm text-muted-foreground hover:text-primary transition-colors text-left cursor-pointer"
                    >
                      {link.label}
                    </button>
                  ) : (
                    <Link to={link.href} className="text-sm text-muted-foreground hover:text-primary transition-colors">
                      {link.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground">Support</h3>
            <ul className="space-y-2">
              {[
                { href: "/help", label: "Help Center" },
                { href: "/privacy", label: "Privacy Policy" },
                { href: "/terms", label: "Terms of Service" },
                { href: "/contact", label: "Contact Us" },
              ].map((link) => (
                <li key={link.href}>
                  <Link to={link.href} className="text-sm text-muted-foreground hover:text-primary transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-4 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground">Gentle Reminders</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Receive weekly mindfulness reflections, breathing guides, and new counsellor availability updates.
            </p>
            <div className="flex gap-2">
              <Input placeholder="you@example.com" type="email" className="flex-1 bg-background" />
              <Button size="sm" variant="outline" className="border-primary/25 hover:bg-primary/10">
                Subscribe
              </Button>
            </div>
          </div>
        </div>

        <div className="border-t border-border pt-6 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-muted-foreground">
          <p>© {currentYear} SukoonAI. Dedicated to mental peace and well-being.</p>
          <div className="flex flex-wrap items-center gap-5">
            <FeedbackDialog />
            <Link to="/accessibility" className="hover:text-primary transition-colors">
              Accessibility
            </Link>
            <Link to="/sitemap" className="hover:text-primary transition-colors">
              Sitemap
            </Link>
            <Link to="/cookies" className="hover:text-primary transition-colors">
              Cookies
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
