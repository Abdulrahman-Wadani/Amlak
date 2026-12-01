import { useId, useState, type ReactNode } from "react"
import { Trans } from "@lingui/react/macro"
import { Link } from "@tanstack/react-router"
import { Camera, ChevronDown, ChevronRight, ChevronUp, TriangleAlert } from "lucide-react"
import { Button } from "@/components/ui/button"

const MONO = "font-mono tabular-nums"

/**
 * A home card: one number and one line, with "Details" opening the breakdown
 * in place (the design's progressive disclosure). With `icon` and
 * `compactOnPhone`, the phone shows the icon, title and line in a row with
 * the number at the end, as on the manager's phone home.
 */
export function StatCard({
  title,
  value,
  note,
  icon,
  iconTone,
  compactOnPhone = false,
  bar,
  details,
  startOpen = false,
  link,
  wideValue = false,
}: {
  title: ReactNode
  value: ReactNode
  note: ReactNode
  icon?: ReactNode
  iconTone?: "warn" | "info" | "good"
  compactOnPhone?: boolean
  /** A 0-100 progress bar under the note. */
  bar?: number | null
  details?: ReactNode
  /** Show the details at once (a short list worth seeing without a tap). */
  startOpen?: boolean
  /** A link at the bottom instead of Details, when there is only one place to go. */
  link?: ReactNode
  /** Compact phone layout with the figure on its own line (an amount is too wide to share it). */
  wideValue?: boolean
}) {
  // Null until the user toggles it: until then startOpen decides, even when it
  // only turns true after the figures load.
  const [toggled, setToggled] = useState<boolean | null>(null)
  const open = toggled ?? startOpen
  const id = useId()
  const tone =
    iconTone === "warn"
      ? "bg-warn-50 text-warn"
      : iconTone === "good"
        ? "bg-good-50 text-good"
        : "bg-info-50 text-info"
  const iconBox = icon && (
    <span aria-hidden="true" className={`inline-flex size-10 flex-none items-center justify-center ${tone} [&_svg]:size-5`}>
      {icon}
    </span>
  )
  const progress = bar != null && (
    <div aria-hidden="true" className="mt-1.5 h-2 overflow-hidden bg-secondary">
      <div className="am-fill h-full bg-good" style={{ width: `${Math.min(100, Math.max(0, bar))}%` }} />
    </div>
  )
  // Cards in a row stretch to the tallest one, so the row stays even when one
  // card's details are open; Details and links are pinned to the bottom.
  return (
    <section
      className={`box-border flex min-h-(--stat-min-h) min-w-0 flex-col border border-border bg-card shadow-sm ${compactOnPhone ? "gap-1 p-[18px] desk:gap-2 desk:p-6" : "gap-2 p-6"}`}
    >
      {compactOnPhone && (
        <div className="flex flex-col desk:hidden">
          <div className="flex items-center gap-3.5">
            {iconBox}
            <div className="flex min-w-0 flex-1 flex-col leading-[1.45]">
              <span className="text-sm text-muted-foreground">{title}</span>
              {!wideValue && <span className="text-[13px] text-muted-foreground">{note}</span>}
            </div>
            {!wideValue && <span className={`text-[30px] leading-none font-bold ${MONO}`}>{value}</span>}
          </div>
          {wideValue && (
            <div className="flex flex-col gap-0.5 pt-2">
              <span className={`text-[26px] leading-[1.2] font-bold ${MONO}`}>{value}</span>
              <span className="text-[13px] text-muted-foreground">{note}</span>
            </div>
          )}
          {progress}
        </div>
      )}
      <div className={`flex-col gap-1.5 ${compactOnPhone ? "hidden desk:flex" : "flex"}`}>
        <div className="flex items-center justify-between gap-3">
          <span className="text-[15px] text-muted-foreground">{title}</span>
          {iconBox}
        </div>
        <span className={`text-[40px] leading-[1.15] font-bold ${MONO}`}>{value}</span>
        <span className="text-sm text-muted-foreground">{note}</span>
        {progress}
      </div>
      {link && <div className="mt-auto pt-1">{link}</div>}
      {details && (
        // Pinned to the bottom, so "Details" is on the same line in every card of a row.
        <div className="mt-auto flex flex-col [gap:inherit]">
          <button
            type="button"
            className="am-disclose -ms-3 inline-flex h-11 cursor-pointer items-center gap-1.5 self-start border-0 bg-transparent px-3 text-sm font-semibold text-primary"
            aria-expanded={open}
            aria-controls={id}
            onClick={() => setToggled(!open)}
          >
            <span>{open ? <Trans>Hide details</Trans> : <Trans>Details</Trans>}</span>
            <ChevronDown aria-hidden="true" className={`size-4 ${open ? "rotate-180" : ""}`} strokeWidth={1.8} />
          </button>
          {open && (
            <div id={id} className="am-reveal flex flex-col border-t border-border pt-2">
              {details}
            </div>
          )}
        </div>
      )}
    </section>
  )
}

/** A row inside a card's details: a bold line, a grey line, and something at the end. */
/** A row in a card's breakdown. With `bookingId`, the whole row opens that booking. */
export function DetailRow({ title, sub, end, bookingId }: { title: ReactNode; sub?: ReactNode; end?: ReactNode; bookingId?: string }) {
  const body = (
    <>
      <span className="flex min-w-0 flex-col leading-[1.5]">
        <span className="font-semibold">{title}</span>
        {sub && <span className="text-[13px] text-muted-foreground">{sub}</span>}
      </span>
      <span className="flex flex-none items-center gap-2">
        {end}
        {bookingId && <ChevronRight aria-hidden="true" className="size-4 text-muted-foreground rtl:rotate-180" />}
      </span>
    </>
  )
  if (bookingId) {
    return (
      <Link
        to="/booking/$booking_id"
        params={{ booking_id: bookingId }}
        className="-mx-2 flex min-h-11 items-center justify-between gap-3 px-2 py-2.5 text-sm text-foreground no-underline hover:bg-secondary"
      >
        {body}
      </Link>
    )
  }
  return <div className="flex items-center justify-between gap-3 py-2.5 text-sm">{body}</div>
}

/** Priority as text, not a badge (design system): High and Urgent stand out. */
export function PriorityText({ priority }: { priority: string }) {
  if (priority === "URGENT" || priority === "HIGH") {
    const urgent = priority === "URGENT"
    return (
      <span className={`inline-flex items-center gap-1.5 font-semibold whitespace-nowrap ${urgent ? "text-crit-900" : "text-warn-900"}`}>
        {urgent ? (
          <TriangleAlert aria-hidden="true" className="size-4" strokeWidth={1.8} />
        ) : (
          <ChevronUp aria-hidden="true" className="size-4" strokeWidth={1.8} />
        )}
        {urgent ? <Trans>Urgent</Trans> : <Trans>High</Trans>}
      </span>
    )
  }
  return (
    <span className="whitespace-nowrap text-muted-foreground">
      {priority === "MEDIUM" ? <Trans>Medium</Trans> : <Trans>Low</Trans>}
    </span>
  )
}

/** A place's status as a dot and text, as on the home place cards. */
export function PlaceStatusText({ status }: { status: string }) {
  const [text, dot, label] =
    status === "ACTIVE"
      ? ["text-good-700", "bg-good", <Trans key="a">Active</Trans>]
      : status === "UNDER_MAINTENANCE"
        ? ["text-warn-900", "bg-warn", <Trans key="m">Under maintenance</Trans>]
        : ["text-muted-foreground", "bg-muted-foreground", <Trans key="i">Inactive</Trans>]
  return (
    <span className={`mt-1 inline-flex items-center gap-1.5 text-[13px] font-semibold ${text}`}>
      <span aria-hidden="true" className={`size-2 flex-none rounded-full ${dot}`} />
      {label}
    </span>
  )
}

/** A link at the end of a card's details ("Review tickets", "Open my tasks"). */
export function DetailsLink({ children }: { children: ReactNode }) {
  return <span className="inline-flex items-center gap-1 pt-2 text-sm font-semibold">{children}</span>
}

/**
 * The worker's Report damage on the phone: a bar just above the tabs, in thumb
 * reach, on Home and My tasks alike. Put it last in the page: it also leaves
 * room at the end so it never covers the last card.
 */
export function PhoneReportBar({ onClick }: { onClick: () => void }) {
  return (
    <>
      <div aria-hidden="true" className="h-[68px] desk:hidden" />
      <div className="fixed inset-x-0 bottom-[calc(68px+env(safe-area-inset-bottom))] z-20 border-t border-border bg-card px-4 py-3 desk:hidden">
        <Button type="button" className="w-full" onClick={onClick}>
          <Camera aria-hidden="true" strokeWidth={1.8} />
          <Trans>Report damage</Trans>
        </Button>
      </div>
    </>
  )
}
