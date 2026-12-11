import { useEffect, useState } from "react"
import { useParams, useNavigate, Link } from "react-router-dom"
import { createClient } from "@/lib/supabase"
import { apiFetch } from "@/lib/api"
import { AcceptRequestForm } from "@/components/accept-request-form"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowLeft, Loader2 } from "lucide-react"
import NotFoundPage from "@/pages/NotFoundPage"

export default function AcceptRequestPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [request, setRequest] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [notFoundState, setNotFoundState] = useState(false)

  useEffect(() => {
    async function loadRequest() {
      const supabase = createClient()
      const {
        data: { user: currentUser },
      } = await supabase.auth.getUser()

      if (!currentUser) {
        navigate("/auth/login")
        return
      }
      setUser(currentUser)

      let reqData = null
      try {
        const res = await apiFetch(`/api/counsellors/requests/${id}`)
        if (res.ok) {
          const json = await res.json()
          reqData = json.request
        } else if (res.status === 404) {
          setNotFoundState(true)
          setIsLoading(false)
          return
        }
      } catch (_err) {
        // Fallback to direct Supabase query if Express endpoint isn't reached
      }

      if (!reqData) {
        const { data } = await supabase
          .from("consultation_requests")
          .select("*, profiles!consultation_requests_patient_id_fkey(full_name, email)")
          .eq("id", id)
          .single()
        reqData = data
      }

      if (!reqData) {
        setNotFoundState(true)
      } else {
        setRequest(reqData)
      }
      setIsLoading(false)
    }

    loadRequest()
  }, [id, navigate])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (notFoundState || !request) {
    return <NotFoundPage />
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Link to="/counsellor/dashboard">
              <button className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
                <ArrowLeft className="h-4 w-4" />
                Back to Dashboard
              </button>
            </Link>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <Card>
          <CardHeader>
            <CardTitle>Accept Consultation Request</CardTitle>
            <CardDescription>Schedule an appointment with {request.profiles?.full_name}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mb-6 p-4 bg-muted rounded-lg space-y-2">
              <div>
                <span className="text-sm font-medium">Subject:</span>
                <p className="text-sm text-muted-foreground">{request.subject}</p>
              </div>
              <div>
                <span className="text-sm font-medium">Details:</span>
                <p className="text-sm text-muted-foreground">{request.description}</p>
              </div>
              {request.preferred_date && (
                <div>
                  <span className="text-sm font-medium">Preferred Date:</span>
                  <p className="text-sm text-muted-foreground">{new Date(request.preferred_date).toLocaleString()}</p>
                </div>
              )}
            </div>

            <AcceptRequestForm requestId={request.id} patientId={request.patient_id} counsellorId={user.id} />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

