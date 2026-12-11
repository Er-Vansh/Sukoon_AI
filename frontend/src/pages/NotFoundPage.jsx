import { Compass, Home, LayoutDashboard } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Link } from "react-router-dom"

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center p-6">
      <div className="max-w-md w-full border border-border bg-card p-8 rounded-lg space-y-6">
        <div className="flex items-center justify-between">
          <span className="text-xs font-mono uppercase tracking-[0.18em] text-muted-foreground">Error 404</span>
          <Compass className="w-5 h-5 text-primary" />
        </div>

        <div className="space-y-2">
          <h1 className="font-serif text-3xl font-normal tracking-tight text-foreground">Page not found</h1>
          <p className="text-sm text-muted-foreground leading-relaxed">
            The page you are looking for doesn&apos;t exist or has been moved. Let&apos;s guide you back.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-3 pt-2 border-t border-border">
          <Button asChild className="w-full sm:w-auto gap-2">
            <Link to="/dashboard">
              <LayoutDashboard className="w-4 h-4" /> Dashboard
            </Link>
          </Button>
          <Button asChild variant="outline" className="w-full sm:w-auto gap-2">
            <Link to="/">
              <Home className="w-4 h-4" /> Home
            </Link>
          </Button>
        </div>
      </div>
    </div>
  )
}
