/* Indian Female Voice Speech Synthesis Helper for Dr. Emily Hartman */

const INDIAN_FEMALE_VOICE_NAMES = [
  "neerja",
  "heera",
  "aditi",
  "raveena",
  "veena",
  "kavya",
  "isha",
  "ananya",
  "neha",
  "priya",
  "sangeeta",
  "shruti",
  "swara",
  "lekha",
  "kalpana",
  "meera",
]

const MALE_VOICE_NAMES = /\b(ravi|prabhat|rishi|hemant|madhur|david|mark|george|alex|daniel|fred|male)\b/i

let voicesReadyListenerAttached = false

export function preloadIndianVoices() {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return []
  const synth = window.speechSynthesis
  const voices = synth.getVoices()

  if (!voicesReadyListenerAttached && "onvoiceschanged" in synth) {
    voicesReadyListenerAttached = true
    synth.onvoiceschanged = () => {
      synth.getVoices()
    }
  }
  return voices
}

export function selectIndianFemaleVoice(voices = []) {
  if (!Array.isArray(voices) || voices.length === 0) return null

  const isIndianEnglish = (v) =>
    v.lang?.toLowerCase() === "en-in" ||
    v.lang?.toLowerCase().startsWith("en_in") ||
    /india/i.test(v.name || "")

  const isHindiIndia = (v) => v.lang?.toLowerCase() === "hi-in" || /hindi/i.test(v.name || "")

  const isKnownIndianFemale = (v) =>
    INDIAN_FEMALE_VOICE_NAMES.some((n) => (v.name || "").toLowerCase().includes(n))

  const isNotMale = (v) => !MALE_VOICE_NAMES.test(v.name || "")

  return (
    // 1. Explicit Indian English female voices (e.g., Microsoft Neerja, Microsoft Heera, Aditi, Veena)
    voices.find((v) => isIndianEnglish(v) && (isKnownIndianFemale(v) || /female|natural/i.test(v.name)) && isNotMale(v)) ||
    // 2. Any Indian English voice that is not explicitly male
    voices.find((v) => isIndianEnglish(v) && isNotMale(v)) ||
    // 3. Any Indian Hindi/regional female voice (e.g., Microsoft Swara, Google हिन्दी, Lekha)
    voices.find((v) => isHindiIndia(v) && (isKnownIndianFemale(v) || /female|google/i.test(v.name)) && isNotMale(v)) ||
    // 4. Any en-IN voice available
    voices.find((v) => isIndianEnglish(v)) ||
    // 5. Fallback natural female English voice with en-IN language hint
    voices.find((v) => v.lang?.toLowerCase().startsWith("en") && isNotMale(v)) ||
    null
  )
}

export function formatTextForSpeech(rawText) {
  if (!rawText) return ""
  return rawText
    .replace(/\|[-:\s|]+\|/g, " ")
    .replace(/\|/g, ", ")
    .replace(/[*#_~`🔹📌💡]/g, "")
    .replace(/\s{2,}/g, " ")
    .trim()
    .slice(0, 900)
}

export function stopSpeaking() {
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel()
  }
}

export function speakIndianFemale(text) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return
  const cleanText = formatTextForSpeech(text)
  if (!cleanText) return

  const synth = window.speechSynthesis
  synth.cancel()

  const runSpeak = () => {
    const voices = synth.getVoices()
    const chosenVoice = selectIndianFemaleVoice(voices)
    const utterance = new SpeechSynthesisUtterance(cleanText)

    utterance.lang = chosenVoice?.lang || "en-IN"
    utterance.rate = 0.94
    utterance.pitch = 1.08

    if (chosenVoice) {
      utterance.voice = chosenVoice
    }

    synth.speak(utterance)
  }

  const currentVoices = synth.getVoices()
  if (currentVoices.length > 0) {
    runSpeak()
  } else {
    const onChanged = () => {
      synth.removeEventListener?.("voiceschanged", onChanged)
      runSpeak()
    }
    synth.addEventListener?.("voiceschanged", onChanged)
    setTimeout(runSpeak, 180)
  }
}

