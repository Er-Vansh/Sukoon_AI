import { Brain, Mail } from "lucide-react"
import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"

export default function SignUpSuccessPage() {
  return (
    <div className="flex min-h-screen w-full items-center justify-center p-6 bg-background">
      <div className="w-full max-w-md space-y-8">
        <Link to="/" className="flex items-center justify-center gap-2 text-foreground">
          <Brain className="h-6 w-6 text-primary" />
          <span className="font-serif text-xl">SukoonAI</span>
        </Link>

        <div className="border border-border rounded-lg bg-card p-8 text-center space-y-5">
          <div className="h-12 w-12 rounded-lg border border-border bg-muted/40 flex items-center justify-center mx-auto">
            <Mail className="h-5 w-5 text-primary" />
          </div>

          <div className="space-y-1.5">
            <h1 className="font-serif text-2xl font-normal text-foreground">Check your email</h1>
            <p className="text-sm text-muted-foreground">We&apos;ve sent you a confirmation link</p>
          </div>

          <p className="text-sm text-muted-foreground leading-relaxed">
            You&apos;ve signed up for SukoonAI. Please open the verification link in your inbox before signing in.
          </p>

          <Button asChild className="w-full">
            <Link to="/auth/login">Go to sign in</Link>
          </Button>
        </div>
      </div>
    </div>
  )
}
