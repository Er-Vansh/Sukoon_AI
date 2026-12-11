import { useState } from "react"

export function useToast() {
  const [toasts, setToasts] = useState([])

  const toast = ({ title, description }) => {
    setToasts((prev) => [...prev, { title, description }])
    console.log("Toast:", title, description)
  }

  return { toast, toasts }
}

