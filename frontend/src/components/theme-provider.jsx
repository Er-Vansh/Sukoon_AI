import React, { createContext, useContext, useEffect, useState } from "react"

const ThemeContext = createContext({
  theme: "system",
  setTheme: () => {},
  resolvedTheme: "light",
})

export function ThemeProvider({
  children,
  attribute = "class",
  defaultTheme = "system",
  enableSystem = true,
  storageKey = "theme",
}) {
  const [theme, setThemeState] = useState(() => {
    if (typeof window === "undefined") return defaultTheme
    return localStorage.getItem(storageKey) || defaultTheme
  })

  const [resolvedTheme, setResolvedTheme] = useState("light")

  useEffect(() => {
    const root = window.document.documentElement
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)")

    const applyTheme = (currentTheme) => {
      let target = currentTheme
      if (currentTheme === "system" && enableSystem) {
        target = mediaQuery.matches ? "dark" : "light"
      }
      setResolvedTheme(target)

      if (attribute === "class") {
        root.classList.remove("light", "dark")
        root.classList.add(target)
      } else {
        root.setAttribute(attribute, target)
      }
    }

    applyTheme(theme)

    const onChange = () => {
      if (theme === "system") {
        applyTheme("system")
      }
    }

    mediaQuery.addEventListener("change", onChange)
    return () => mediaQuery.removeEventListener("change", onChange)
  }, [theme, attribute, enableSystem])

  const setTheme = (nextTheme) => {
    localStorage.setItem(storageKey, nextTheme)
    setThemeState(nextTheme)
  }

  return (
    <ThemeContext.Provider value={{ theme, setTheme, resolvedTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  return useContext(ThemeContext)
}

