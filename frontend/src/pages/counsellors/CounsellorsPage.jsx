import { useEffect, useState } from "react"
import { useNavigate, Link } from "react-router-dom"
import { motion } from "framer-motion"
import { createClient } from "@/lib/supabase"
import { apiFetch } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Star, ArrowLeft, ArrowUpRight, User, Brain } from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"
import { AppHeader } from "@/components/app-header"
import { AppFooter } from "@/components/app-footer"
import { SpotlightCard } from "@/components/reactbits/SpotlightCard"

export default function CounsellorsPage() {
  const [counsellors, setCounsellors] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    async function loadData() {
      const supabase = createClient()
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser()
        if (!user) {
          navigate("/auth/login")
          return
        }

        try {
          const res = await apiFetch("/api/counsellors")
          if (res.ok) {
            const json = await res.json()
            if (Array.isArray(json.counsellors)) {
              setCounsellors(json.counsellors)
              setIsLoading(false)
              return
            }
          }
        } catch (_err) {
          // Fall back to direct Supabase query if Express server is unreachable
        }

        const [{ data: typedCounsellors }, { data: counsellorProfileRows }] = await Promise.all([
          supabase
            .from("profiles")
            .select("*, counsellor_profiles(*)")
            .eq("user_type", "counsellor")
            .order("created_at", { ascending: false }),
          supabase.from("counsellor_profiles").select("id"),
        ])

        const profileIdsFromCounsellorProfiles = (counsellorProfileRows || []).map((row) => row.id)
        const missingIds = profileIdsFromCounsellorProfiles.filter(
          (id) => !(typedCounsellors || []).some((counsellor) => counsellor.id === id)
        )

        let additionalCounsellors = []
        if (missingIds.length > 0) {
          const { data } = await supabase.from("profiles").select("*, counsellor_profiles(*)").in("id", missingIds)
          additionalCounsellors = data || []
        }

        setCounsellors([...(typedCounsellors || []), ...additionalCounsellors])
      } catch (error) {
        console.error("Error loading counsellors:", error)
      } finally {
        setIsLoading(false)
      }
    }

    loadData()
  }, [navigate])

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <AppHeader />

      <div className="border-b border-border/80 bg-gradient-to-r from-primary/8 via-background to-teal-500/8">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-10 max-w-6xl">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary transition-colors mb-5"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to dashboard
          </Link>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-primary mb-2">
            <Brain className="h-4 w-4" /> Licensed Care Network
          </div>
          <h1 className="font-poppins text-3xl sm:text-4xl font-bold tracking-tight text-foreground mb-2">
            Find Your Counsellor
          </h1>
          <p className="text-muted-foreground max-w-2xl leading-relaxed">
            Connect with experienced, verified mental health professionals ready to support you through private video consultations.
          </p>
        </div>
      </div>

      <main className="flex-1 container mx-auto px-4 sm:px-6 lg:px-8 py-10 max-w-6xl">
        {isLoading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Skeleton key={i} className="h-[260px] w-full rounded-2xl" />
            ))}
          </div>
        ) : counsellors.length === 0 ? (
          <div className="py-16 border border-border rounded-2xl bg-card text-center">
            <User className="h-12 w-12 text-muted-foreground/40 mx-auto mb-3" />
            <p className="text-foreground font-semibold">No counsellors available at the moment</p>
            <p className="text-sm text-muted-foreground mt-1">Please check back shortly or reach out to our team.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {counsellors.map((counsellor, idx) => {
              const counsellorProfile = counsellor.counsellor_profiles?.[0]
              const status = counsellorProfile?.availability_status || "offline"
              const isAvailable = status === "available"
              const initials = (counsellor.full_name || "C")
                .split(" ")
                .map((p) => p[0])
                .join("")
                .slice(0, 2)
                .toUpperCase()

              return (
                <motion.div
                  key={counsellor.id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: Math.min(idx * 0.05, 0.3) }}
                >
                  <SpotlightCard spotlightColor="rgba(99, 102, 241, 0.14)" className="h-full p-6 flex flex-col justify-between gap-5">
                    <div className="space-y-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="h-12 w-12 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center font-poppins font-bold text-base text-primary shrink-0">
                          {initials}
                        </div>
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                          <span
                            className={`h-2 w-2 rounded-full ${isAvailable ? "bg-emerald-500 animate-pulse" : "bg-muted-foreground/50"}`}
                          />
                          <span className="capitalize">{status}</span>
                        </span>
                      </div>

                      <div>
                        <h2 className="font-poppins text-lg font-semibold text-foreground">{counsellor.full_name}</h2>
                        {counsellorProfile?.specialization && (
                          <p className="text-xs font-medium text-primary mt-0.5">{counsellorProfile.specialization}</p>
                        )}
                      </div>

                      {counsellorProfile?.bio && (
                        <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3">
                          {counsellorProfile.bio}
                        </p>
                      )}
                    </div>

                    <div className="space-y-4 pt-3 border-t border-border/70">
                      <div className="flex flex-wrap items-center justify-between text-xs text-muted-foreground tabular-nums">
                        <span className="inline-flex items-center gap-1 font-semibold text-foreground">
                          <Star className="h-3.5 w-3.5 text-amber-500 fill-amber-500" />
                          {counsellorProfile?.rating?.toFixed(1) || "New"}
                        </span>
                        <span>{counsellorProfile?.total_sessions || 0} sessions</span>
                        {counsellorProfile?.years_of_experience && (
                          <span>{counsellorProfile.years_of_experience} yrs exp</span>
                        )}
                      </div>

                      <Button asChild className="w-full rounded-xl gap-1.5">
                        <Link to={`/counsellors/${counsellor.id}`}>
                          View Profile &amp; Book
                          <ArrowUpRight className="h-4 w-4" />
                        </Link>
                      </Button>
                    </div>
                  </SpotlightCard>
                </motion.div>
              )
            })}
          </div>
        )}
      </main>

      <AppFooter />
    </div>
  )
}
