import { createClient } from "@/lib/supabase"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Link, useNavigate, useSearchParams } from "react-router-dom"
import { useEffect, useState, Suspense } from "react"
import { Brain, ArrowLeft } from "lucide-react"

function LoginForm() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const redirectTo = searchParams.get("redirectTo")

  const handleLogin = async (e) => {
    e.preventDefault()
    const supabase = createClient()
    setIsLoading(true)
    setError(null)

    try {
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (signInError) throw signInError

      const userTypeFromAuth = data.user?.user_metadata?.user_type
      const fullNameFromAuth = data.user?.user_metadata?.full_name
      const specializationFromAuth = data.user?.user_metadata?.specialization
      const bioFromAuth = data.user?.user_metadata?.bio
      const resolvedUserType = userTypeFromAuth === "counsellor" ? "counsellor" : "patient"

      const { error: profileSyncError } = await supabase.from("profiles").upsert({
        id: data.user.id,
        full_name: fullNameFromAuth || data.user.email?.split("@")[0] || "User",
        email: data.user.email || email,
        user_type: resolvedUserType,
      })
      if (profileSyncError) {
        console.error("[login] profile sync failed:", profileSyncError)
      }

      if (resolvedUserType === "counsellor") {
        const { error: counsellorProfileSyncError } = await supabase.from("counsellor_profiles").upsert({
          id: data.user.id,
          specialization:
            typeof specializationFromAuth === "string" && specializationFromAuth.trim().length > 0
              ? specializationFromAuth
              : "General Counselling",
          bio: typeof bioFromAuth === "string" ? bioFromAuth : "",
        })
        if (counsellorProfileSyncError) {
          console.error("[login] counsellor profile sync failed:", counsellorProfileSyncError)
        }
      }

      const { data: profile } = await supabase.from("profiles").select("user_type").eq("id", data.user.id).single()

      const userType = profile?.user_type || userTypeFromAuth

      if (redirectTo) {
        navigate(redirectTo)
      } else if (userType === "counsellor") {
        navigate("/counsellor/dashboard")
      } else {
        navigate("/dashboard")
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleLogin}>
      <div className="flex flex-col gap-5">
        <div className="grid gap-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            placeholder="you@example.com"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="bg-background"
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="bg-background"
          />
        </div>
        {error && <p className="text-sm text-destructive">{error}</p>}
        <Button type="submit" className="w-full" disabled={isLoading}>
          {isLoading ? "Signing in..." : "Sign in"}
        </Button>
      </div>
    </form>
  )
}

function LoginPageContent() {
  const [searchParams] = useSearchParams()
  const typeParam = searchParams.get("type")
  const [activeTab, setActiveTab] = useState(typeParam === "counsellor" ? "counsellor" : "patient")

  useEffect(() => {
    setActiveTab(typeParam === "counsellor" ? "counsellor" : "patient")
  }, [typeParam])

  return (
    <div className="flex min-h-screen w-full flex-col justify-center items-center p-6 bg-background">
      <div className="w-full max-w-md space-y-8">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 text-foreground hover:opacity-80 transition-opacity">
            <Brain className="h-6 w-6 text-primary" />
            <span className="font-serif text-xl">SukoonAI</span>
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Home
          </Link>
        </div>

        <div className="border border-border rounded-lg bg-card p-6 sm:p-8 space-y-6">
          <div className="space-y-1">
            <h1 className="font-serif text-2xl font-normal text-foreground">Welcome back</h1>
            <p className="text-sm text-muted-foreground">Sign in to access your workspace</p>
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-6">
              <TabsTrigger value="patient">Patient</TabsTrigger>
              <TabsTrigger value="counsellor">Counsellor</TabsTrigger>
            </TabsList>
            <TabsContent value="patient">
              <LoginForm />
            </TabsContent>
            <TabsContent value="counsellor">
              <LoginForm />
            </TabsContent>
          </Tabs>

          <div className="pt-4 border-t border-border text-center text-sm text-muted-foreground">
            Don&apos;t have an account?{" "}
            <Link to="/auth/sign-up" className="underline underline-offset-4 text-primary hover:text-primary/80">
              Sign up
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background flex items-center justify-center text-sm text-muted-foreground">Loading...</div>}>
      <LoginPageContent />
    </Suspense>
  )
}
