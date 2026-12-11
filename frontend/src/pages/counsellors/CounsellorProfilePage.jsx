import { useEffect, useState } from "react"
import { useParams, useNavigate, Link } from "react-router-dom"
import { motion } from "framer-motion"
import { createClient } from "@/lib/supabase"
import { apiFetch } from "@/lib/api"
import { Star, ArrowLeft, Award, BookOpen, Loader2 } from "lucide-react"
import { BookingForm } from "@/components/booking-form"
import NotFoundPage from "@/pages/NotFoundPage"
import { AppHeader } from "@/components/app-header"
import { AppFooter } from "@/components/app-footer"
import { SpotlightCard } from "@/components/reactbits/SpotlightCard"
import { useDocumentSeo } from "@/components/seo-manager"

export default function CounsellorProfilePage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [counsellor, setCounsellor] = useState(null)
  const [reviews, setReviews] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [notFoundState, setNotFoundState] = useState(false)

  const seoProfile = counsellor?.counsellor_profiles?.[0]
  useDocumentSeo(
    counsellor
      ? {
          title: `${counsellor.full_name}${seoProfile?.specialization ? ` — ${seoProfile.specialization}` : ""} | SukoonAI`,
          description:
            seoProfile?.bio?.slice(0, 155) ||
            `Book a confidential 1-on-1 video consultation with ${counsellor.full_name} on SukoonAI.`,
          canonicalPath: `/counsellors/${id}`,
          jsonLd: {
            "@context": "https://schema.org",
            "@type": "Person",
            name: counsellor.full_name,
            jobTitle: seoProfile?.specialization || "Licensed Mental Health Counsellor",
            description: seoProfile?.bio || undefined,
            ...(seoProfile?.rating
              ? {
                  aggregateRating: {
                    "@type": "AggregateRating",
                    ratingValue: seoProfile.rating,
                    reviewCount: Math.max(reviews.length, 1),
                  },
                }
              : {}),
          },
        }
      : null
  )

  useEffect(() => {
    async function loadProfile() {
      const supabase = createClient()
      const {
        data: { user: currentUser },
      } = await supabase.auth.getUser()

      if (!currentUser) {
        navigate("/auth/login")
        return
      }
      setUser(currentUser)

      try {
        const res = await apiFetch(`/api/counsellors/${id}`)
        if (res.ok) {
          const json = await res.json()
          setCounsellor(json.counsellor)
          setReviews(json.reviews || [])
          setIsLoading(false)
          return
        } else if (res.status === 404) {
          setNotFoundState(true)
          setIsLoading(false)
          return
        }
      } catch (_err) {
        // Fallback to direct Supabase query if Express server is unavailable
      }

      const { data: counsellorData } = await supabase
        .from("profiles")
        .select("*, counsellor_profiles(*)")
        .eq("id", id)
        .eq("user_type", "counsellor")
        .single()

      if (!counsellorData) {
        setNotFoundState(true)
        setIsLoading(false)
        return
      }

      const { data: reviewData } = await supabase
        .from("counsellor_reviews")
        .select("*, profiles!counsellor_reviews_patient_id_fkey(full_name)")
        .eq("counsellor_id", id)
        .order("created_at", { ascending: false })

      setCounsellor(counsellorData)
      setReviews(reviewData || [])
      setIsLoading(false)
    }

    loadProfile()
  }, [id, navigate])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-primary" />
      </div>
    )
  }

  if (notFoundState || !counsellor) {
    return <NotFoundPage />
  }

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
    <div className="min-h-screen bg-background flex flex-col">
      <AppHeader />

      <main className="flex-1 container mx-auto px-4 sm:px-6 lg:px-8 py-10 max-w-5xl">
        <Link
          to="/counsellors"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary transition-colors mb-8"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to directory
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="grid lg:grid-cols-12 gap-8 items-start"
        >
          <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
            <SpotlightCard spotlightColor="rgba(99, 102, 241, 0.14)" className="p-6 space-y-5">
              <div className="flex items-center gap-4">
                <div className="h-16 w-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center font-poppins font-bold text-xl text-primary shrink-0">
                  {initials}
                </div>
                <div className="min-w-0">
                  <h1 className="font-poppins text-xl font-bold text-foreground leading-tight">
                    {counsellor.full_name}
                  </h1>
                  {counsellorProfile?.specialization && (
                    <p className="text-xs font-medium text-primary mt-1">{counsellorProfile.specialization}</p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 text-xs text-muted-foreground pt-1">
                <span
                  className={`h-2 w-2 rounded-full ${isAvailable ? "bg-emerald-500 animate-pulse" : "bg-muted-foreground/50"}`}
                />
                <span className="capitalize font-medium">{status}</span>
              </div>

              <dl className="divide-y divide-border border-t border-border text-sm">
                <div className="py-3 flex items-center justify-between">
                  <dt className="flex items-center gap-2 text-muted-foreground">
                    <Star className="h-4 w-4 text-amber-500 fill-amber-500" />
                    Rating
                  </dt>
                  <dd className="font-mono font-semibold tabular-nums">
                    {counsellorProfile?.rating?.toFixed(1) || "New"}
                  </dd>
                </div>

                <div className="py-3 flex items-center justify-between">
                  <dt className="flex items-center gap-2 text-muted-foreground">
                    <BookOpen className="h-4 w-4 text-primary" />
                    Sessions
                  </dt>
                  <dd className="font-mono font-semibold tabular-nums">{counsellorProfile?.total_sessions || 0}</dd>
                </div>

                {counsellorProfile?.years_of_experience && (
                  <div className="py-3 flex items-center justify-between">
                    <dt className="flex items-center gap-2 text-muted-foreground">
                      <Award className="h-4 w-4 text-primary" />
                      Experience
                    </dt>
                    <dd className="font-mono font-semibold tabular-nums">
                      {counsellorProfile.years_of_experience} yrs
                    </dd>
                  </div>
                )}
              </dl>

              {counsellorProfile?.license_number && (
                <p className="text-xs font-mono text-muted-foreground pt-2 border-t border-border">
                  License: {counsellorProfile.license_number}
                </p>
              )}
            </SpotlightCard>
          </aside>

          <div className="lg:col-span-8 space-y-8">
            <section className="rounded-2xl border border-border bg-card p-6 space-y-2.5 shadow-xs">
              <h2 className="font-poppins text-lg font-semibold text-foreground">About</h2>
              {counsellorProfile?.bio ? (
                <p className="text-muted-foreground leading-relaxed text-sm sm:text-[15px]">{counsellorProfile.bio}</p>
              ) : (
                <p className="text-muted-foreground italic text-sm">No bio available.</p>
              )}
            </section>

            <section className="rounded-2xl border border-primary/20 bg-card p-6 space-y-4 shadow-sm">
              <div>
                <h2 className="font-poppins text-xl font-semibold text-foreground">Request a Consultation</h2>
                <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                  Fill out the form below to schedule a private video session with {counsellor.full_name}.
                </p>
              </div>
              <BookingForm counsellorId={counsellor.id} patientId={user.id} />
            </section>

            <section className="rounded-2xl border border-border bg-card p-6 space-y-4 shadow-xs">
              <div className="flex items-baseline justify-between border-b border-border pb-3">
                <h2 className="font-poppins text-xl font-semibold text-foreground">Patient Reviews</h2>
                <span className="text-xs font-mono text-muted-foreground">{reviews.length} total</span>
              </div>

              {reviews && reviews.length > 0 ? (
                <div className="divide-y divide-border">
                  {reviews.map((review) => (
                    <div key={review.id} className="py-4 first:pt-1 last:pb-0 space-y-2">
                      <div className="flex items-center justify-between gap-4">
                        <p className="font-semibold text-sm text-foreground">
                          {review.profiles?.full_name || "Anonymous Patient"}
                        </p>
                        <div className="flex items-center gap-0.5">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                              key={star}
                              className={`h-3.5 w-3.5 ${star <= review.rating ? "fill-amber-500 text-amber-500" : "text-muted"}`}
                            />
                          ))}
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground leading-relaxed break-words">
                        {review.review_text || "No written review provided."}
                      </p>
                      <p className="text-xs font-mono text-muted-foreground/70">
                        {new Date(review.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground italic text-sm py-2">No reviews yet.</p>
              )}
            </section>
          </div>
        </motion.div>
      </main>

      <AppFooter />
    </div>
  )
}
