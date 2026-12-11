import React from "react"
import { Link } from "react-router-dom"
import { RefreshCw, Home, Heart } from "lucide-react"
import { Button } from "@/components/ui/button"

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, errorInfo) {
    console.error("SukoonAI Application Error:", error, errorInfo)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center p-6">
          <div className="max-w-md w-full bg-card border border-border p-8 rounded-lg space-y-6">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono uppercase tracking-[0.18em] text-muted-foreground">
                Unexpected error
              </span>
              <Heart className="w-5 h-5 text-primary" />
            </div>

            <div className="space-y-2">
              <h1 className="font-serif text-3xl font-normal tracking-tight text-foreground">Take a deep breath</h1>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Something unexpected occurred, but your peace of mind comes first. Let&apos;s get you back on track.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3 pt-2 border-t border-border">
              <Button onClick={() => window.location.reload()} className="w-full sm:w-auto gap-2">
                <RefreshCw className="w-4 h-4" /> Try again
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

    return this.props.children
  }
}
