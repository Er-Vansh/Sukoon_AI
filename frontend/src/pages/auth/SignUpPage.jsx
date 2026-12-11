import { createClient } from "@/lib/supabase"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { Link, useNavigate } from "react-router-dom"
import { useState } from "react"
import { Brain, ArrowLeft } from "lucide-react"

export default function SignUpPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [fullName, setFullName] = useState("")
  const [phone, setPhone] = useState("")
  const [specialization, setSpecialization] = useState("")
  const [bio, setBio] = useState("")
  const [error, setError] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [userType, setUserType] = useState("patient")
  const navigate = useNavigate()

  const handleSignUp = async (e) => {
    e.preventDefault()
    const supabase = createClient()
    setIsLoading(true)
    setError(null)

    try {
      const metadata = {
        full_name: fullName,
        user_type: userType,
      }

      if (userType === "counsellor") {
        metadata.specialization = specialization
        metadata.bio = bio
      }

      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo:
            import.meta.env.VITE_DEV_SUPABASE_REDIRECT_URL ||
            `${window.location.origin}/${userType === "counsellor" ? "counsellor" : "dashboard"}`,
          data: metadata,
        },
      })

      if (signUpError) throw signUpError

      if (data.user?.id) {
        const { error: profileError } = await supabase.from("profiles").upsert({
          id: data.user.id,
          full_name: fullName,
          email,
          phone,
          user_type: userType,
        })

        if (profileError) throw profileError

        if (userType === "counsellor") {
          const { error: counsellorProfileError } = await supabase.from("counsellor_profiles").upsert({
            id: data.user.id,
            specialization,
            bio,
          })

          if (counsellorProfileError) throw counsellorProfileError
        }
      }

      navigate("/auth/sign-up-success")
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen w-full items-center justify-center p-6 bg-background">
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
            <h1 className="font-serif text-2xl font-normal text-foreground">Create account</h1>
            <p className="text-sm text-muted-foreground">Join SukoonAI to begin your wellness routine</p>
          </div>

          <Tabs defaultValue="patient" className="w-full" onValueChange={setUserType}>
            <TabsList className="grid w-full grid-cols-2 mb-6">
              <TabsTrigger value="patient">Patient</TabsTrigger>
              <TabsTrigger value="counsellor">Counsellor</TabsTrigger>
            </TabsList>

            <TabsContent value="patient">
              <form onSubmit={handleSignUp}>
                <div className="flex flex-col gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="fullName">Full name</Label>
                    <Input
                      id="fullName"
                      type="text"
                      placeholder="Your name"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="bg-background"
                    />
                  </div>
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
                    <Label htmlFor="phone">Phone (optional)</Label>
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="+91 98765 43210"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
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
                    {isLoading ? "Creating account..." : "Create account"}
                  </Button>
                </div>
              </form>
            </TabsContent>

            <TabsContent value="counsellor">
              <form onSubmit={handleSignUp}>
                <div className="flex flex-col gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="counsellorFullName">Full name</Label>
                    <Input
                      id="counsellorFullName"
                      type="text"
                      placeholder="Dr. Jane Smith"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="bg-background"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="counsellorEmail">Email</Label>
                    <Input
                      id="counsellorEmail"
                      type="email"
                      placeholder="counsellor@example.com"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="bg-background"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="specialization">Specialization</Label>
                    <Input
                      id="specialization"
                      type="text"
                      placeholder="Cognitive Behavioral Therapy"
                      required
                      value={specialization}
                      onChange={(e) => setSpecialization(e.target.value)}
                      className="bg-background"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="bio">Bio</Label>
                    <Textarea
                      id="bio"
                      placeholder="Tell patients about your background and approach..."
                      required
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      rows={3}
                      className="bg-background"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="counsellorPassword">Password</Label>
                    <Input
                      id="counsellorPassword"
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="bg-background"
                    />
                  </div>
                  {error && <p className="text-sm text-destructive">{error}</p>}
                  <Button type="submit" className="w-full" disabled={isLoading}>
                    {isLoading ? "Creating account..." : "Create counsellor account"}
                  </Button>
                </div>
              </form>
            </TabsContent>
          </Tabs>

          <div className="pt-4 border-t border-border text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link to="/auth/login" className="underline underline-offset-4 text-primary hover:text-primary/80">
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
