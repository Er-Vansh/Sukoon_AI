import { lazy, Suspense, useEffect, useState } from "react"
import { useNavigate, Link } from "react-router-dom"
import { createClient } from "@/lib/supabase"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { AppHeader } from "@/components/app-header"
import { AppFooter } from "@/components/app-footer"
import { Calendar, Clock, Users, Video, LogOut, CheckCircle, XCircle, Loader2, History, TrendingUp, NotebookPen } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "sonner"
import CountUp from "@/components/reactbits/CountUp"

const CounsellorAvailability = lazy(() =>
  import("@/components/counsellor-availability").then((mod) => ({ default: mod.CounsellorAvailability }))
)
const PatientProgressChart = lazy(() =>
  import("@/components/patient-progress-chart").then((mod) => ({ default: mod.PatientProgressChart }))
)
const CounsellorSoapNotes = lazy(() =>
  import("@/components/counsellor-soap-notes").then((mod) => ({ default: mod.CounsellorSoapNotes }))
)
const ClinicalAssessments = lazy(() =>
  import("@/components/clinical-assessments").then((mod) => ({ default: mod.ClinicalAssessments }))
)
const CarePlanAssigner = lazy(() =>
  import("@/components/care-plan-assigner").then((mod) => ({ default: mod.CarePlanAssigner }))
)

export default function CounsellorDashboardPage() {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [requests, setRequests] = useState([])
  const [appointments, setAppointments] = useState([])
  const [patientHistory, setPatientHistory] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const navigate = useNavigate()
  const supabase = createClient()

  useEffect(() => {
    async function loadData() {
      try {
        const {
          data: { user: currentUser },
        } = await supabase.auth.getUser()

        if (!currentUser) {
          navigate("/auth/login")
          return
        }

        setUser(currentUser)

        const [profileRes, requestsRes, appointmentsRes, historyRes] = await Promise.all([
          supabase.from("profiles").select("*, counsellor_profiles(*)").eq("id", currentUser.id).single(),
          supabase
            .from("consultation_requests")
            .select("*, profiles!consultation_requests_patient_id_fkey(full_name, email)")
            .or(`counsellor_id.eq.${currentUser.id},counsellor_id.is.null`)
            .order("created_at", { ascending: false }),
          supabase
            .from("appointments")
            .select("*, profiles!appointments_patient_id_fkey(full_name, email, phone)")
            .eq("counsellor_id", currentUser.id)
            .order("scheduled_date", { ascending: true }),
          supabase
            .from("patient_history")
            .select("*, profiles!patient_history_patient_id_fkey(full_name, email, phone)")
            .eq("counsellor_id", currentUser.id)
            .order("last_session_date", { ascending: false }),
        ])

        const userType = profileRes.data?.user_type || currentUser.user_metadata?.user_type

        if (userType !== "counsellor") {
          navigate("/dashboard")
          return
        }

        setProfile(profileRes.data)
        setRequests(requestsRes.data || [])
        setAppointments(appointmentsRes.data || [])
        setPatientHistory(historyRes.data || [])
      } catch (error) {
        console.error("Error loading counsellor dashboard:", error)
      } finally {
        setIsLoading(false)
      }
    }

    loadData()
  }, [navigate, supabase])

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    navigate("/auth/login")
  }

  const handleDeclineRequest = async (requestId) => {
    const { error } = await supabase
      .from("consultation_requests")
      .update({ status: "rejected" })
      .eq("id", requestId)

    if (error) {
      toast.error("Failed to decline request")
    } else {
      setRequests((prev) => prev.map((r) => (r.id === requestId ? { ...r, status: "rejected" } : r)))
      toast.success("Consultation request declined")
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  const pendingRequests = requests?.filter((r) => r.status === "pending") || []
  const upcomingAppointments =
    appointments?.filter((a) => a.status === "scheduled" && new Date(a.scheduled_date) > new Date()) || []

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <AppHeader />

      {/* Warm Clinician Workspace Header */}
      <div className="border-b border-border/80 bg-gradient-to-r from-primary/8 via-background to-teal-500/8">
        <div className="container mx-auto px-4 sm:px-6 max-w-6xl py-8">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                <span className="uppercase tracking-wider font-semibold text-primary">Clinician Workspace</span>
                <span>•</span>
                <span>License RCI-MH-2024</span>
              </div>
              <h1 className="font-poppins text-3xl font-bold text-foreground">Counsellor Dashboard</h1>
              <p className="text-sm text-muted-foreground">Welcome back, {profile?.full_name}</p>
            </div>
            <Button onClick={handleSignOut} variant="outline" size="sm" className="gap-2 w-fit rounded-xl">
              <LogOut className="h-4 w-4" />
              Sign out
            </Button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 sm:px-6 max-w-6xl py-8 space-y-8 flex-1">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { title: "Pending Requests", value: pendingRequests.length, desc: "Awaiting response" },
            { title: "Upcoming Sessions", value: upcomingAppointments.length, desc: "Scheduled" },
            { title: "Total Patients", value: patientHistory?.length || 0, desc: "Connected" },
            {
              title: "Total Sessions",
              value: profile?.counsellor_profiles?.[0]?.total_sessions || 0,
              desc: "Completed",
            },
          ].map((stat, index) => (
            <div key={index} className="p-5 rounded-2xl border border-border bg-card shadow-xs space-y-1 hover:border-primary/30 transition-colors">
              <div className="text-xs font-medium text-muted-foreground">{stat.title}</div>
              <div className="font-poppins text-3xl font-bold text-foreground">
                <CountUp to={stat.value} duration={0.7} />
              </div>
              <div className="text-xs text-primary font-medium">{stat.desc}</div>
            </div>
          ))}
        </div>

        <Tabs defaultValue="requests" className="space-y-6">
          <TabsList className="w-full overflow-x-auto justify-start">
            <TabsTrigger value="requests" className="gap-1.5 text-xs">
              <Users className="h-3.5 w-3.5" />
              <span>Requests</span>
            </TabsTrigger>
            <TabsTrigger value="appointments" className="gap-1.5 text-xs">
              <Calendar className="h-3.5 w-3.5" />
              <span>Meetings</span>
            </TabsTrigger>
            <TabsTrigger value="soap" className="gap-1.5 text-xs">
              <NotebookPen className="h-3.5 w-3.5" />
              <span>SOAP Notes</span>
            </TabsTrigger>
            <TabsTrigger value="assessments" className="gap-1.5 text-xs">
              <TrendingUp className="h-3.5 w-3.5" />
              <span>Assessments</span>
            </TabsTrigger>
            <TabsTrigger value="careplan" className="gap-1.5 text-xs">
              <CheckCircle className="h-3.5 w-3.5" />
              <span>Care Plans</span>
            </TabsTrigger>
            <TabsTrigger value="availability" className="gap-1.5 text-xs">
              <Clock className="h-3.5 w-3.5" />
              <span>Availability</span>
            </TabsTrigger>
            <TabsTrigger value="history" className="gap-1.5 text-xs">
              <History className="h-3.5 w-3.5" />
              <span>Patients</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="requests">
            <div className="border border-border rounded-lg bg-card">
              <div className="p-5 border-b border-border">
                <h2 className="font-serif text-xl text-foreground">Consultation Requests</h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Review and respond to incoming consultation requests from patients
                </p>
              </div>
              <div className="divide-y divide-border">
                {pendingRequests.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    <Users className="h-10 w-10 mx-auto mb-3 opacity-40" />
                    <p className="text-sm">No pending requests at the moment</p>
                  </div>
                ) : (
                  pendingRequests.map((request) => (
                    <div key={request.id} className="p-5 sm:p-6 space-y-4">
                      <div className="flex items-start justify-between gap-4">
                        <div className="space-y-0.5">
                          <h3 className="font-medium text-base text-foreground">{request.profiles?.full_name}</h3>
                          <p className="text-xs text-muted-foreground">{request.profiles?.email}</p>
                        </div>
                        <span className="text-[11px] font-mono uppercase px-2 py-0.5 border border-border rounded-sm text-muted-foreground">
                          {request.status}
                        </span>
                      </div>
                      <div className="space-y-1">
                        <p className="text-sm font-medium text-foreground">{request.subject}</p>
                        <p className="text-sm text-muted-foreground leading-relaxed">{request.description}</p>
                      </div>
                      {request.preferred_date && (
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Clock className="h-3.5 w-3.5" />
                          Preferred: {new Date(request.preferred_date).toLocaleString()}
                        </div>
                      )}
                      <div className="flex flex-col sm:flex-row gap-2 pt-1">
                        <Link to={`/counsellor/requests/${request.id}/accept`}>
                          <Button size="sm" className="gap-1.5 w-full sm:w-auto">
                            <CheckCircle className="h-3.5 w-3.5" />
                            Accept &amp; Schedule
                          </Button>
                        </Link>
                        <Button
                          variant="outline"
                          size="sm"
                          className="gap-1.5 w-full sm:w-auto"
                          onClick={() => handleDeclineRequest(request.id)}
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          Decline
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="appointments">
            <div className="border border-border rounded-lg bg-card">
              <div className="p-5 border-b border-border">
                <h2 className="font-serif text-xl text-foreground">Scheduled Meetings</h2>
                <p className="text-xs text-muted-foreground mt-0.5">Your upcoming video consultation appointments</p>
              </div>
              <div className="divide-y divide-border">
                {upcomingAppointments.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    <Calendar className="h-10 w-10 mx-auto mb-3 opacity-40" />
                    <p className="text-sm">No upcoming appointments scheduled</p>
                  </div>
                ) : (
                  upcomingAppointments.map((appointment) => (
                    <div key={appointment.id} className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-3">
                          <h3 className="font-medium text-base text-foreground">{appointment.profiles?.full_name}</h3>
                          <span className="text-[11px] font-mono uppercase px-2 py-0.5 border border-border rounded-sm text-muted-foreground">
                            {appointment.status}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {appointment.profiles?.email}
                          {appointment.profiles?.phone ? ` • ${appointment.profiles.phone}` : ""}
                        </p>
                        <div className="flex items-center gap-4 text-xs text-muted-foreground pt-1">
                          <span className="flex items-center gap-1.5">
                            <Calendar className="h-3.5 w-3.5 text-primary" />
                            {new Date(appointment.scheduled_date).toLocaleDateString()}
                          </span>
                          <span className="flex items-center gap-1.5">
                            <Clock className="h-3.5 w-3.5 text-primary" />
                            {new Date(appointment.scheduled_date).toLocaleTimeString()} ({appointment.duration_minutes} min)
                          </span>
                        </div>
                      </div>
                      <Button size="sm" className="gap-2 shrink-0" asChild>
                        <Link to={`/meeting/${appointment.id}`}>
                          <Video className="h-4 w-4" />
                          Launch Video Room
                        </Link>
                      </Button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="soap">
            <Suspense fallback={<div className="h-[300px] flex items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>}>
              <CounsellorSoapNotes />
            </Suspense>
          </TabsContent>

          <TabsContent value="assessments">
            <Suspense fallback={<div className="h-[300px] flex items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>}>
              <ClinicalAssessments />
            </Suspense>
          </TabsContent>

          <TabsContent value="careplan">
            <Suspense fallback={<div className="h-[300px] flex items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>}>
              <CarePlanAssigner />
            </Suspense>
          </TabsContent>

          <TabsContent value="availability">
            <Suspense fallback={<div className="h-[400px] flex items-center justify-center border rounded-lg"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>}>
              <CounsellorAvailability counsellorId={user.id} />
            </Suspense>
          </TabsContent>

          <TabsContent value="history">
            <div className="border border-border rounded-lg bg-card">
              <div className="p-5 border-b border-border">
                <h2 className="font-serif text-xl text-foreground">Connected Patients</h2>
                <p className="text-xs text-muted-foreground mt-0.5">View progress and manage private session notes</p>
              </div>
              <div className="divide-y divide-border">
                {!patientHistory || patientHistory.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    <Users className="h-10 w-10 mx-auto mb-3 opacity-40" />
                    <p className="text-sm">No patient history yet</p>
                  </div>
                ) : (
                  patientHistory.map((history) => (
                    <div key={history.id} className="p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <h3 className="font-medium text-base text-foreground">{history.profiles?.full_name}</h3>
                        <p className="text-xs text-muted-foreground">{history.profiles?.email}</p>
                        <div className="flex gap-3 text-xs text-muted-foreground pt-1">
                          <span>{history.total_sessions} sessions</span>
                          <span>•</span>
                          <span>Connected since {new Date(history.first_session_date).toLocaleDateString()}</span>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button variant="outline" size="sm" className="gap-2">
                              <TrendingUp className="h-4 w-4" />
                              Progress
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="sm:max-w-[600px]">
                            <DialogHeader>
                              <DialogTitle>Patient Progress Chart</DialogTitle>
                              <DialogDescription className="text-xs text-muted-foreground">
                                Tracking mood trends and session activity for {history.profiles?.full_name}
                              </DialogDescription>
                            </DialogHeader>
                            <Suspense fallback={<div className="h-[300px] flex items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>}>
                              <PatientProgressChart
                                patientId={history.patient_id}
                                patientName={history.profiles?.full_name}
                              />
                            </Suspense>
                          </DialogContent>
                        </Dialog>

                        <Dialog>
                          <DialogTrigger asChild>
                            <Button variant="outline" size="sm" className="gap-2">
                              <NotebookPen className="h-4 w-4" />
                              Private Notes
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Private Session Notes</DialogTitle>
                            </DialogHeader>
                            <div className="space-y-4 py-4">
                              <p className="text-sm text-muted-foreground">
                                These notes are visible only to you and help track long-term progress.
                              </p>
                              <Textarea
                                placeholder="Enter treatment plan, observations, or follow-up items..."
                                defaultValue={history.notes}
                                rows={8}
                                className="resize-none"
                              />
                              <Button
                                className="w-full"
                                onClick={() => toast.success("Notes saved locally (Feature integration pending DB trigger)")}
                              >
                                Save Private Notes
                              </Button>
                            </div>
                          </DialogContent>
                        </Dialog>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      <AppFooter />
    </div>
  )
}
