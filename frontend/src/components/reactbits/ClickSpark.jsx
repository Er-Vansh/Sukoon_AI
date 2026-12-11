import { useEffect, useRef } from "react"

/* ReactBits-style ClickSpark feedback wrapper */
export function ClickSpark({
  sparkColor = "#6366f1",
  sparkSize = 9,
  sparkRadius = 18,
  sparkCount = 8,
  duration = 420,
  children,
  className = "",
}) {
  const canvasRef = useRef(null)
  const sparksRef = useRef([])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const parent = canvas.parentElement
    if (!parent) return

    const resizeCanvas = () => {
      const { width, height } = parent.getBoundingClientRect()
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width
        canvas.height = height
      }
    }

    resizeCanvas()
    const observer = new ResizeObserver(resizeCanvas)
    observer.observe(parent)

    let animId
    const draw = (timestamp) => {
      const ctx = canvas.getContext("2d")
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height)
        sparksRef.current = sparksRef.current.filter((spark) => {
          const elapsed = timestamp - spark.startTime
          if (elapsed >= duration) return false
          const progress = elapsed / duration
          const eased = 1 - Math.pow(1 - progress, 3)
          const distance = eased * sparkRadius
          const lineLen = sparkSize * (1 - eased)
          const x1 = spark.x + distance * Math.cos(spark.angle)
          const y1 = spark.y + distance * Math.sin(spark.angle)
          const x2 = spark.x + (distance + lineLen) * Math.cos(spark.angle)
          const y2 = spark.y + (distance + lineLen) * Math.sin(spark.angle)

          ctx.strokeStyle = sparkColor
          ctx.globalAlpha = 1 - progress
          ctx.lineWidth = 2
          ctx.beginPath()
          ctx.moveTo(x1, y1)
          ctx.lineTo(x2, y2)
          ctx.stroke()
          return true
        })
      }
      animId = requestAnimationFrame(draw)
    }

    animId = requestAnimationFrame(draw)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(animId)
    }
  }, [sparkColor, sparkSize, sparkRadius, duration])

  const handleClick = (e) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    const now = performance.now()
    for (let i = 0; i < sparkCount; i++) {
      sparksRef.current.push({
        x,
        y,
        angle: (2 * Math.PI * i) / sparkCount,
        startTime: now,
      })
    }
  }

  return (
    <div className={`relative ${className}`} onClick={handleClick}>
      <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 z-50 h-full w-full" />
      {children}
    </div>
  )
}

