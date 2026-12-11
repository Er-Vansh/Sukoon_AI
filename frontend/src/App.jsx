import { BrowserRouter, Routes, Route } from "react-router-dom"
import { Toaster } from "sonner"
import { ThemeProvider } from "@/components/theme-provider"
import { NotificationProvider } from "@/components/notification-provider"
import { LanguageProvider } from "@/components/language-context"
import { EmergencySOS } from "@/components/emergency-sos"
import { AIChatWidget } from "@/components/ai-chat-widget"
import { ProtectedRoute } from "@/components/protected-route"
import { ErrorBoundary } from "@/components/error-boundary"
import { SeoManager } from "@/components/seo-manager"

import HomePage from "@/pages/HomePage"
import NotFoundPage from "@/pages/NotFoundPage"
import LoginPage from "@/pages/auth/LoginPage"
import SignUpPage from "@/pages/auth/SignUpPage"
import SignUpSuccessPage from "@/pages/auth/SignUpSuccessPage"
import PatientDashboardPage from "@/pages/dashboard/PatientDashboardPage"
import MoodHistoryPage from "@/pages/dashboard/MoodHistoryPage"
import CounsellorDashboardPage from "@/pages/counsellor/CounsellorDashboardPage"
import AcceptRequestPage from "@/pages/counsellor/AcceptRequestPage"
import CounsellorsPage from "@/pages/counsellors/CounsellorsPage"
import CounsellorProfilePage from "@/pages/counsellors/CounsellorProfilePage"
import ChatPage from "@/pages/chat/ChatPage"
import JournalPageView from "@/pages/journal/JournalPageView"
import MeetingPage from "@/pages/meeting/MeetingPage"
import ContactPage from "@/pages/contact/ContactPage"
import HelpPage from "@/pages/info/HelpPage"
import PrivacyPage from "@/pages/info/PrivacyPage"
import TermsPage from "@/pages/info/TermsPage"
import CookiesPage from "@/pages/info/CookiesPage"
import AccessibilityPage from "@/pages/info/AccessibilityPage"
import SitemapPage from "@/pages/info/SitemapPage"

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
        <LanguageProvider>
          <NotificationProvider>
            <BrowserRouter>
              <SeoManager />
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<HomePage />} />
                <Route path="/auth/login" element={<LoginPage />} />
                <Route path="/auth/sign-up" element={<SignUpPage />} />
                <Route path="/auth/sign-up-success" element={<SignUpSuccessPage />} />
                <Route path="/journal" element={<JournalPageView />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/help" element={<HelpPage />} />
                <Route path="/privacy" element={<PrivacyPage />} />
                <Route path="/terms" element={<TermsPage />} />
                <Route path="/cookies" element={<CookiesPage />} />
                <Route path="/accessibility" element={<AccessibilityPage />} />
                <Route path="/sitemap" element={<SitemapPage />} />

                {/* Counsellor Directory (requires login) */}
                <Route
                  path="/counsellors"
                  element={
                    <ProtectedRoute>
                      <CounsellorsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/counsellors/:id"
                  element={
                    <ProtectedRoute>
                      <CounsellorProfilePage />
                    </ProtectedRoute>
                  }
                />

                {/* Patient Protected Routes */}
                <Route
                  path="/dashboard"
                  element={
                    <ProtectedRoute>
                      <PatientDashboardPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/dashboard/mood-history"
                  element={
                    <ProtectedRoute>
                      <MoodHistoryPage />
                    </ProtectedRoute>
                  }
                />

                {/* Counsellor Protected Routes */}
                <Route
                  path="/counsellor/dashboard"
                  element={
                    <ProtectedRoute>
                      <CounsellorDashboardPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/counsellor/requests/:id/accept"
                  element={
                    <ProtectedRoute>
                      <AcceptRequestPage />
                    </ProtectedRoute>
                  }
                />

                {/* Chat & Video Meeting Protected Routes */}
                <Route
                  path="/chat"
                  element={
                    <ProtectedRoute>{({ user }) => <ChatPage user={user} />}</ProtectedRoute>
                  }
                />
                <Route
                  path="/meeting/:roomId"
                  element={
                    <ProtectedRoute>{({ user }) => <MeetingPage user={user} />}</ProtectedRoute>
                  }
                />

                {/* 404 Fallback */}
                <Route path="*" element={<NotFoundPage />} />
              </Routes>

              <EmergencySOS />
              <AIChatWidget />
            </BrowserRouter>
            <Toaster position="top-right" richColors />
          </NotificationProvider>
        </LanguageProvider>
      </ThemeProvider>
    </ErrorBoundary>
  )
}

