import { useId } from "react"
import { cn } from "cn"

// The Amlak mark: three houses that grow from left to right (blue, navy, gold).
// On the navy only the navy house turns white, so it does not vanish; the blue and the gold stay.
const HOUSES = [
  { x: 40, h: 96, light: "#4d7296", dark: "#4d7296" },
  { x: 104, h: 136, light: "#1b2430", dark: "#ffffff" },
  { x: 168, h: 176, light: "#c69a35", dark: "#c69a35" },
] as const

function housePath(x: number, h: number) {
  const top = 220 - h
  return `M${x} 220 V${top + 22} L${x + 24} ${top} L${x + 48} ${top + 22} V220 Z`
}

/**
 * With `build`, the houses rise out of the ground one after another when the
 * mark first appears (see .am-build in motion.css); reduced motion shows them still.
 */
export function AmlakMark({ onDark = false, build = false, className }: { onDark?: boolean; build?: boolean; className?: string }) {
  // useId gives colons, which an SVG url() reference cannot hold.
  const ground = `amlak-ground-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`
  return (
    <svg viewBox="34 38 192 192" aria-hidden="true" focusable="false" className={cn("flex-none", build && "am-build", className)}>
      <defs>
        <clipPath id={ground}>
          <rect x="0" y="0" width="256" height="226" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${ground})`}>
        {HOUSES.map((house) => {
          const fill = onDark ? house.dark : house.light
          return (
            <path
              key={house.x}
              d={housePath(house.x, house.h)}
              fill={fill}
              stroke={fill}
              strokeWidth={10}
              strokeLinejoin="round"
            />
          )
        })}
      </g>
    </svg>
  )
}
