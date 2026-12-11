import React, { createContext, useContext, useState, useEffect } from "react"
import { translations } from "@/lib/translations"

const LanguageContext = createContext(undefined)

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState("en")

  useEffect(() => {
    const savedLang = localStorage.getItem("language")
    if (savedLang && (savedLang === "en" || savedLang === "hi")) {
      setLanguageState(savedLang)
    }
  }, [])

  const setLanguage = (lang) => {
    setLanguageState(lang)
    localStorage.setItem("language", lang)
  }

  const t = (key) => {
    return translations[language]?.[key] || translations.en?.[key] || key
  }

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (context === undefined) {
    throw new Error("useLanguage must be used within a LanguageProvider")
  }
  return context
}

