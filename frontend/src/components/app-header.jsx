import { useState, useEffect } from "react"
import { Link, useNavigate, useLocation } from "react-router-dom"
import { Brain, Menu, LogOut } from "lucide-react"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { ThemeToggle } from "@/components/theme-toggle"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { createBrowserClient } from "@/lib/supabase"

export function AppHeader({ user: initialUser }) {
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [user, setUser] = useState(initialUser || null)
  const [isLoading, setIsLoading] = useState(true)
  const navigate = useNavigate()
  const location = useLocation()
  const supabase = createBrowserClient()

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 12)
    window.addEventListener("scroll", handleScroll, { passive: true })
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  useEffect(() => {
    const fetchUser = async () => {
      const {
        data: { user: authUser },
      } = await supabase.auth.getUser()

      if (authUser) {
        const { data: profile } = await supabase.from("profiles").select("user_type").eq("id", authUser.id).single()
        setUser({
          id: authUser.id,
          email: authUser.email,
          user_type: profile?.user_type,
        })
      } else {
        setUser(null)
      }
      setIsLoading(false)
    }

    fetchUser()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        fetchUser()
      } else {
        setUser(null)
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  const showNavLinks = !user || user.user_type !== "counsellor"

  const navLinks = user
    ? [
        { href: "/dashboard", label: "Dashboard" },
        { href: "/chat", label: "AI Therapy" },
        { href: "/journal", label: "Journal" },
        { href: "/counsellors", label: "Counsellors" },
        { href: "/contact", label: "Contact" },
      ]
    : [
        { href: "/#features", label: "Explore Care" },
        { href: "/journal", label: "Journal" },
        { href: "/counsellors", label: "Find Counsellor" },
        { href: "/help", label: "Help" },
        { href: "/contact", label: "Contact" },
      ]

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    navigate("/")
  }

  return (
    <header
      className={`sticky top-0 z-50 w-full border-b transition-all duration-300 ${
        isScrolled
          ? "border-border bg-background/95 backdrop-blur-md shadow-xs"
          : "border-border/50 bg-background/85 backdrop-blur-sm"
      }`}
    >
      <div className="container mx-auto px-4 sm:px-6 max-w-6xl">
        <div className="flex h-16 items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5 group">
            <motion.div
              whileHover={{ rotate: 8, scale: 1.06 }}
              transition={{ type: "spring", stiffness: 320, damping: 18 }}
              className="h-9 w-9 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center"
            >
              <Brain className="h-5 w-5 text-primary" />
            </motion.div>
            <span className="font-poppins text-xl font-bold tracking-tight text-foreground">
              Sukoon<span className="text-primary">AI</span>
            </span>
          </Link>

          {showNavLinks && (
            <nav className="hidden md:flex items-center gap-7">
              {navLinks.map((link) => {
                const isActive = location.pathname === link.href
                if (link.href === "/chat") {
                  return (
                    <button
                      key={link.href}
                      type="button"
                      onClick={() => window.dispatchEvent(new CustomEvent("open-ai-chat"))}
                      className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors relative py-1 cursor-pointer"
                    >
                      {link.label}
                    </button>
                  )
                }
                return (
                  <Link
                    key={link.href}
                    to={link.href}
                    className={`text-sm font-medium transition-colors relative py-1 ${
                      isActive ? "text-primary font-semibold" : "text-muted-foreground hover:text-primary"
                    }`}
                  >
                    {link.label}
                    {isActive && (
                      <motion.span
                        layoutId="headerNavUnderline"
                        className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-primary rounded-full"
                      />
                    )}
                  </Link>
                )
              })}
            </nav>
          )}

          <div className="flex items-center gap-2">
            <ThemeToggle />

            {!isLoading && (
              <>
                {user ? (
                  user.user_type === "counsellor" ? (
                    <Button
                      onClick={handleSignOut}
                      variant="ghost"
                      size="sm"
                      className="hidden md:inline-flex gap-2 text-muted-foreground hover:text-destructive"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign out
                    </Button>
                  ) : (
                    <Link to="/dashboard" className="hidden md:inline-flex">
                      <Button size="sm" variant="outline" className="border-primary/25 hover:bg-primary/10">
                        Dashboard
                      </Button>
                    </Link>
                  )
                ) : (
                  <div className="hidden md:flex items-center gap-2">
                    <Link to="/auth/login">
                      <Button variant="ghost" size="sm">
                        Sign in
                      </Button>
                    </Link>
                    <Link to="/auth/sign-up">
                      <Button size="sm" className="shadow-xs">
                        Get started
                      </Button>
                    </Link>
                  </div>
                )}
              </>
            )}

            <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
              <SheetTrigger asChild className="md:hidden">
                <Button variant="ghost" size="icon" aria-label="Open menu">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[80%] sm:w-80">
                <SheetHeader className="sr-only">
                  <SheetTitle>Navigation Menu</SheetTitle>
                </SheetHeader>
                <div className="flex flex-col gap-1 mt-8">
                  {showNavLinks &&
                    navLinks.map((link) => {
                      if (link.href === "/chat") {
                        return (
                          <button
                            key={link.href}
                            type="button"
                            className="w-full text-left px-3 py-2.5 text-base font-medium text-foreground hover:bg-secondary rounded-lg"
                            onClick={() => {
                              setIsMobileMenuOpen(false)
                              window.dispatchEvent(new CustomEvent("open-ai-chat"))
                            }}
                          >
                            {link.label}
                          </button>
                        )
                      }
                      return (
                        <Link
                          key={link.href}
                          to={link.href}
                          onClick={() => setIsMobileMenuOpen(false)}
                          className="w-full px-3 py-2.5 text-base font-medium text-foreground hover:bg-secondary rounded-lg"
                        >
                          {link.label}
                        </Link>
                      )
                    })}
                  <div className="border-t border-border my-3" />
                  {user ? (
                    <Button
                      onClick={() => {
                        handleSignOut()
                        setIsMobileMenuOpen(false)
                      }}
                      variant="outline"
                      className="w-full gap-2"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign out
                    </Button>
                  ) : (
                    <div className="flex flex-col gap-2">
                      <Link to="/auth/login" onClick={() => setIsMobileMenuOpen(false)}>
                        <Button variant="outline" className="w-full">
                          Sign in
                        </Button>
                      </Link>
                      <Link to="/auth/sign-up" onClick={() => setIsMobileMenuOpen(false)}>
                        <Button className="w-full">Get started</Button>
                      </Link>
                    </div>
                  )}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  )
}
