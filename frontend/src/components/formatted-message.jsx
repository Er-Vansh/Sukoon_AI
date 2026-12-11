import React from "react"
import { Lightbulb } from "lucide-react"

function isSeparatorRow(line) {
  const trimmed = line.trim()
  if (!trimmed.includes("|") && !trimmed.includes("-")) return false
  const stripped = trimmed.replace(/[|\s:-]/g, "")
  return stripped.length === 0 && trimmed.includes("-")
}

function isTableRow(line) {
  const trimmed = line.trim()
  if (!trimmed.includes("|")) return false
  const pipeCount = (trimmed.match(/\|/g) || []).length
  return pipeCount >= 2 || (trimmed.startsWith("|") && trimmed.endsWith("|"))
}

function splitTableCells(line) {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim())
}

export function FormattedMessage({ content, isUser = false }) {
  if (!content) return null

  if (isUser) {
    return <p className="leading-relaxed whitespace-pre-wrap">{content}</p>
  }

  const parseInline = (text) => {
    const parts = text.split(/(\*\*.*?\*\*|`.*?`)/g)
    return parts.map((part, index) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return (
          <strong key={index} className="font-semibold text-foreground">
            {part.slice(2, -2)}
          </strong>
        )
      }
      if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
        return (
          <code key={index} className="px-1.5 py-0.5 rounded bg-secondary text-xs font-mono text-primary">
            {part.slice(1, -1)}
          </code>
        )
      }
      return part
    })
  }

  const lines = content.split("\n")
  const elements = []

  let currentBullets = []
  let currentOrdered = []
  let calloutBuffer = []
  let calloutTitle = ""
  let inCallout = false
  let tableRows = []

  const flushBullets = () => {
    if (currentBullets.length > 0) {
      elements.push(
        <ul key={`ul-${elements.length}`} className="my-2.5 space-y-2 pl-0.5">
          {currentBullets.map((bullet, idx) => (
            <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm leading-relaxed">
              <span className="mt-1.5 flex h-2 w-2 shrink-0 rounded-full bg-primary/80" />
              <div className="flex-1">
                {bullet.key && <strong className="font-semibold text-foreground mr-1.5">{bullet.key}:</strong>}
                <span className="text-foreground/90">{parseInline(bullet.text)}</span>
              </div>
            </li>
          ))}
        </ul>
      )
      currentBullets = []
    }
  }

  const flushOrdered = () => {
    if (currentOrdered.length > 0) {
      elements.push(
        <ol key={`ol-${elements.length}`} className="my-2.5 space-y-2 pl-1">
          {currentOrdered.map((item, idx) => (
            <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm leading-relaxed">
              <span className="font-mono text-xs font-semibold text-primary mt-0.5 shrink-0">{item.num}.</span>
              <div className="flex-1">
                {item.key && <strong className="font-semibold text-foreground mr-1.5">{item.key}:</strong>}
                <span className="text-foreground/90">{parseInline(item.text)}</span>
              </div>
            </li>
          ))}
        </ol>
      )
      currentOrdered = []
    }
  }

  const flushTable = () => {
    if (tableRows.length === 0) return

    const nonSeparator = tableRows.filter((row) => !isSeparatorRow(row))
    if (nonSeparator.length === 0) {
      tableRows = []
      return
    }

    const hasSeparator = tableRows.length > 1 && isSeparatorRow(tableRows[1])
    const headers = hasSeparator ? splitTableCells(nonSeparator[0]) : splitTableCells(nonSeparator[0])
    const bodyRows = (hasSeparator || nonSeparator.length > 1 ? nonSeparator.slice(1) : []).map(splitTableCells)

    elements.push(
      <div
        key={`table-${elements.length}`}
        className="my-3.5 w-full overflow-x-auto rounded-xl border border-border bg-background/85 shadow-xs"
      >
        <table className="w-full border-collapse text-left text-xs sm:text-sm">
          <thead className="bg-primary/10 border-b border-border text-foreground">
            <tr>
              {headers.map((header, idx) => (
                <th key={idx} className="px-3.5 py-2.5 font-poppins font-semibold text-xs whitespace-nowrap">
                  {parseInline(header)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border/70">
            {bodyRows.map((cells, rowIdx) => (
              <tr key={rowIdx} className="even:bg-secondary/25 hover:bg-primary/5 transition-colors">
                {headers.map((_, colIdx) => (
                  <td key={colIdx} className="px-3.5 py-2.5 align-top text-foreground/90 leading-relaxed min-w-[110px]">
                    {parseInline(cells[colIdx] || "—")}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
    tableRows = []
  }

  const flushCallout = () => {
    if (calloutBuffer.length > 0 || calloutTitle) {
      elements.push(
        <div
          key={`callout-${elements.length}`}
          className="my-3.5 rounded-xl border-l-4 border-amber-500 bg-amber-500/10 p-3.5 dark:bg-amber-950/20 text-foreground shadow-xs"
        >
          <div className="flex items-center gap-2 font-semibold text-amber-700 dark:text-amber-400 text-xs sm:text-sm mb-1.5">
            <Lightbulb className="h-4 w-4 text-amber-500 shrink-0" />
            <span>{calloutTitle || "Practical Action / Tip"}</span>
          </div>
          <div className="text-xs sm:text-sm leading-relaxed text-foreground/90 space-y-1">
            {calloutBuffer.map((line, idx) => (
              <p key={idx}>{parseInline(line)}</p>
            ))}
          </div>
        </div>
      )
      calloutBuffer = []
      calloutTitle = ""
      inCallout = false
    }
  }

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i]
    const trimmed = rawLine.trim()

    if (!trimmed) {
      if (inCallout) continue
      flushBullets()
      flushOrdered()
      flushTable()
      continue
    }

    if (isTableRow(trimmed) || (tableRows.length > 0 && isSeparatorRow(trimmed))) {
      flushBullets()
      flushOrdered()
      flushCallout()
      tableRows.push(trimmed)
      continue
    }

    flushTable()

    if (trimmed.startsWith("📌")) {
      flushBullets()
      flushOrdered()
      flushCallout()
      const titleText = trimmed.replace("📌", "").replace(/\*\*/g, "").trim()
      elements.push(
        <div key={`header-${i}`} className="mb-2 pb-1.5 border-b border-border/50">
          <h3 className="text-sm sm:text-base font-bold text-primary flex items-center gap-2 font-poppins">
            <span className="text-base">📌</span>
            <span>{titleText}</span>
          </h3>
        </div>
      )
      continue
    }

    if (trimmed.startsWith("🔹")) {
      flushBullets()
      flushOrdered()
      flushCallout()
      const subText = trimmed.replace("🔹", "").replace(/\*\*/g, "").trim()
      elements.push(
        <div key={`sub-${i}`} className="mt-3 mb-1.5">
          <h4 className="text-xs sm:text-sm font-bold text-primary flex items-center gap-1.5 font-poppins">
            <span className="text-sm">🔹</span>
            <span>{subText}</span>
          </h4>
        </div>
      )
      continue
    }

    if (trimmed.startsWith("💡")) {
      flushBullets()
      flushOrdered()
      flushCallout()
      inCallout = true
      const cTitle = trimmed.replace("💡", "").replace(/\*\*/g, "").trim()
      calloutTitle = cTitle
      continue
    }

    if (inCallout) {
      calloutBuffer.push(trimmed)
      continue
    }

    const headingMatch = trimmed.match(/^#{1,3}\s+(.*)/)
    if (headingMatch) {
      flushBullets()
      flushOrdered()
      elements.push(
        <h4 key={`h-${i}`} className="font-poppins text-sm sm:text-base font-semibold text-foreground mt-3 mb-1">
          {parseInline(headingMatch[1])}
        </h4>
      )
      continue
    }

    if (trimmed.startsWith("- ") || trimmed.startsWith("* ") || trimmed.startsWith("• ")) {
      flushOrdered()
      const itemContent = trimmed.replace(/^[-*•]\s*/, "").trim()
      const boldMatch = itemContent.match(/^\*\*(.*?)\*\*\s*:\s*(.*)/)
      if (boldMatch) {
        currentBullets.push({ key: boldMatch[1], text: boldMatch[2] })
      } else {
        currentBullets.push({ text: itemContent })
      }
      continue
    }

    const orderedMatch = trimmed.match(/^(\d+)\.\s+(.*)/)
    if (orderedMatch) {
      flushBullets()
      const itemContent = orderedMatch[2].trim()
      const boldMatch = itemContent.match(/^\*\*(.*?)\*\*\s*:\s*(.*)/)
      if (boldMatch) {
        currentOrdered.push({ num: orderedMatch[1], key: boldMatch[1], text: boldMatch[2] })
      } else {
        currentOrdered.push({ num: orderedMatch[1], text: itemContent })
      }
      continue
    }

    flushBullets()
    flushOrdered()
    elements.push(
      <p key={`p-${i}`} className="text-xs sm:text-sm leading-relaxed my-1.5 text-foreground/90">
        {parseInline(trimmed)}
      </p>
    )
  }

  flushBullets()
  flushOrdered()
  flushTable()
  flushCallout()

  return <div className="space-y-1">{elements}</div>
}
