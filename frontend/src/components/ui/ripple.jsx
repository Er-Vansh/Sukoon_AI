import React from "react"
import { cn } from "@/lib/utils"

export const Ripple = React.memo(function Ripple({
  mainCircleSize = 210,
  mainCircleOpacity = 0.24,
  numCircles = 8,
  className,
  ...props
}) {
  return (
    <div
      className={cn(
        "pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,white,transparent)] select-none",
        className
      )}
      {...props}
    >
      {Array.from({ length: numCircles }, (_, i) => {
        const size = mainCircleSize + i * 70
        const opacity = mainCircleOpacity - i * 0.03
        const borderStyle = "solid"

        return (
          <div
            key={i}
            className="animate-ripple bg-foreground/10 absolute rounded-full border shadow-xl"
            style={{
              "--i": i,
              width: `${size}px`,
              height: `${size}px`,
              opacity,
              borderStyle,
              borderWidth: "1px",
              borderColor: "var(--foreground)",
              top: "50%",
              left: "50%",
            }}
          />
        )
      })}
    </div>
  )
})

Ripple.displayName = "Ripple"

