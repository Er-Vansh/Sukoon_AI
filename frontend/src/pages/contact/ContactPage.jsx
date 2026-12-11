import { useState } from "react"
import { AppHeader } from "@/components/app-header"
import { AppFooter } from "@/components/app-footer"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Mail, Phone, MapPin, Send, Loader2, Clock } from "lucide-react"
import { apiFetch } from "@/lib/api"

export default function ContactPage() {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [result, setResult] = useState(null)

  async function handleSubmit(event) {
    event.preventDefault()
    setIsSubmitting(true)
    setResult(null)

    const form = event.currentTarget
    const formData = new FormData(form)
    const payload = {
      name: formData.get("name"),
      email: formData.get("email"),
      subject: formData.get("subject"),
      message: formData.get("message"),
    }

    try {
      const res = await apiFetch("/api/contact", {
        method: "POST",
        body: JSON.stringify(payload),
      })
      const data = await res.json()
      setResult(data)
      if (data.success) {
        form.reset()
      }
    } catch (_err) {
      setResult({
        success: false,
        message: "Unable to send message right now. Please try again.",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <AppHeader />

      <main className="flex-1 container mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 max-w-5xl">
        <header className="pb-10 mb-12 border-b border-border space-y-3">
          <p className="text-xs font-mono uppercase tracking-[0.18em] text-muted-foreground">Support</p>
          <h1 className="font-serif text-4xl md:text-5xl font-normal tracking-tight text-foreground">Contact us</h1>
          <p className="text-base md:text-lg text-muted-foreground max-w-2xl leading-relaxed">
            Have questions about counselling, account privacy, or technical support? Write to our team directly.
          </p>
        </header>

        <div className="grid lg:grid-cols-12 gap-12 items-start">
          <aside className="lg:col-span-4 space-y-8">
            <div className="divide-y divide-border border-y border-border">
              {[
                {
                  icon: Mail,
                  title: "Email",
                  content: "vanshmaurya01234@gmail.com",
                  sub: "support@sukoonai.com",
                },
                {
                  icon: Phone,
                  title: "Phone",
                  content: "7652015646",
                  sub: "Mon–Fri, 9am–6pm",
                },
                {
                  icon: MapPin,
                  title: "Office",
                  content: "Gomti Nagar, Lucknow",
                  sub: "Uttar Pradesh, India",
                },
              ].map((item, index) => (
                <div key={index} className="py-5 flex items-start gap-3.5">
                  <item.icon className="h-4 w-4 text-primary shrink-0 mt-1" />
                  <div className="min-w-0">
                    <p className="text-xs font-mono uppercase tracking-wider text-muted-foreground">{item.title}</p>
                    <p className="text-sm font-medium text-foreground mt-1 break-words">{item.content}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{item.sub}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-l-2 border-primary pl-4 py-0.5 space-y-1">
              <p className="text-xs font-mono uppercase tracking-wider text-foreground flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-primary" />
                Response time
              </p>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Our average response time during business hours is under 4 hours, and always within 24 hours.
              </p>
            </div>
          </aside>

          <div className="lg:col-span-8">
            <div className="border border-border rounded-lg bg-card p-6 sm:p-8 space-y-6">
              <div>
                <h2 className="font-serif text-2xl font-normal text-foreground">Send a message</h2>
                <p className="text-sm text-muted-foreground mt-1">
                  Fill out the form below and we&apos;ll route your note to the right person.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Full name</Label>
                    <Input id="name" name="name" placeholder="Your name" required className="bg-background" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email address</Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      placeholder="you@example.com"
                      required
                      className="bg-background"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="subject">Subject</Label>
                  <Input id="subject" name="subject" placeholder="How can we help?" required className="bg-background" />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="message">Message</Label>
                  <Textarea
                    id="message"
                    name="message"
                    placeholder="Write your message here..."
                    className="min-h-[150px] bg-background resize-y"
                    required
                  />
                </div>

                {result && (
                  <div
                    className={`p-3.5 rounded-md text-sm border ${
                      result.success
                        ? "bg-emerald-500/8 text-emerald-700 dark:text-emerald-400 border-emerald-500/30"
                        : "bg-destructive/8 text-destructive border-destructive/30"
                    }`}
                  >
                    {result.message}
                  </div>
                )}

                <Button type="submit" className="w-full sm:w-auto gap-2" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      Send message
                    </>
                  )}
                </Button>
              </form>
            </div>
          </div>
        </div>
      </main>

      <AppFooter />
    </div>
  )
}
