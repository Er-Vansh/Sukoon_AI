import { useEffect } from "react"
import { useLocation } from "react-router-dom"

const SITE_URL = "https://sukoonai.com"
const DEFAULT_IMAGE = `${SITE_URL}/og-image.svg`

const ROUTE_META = {
  "/": {
    title: "SukoonAI — AI Therapy & Licensed Professional Counselling",
    description:
      "A safe space to pause, talk, and heal. 24/7 AI emotional support with Dr. Emily Hartman alongside 1-on-1 licensed counsellor video sessions, mood tracking, and mindfulness tools.",
    keywords:
      "SukoonAI, AI therapy, mental health companion, online counselling, anxiety relief, mood tracker, mindfulness journal",
    robots: "index, follow",
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: "Is my conversation with the AI therapist private?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "All chats, mood logs, and journal entries are protected by PostgreSQL Row Level Security (RLS) so only you can access your records.",
          },
        },
        {
          "@type": "Question",
          name: "How do 1-on-1 video consultations work?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Browse verified counsellors, submit a consultation request with your concerns and preferred time, and join scheduled video calls directly from your dashboard.",
          },
        },
      ],
    },
  },
  "/journal": {
    title: "Daily Mindfulness & Gratitude Journal | SukoonAI",
    description:
      "Reflect on your feelings, log your daily mood, explore mindful writing prompts, and receive gentle therapeutic reflections from Dr. Emily Hartman.",
    keywords: "mindfulness journal, gratitude journal, AI reflection, mental wellness prompts, SukoonAI",
    robots: "index, follow",
  },
  "/counsellors": {
    title: "Find Licensed Counsellors & Therapists | SukoonAI",
    description:
      "Browse verified mental health counsellors, explore specializations and patient reviews, and book confidential 1-on-1 video consultations.",
    keywords: "licensed counsellors, online therapist directory, mental health specialists, book therapy session",
    robots: "index, follow",
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: "Licensed Mental Health Counsellors",
      url: `${SITE_URL}/counsellors`,
    },
  },
  "/contact": {
    title: "Contact SukoonAI Support | Mental Wellness Help",
    description:
      "Reach the SukoonAI team for questions about counselling consultations, privacy, accessibility, or technical support.",
    keywords: "contact SukoonAI, therapy support, customer support, Gomti Nagar Lucknow",
    robots: "index, follow",
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "ContactPage",
      name: "Contact SukoonAI",
      url: `${SITE_URL}/contact`,
    },
  },
  "/help": {
    title: "Help Center & Frequently Asked Questions | SukoonAI",
    description:
      "Answers to common questions about talking with AI companion Dr. Emily Hartman, booking counsellor appointments, and privacy encryption.",
    keywords: "SukoonAI help, therapy FAQ, AI companion support, booking guide",
    robots: "index, follow",
  },
  "/privacy": {
    title: "Privacy Policy | SukoonAI",
    description:
      "Learn how SukoonAI protects your conversations, mood entries, and clinical records with encryption and Row Level Security.",
    robots: "index, follow",
  },
  "/terms": {
    title: "Terms of Service | SukoonAI",
    description: "Terms, medical disclaimers, and guidelines for using SukoonAI wellness tools and counselling services.",
    robots: "index, follow",
  },
  "/cookies": {
    title: "Cookie Policy | SukoonAI",
    description: "Details on essential session cookies, theme preferences, and anonymous trial counters on SukoonAI.",
    robots: "index, follow",
  },
  "/accessibility": {
    title: "Accessibility Statement | SukoonAI",
    description: "Our commitment to WCAG 2.1 Level AA accessibility across screen readers, keyboard navigation, and contrast.",
    robots: "index, follow",
  },
  "/sitemap": {
    title: "Sitemap | SukoonAI",
    description: "Complete index of SukoonAI mental wellness pages, directories, and documentation.",
    robots: "index, follow",
  },
  "/auth/login": {
    title: "Sign In | SukoonAI",
    description: "Sign in to your SukoonAI patient or counsellor portal.",
    robots: "noindex, nofollow",
  },
  "/auth/sign-up": {
    title: "Create Account | SukoonAI",
    description: "Create a free SukoonAI account to track moods, journal, and connect with counsellors.",
    robots: "noindex, nofollow",
  },
  "/auth/sign-up-success": {
    title: "Verify Your Email | SukoonAI",
    description: "Confirm your email address to activate your SukoonAI account.",
    robots: "noindex, nofollow",
  },
  "/dashboard": {
    title: "Patient Wellness Dashboard | SukoonAI",
    description: "Track your mood, streaks, mindfulness exercises, and counsellor appointments.",
    robots: "noindex, nofollow",
  },
  "/dashboard/mood-history": {
    title: "Mood History & Calendar | SukoonAI",
    description: "View your 6-month emotional calendar and mood check-in log.",
    robots: "noindex, nofollow",
  },
  "/counsellor/dashboard": {
    title: "Counsellor Clinical Dashboard | SukoonAI",
    description: "Manage consultation requests, video appointments, SOAP notes, and patient care plans.",
    robots: "noindex, nofollow",
  },
  "/chat": {
    title: "AI Therapy Chat — Dr. Emily Hartman | SukoonAI",
    description: "Private AI therapy conversation space with Dr. Emily Hartman.",
    robots: "noindex, nofollow",
  },
}

function upsertMeta(attrName, attrValue, content) {
  if (!content) return
  let el = document.head.querySelector(`meta[${attrName}="${attrValue}"]`)
  if (!el) {
    el = document.createElement("meta")
    el.setAttribute(attrName, attrValue)
    document.head.appendChild(el)
  }
  el.setAttribute("content", content)
}

function upsertLink(rel, href) {
  if (!href) return
  let el = document.head.querySelector(`link[rel="${rel}"]`)
  if (!el) {
    el = document.createElement("link")
    el.setAttribute("rel", rel)
    document.head.appendChild(el)
  }
  el.setAttribute("href", href)
}

export function applyDocumentSeo({ title, description, keywords, robots = "index, follow", canonicalPath, jsonLd }) {
  if (title) {
    document.title = title
    upsertMeta("property", "og:title", title)
    upsertMeta("name", "twitter:title", title)
  }
  if (description) {
    upsertMeta("name", "description", description)
    upsertMeta("property", "og:description", description)
    upsertMeta("name", "twitter:description", description)
  }
  if (keywords) {
    upsertMeta("name", "keywords", keywords)
  }
  upsertMeta("name", "robots", robots)

  const canonicalUrl = `${SITE_URL}${canonicalPath || "/"}`
  upsertLink("canonical", canonicalUrl)
  upsertMeta("property", "og:url", canonicalUrl)
  upsertMeta("property", "og:image", DEFAULT_IMAGE)
  upsertMeta("name", "twitter:image", DEFAULT_IMAGE)

  const existingRouteLd = document.head.querySelector('script[data-seo-route="true"]')
  if (existingRouteLd) {
    existingRouteLd.remove()
  }
  if (jsonLd) {
    const script = document.createElement("script")
    script.type = "application/ld+json"
    script.setAttribute("data-seo-route", "true")
    script.textContent = JSON.stringify(jsonLd)
    document.head.appendChild(script)
  }
}

export function useDocumentSeo(config) {
  const key = JSON.stringify(config || {})
  useEffect(() => {
    if (config?.title || config?.description || config?.jsonLd) {
      applyDocumentSeo(config)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
}

export function SeoManager() {
  const { pathname } = useLocation()

  useEffect(() => {
    const isPrivateDynamic =
      pathname.startsWith("/meeting/") || pathname.startsWith("/counsellor/requests/")
    const meta = ROUTE_META[pathname] || {
      title: isPrivateDynamic
        ? "Private Session | SukoonAI"
        : pathname.startsWith("/counsellors/")
          ? "Counsellor Profile | SukoonAI"
          : "SukoonAI — AI Therapy & Licensed Professional Counselling",
      description:
        "Compassionate AI therapy support and licensed counsellor consultations in one confidential platform.",
      robots: isPrivateDynamic ? "noindex, nofollow" : "index, follow",
    }

    applyDocumentSeo({
      ...meta,
      canonicalPath: pathname,
    })
  }, [pathname])

  return null
}

