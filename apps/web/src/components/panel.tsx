import { createContext, useContext, useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react"
import { Trans } from "@lingui/react/macro"
import { t } from "@lingui/core/macro"
import { Check, ChevronDown, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useFormat } from "@/lib/format"

/**
 * The pieces the place, asset and worker screens share: the white card
 * sections, the two-column layout, label-and-value rows, a list that scrolls
 * inside its card, filter tabs and the list footer.
 */

/**
 * True inside a TabbedPanel: the section is one tab of a card, so it draws no
 * card of its own and its title is left to the tab.
 */
const EmbeddedContext = createContext(false)
/** True inside a TabbedPanel only: the tab names the section, so its title is hidden. */
const InTabContext = createContext(false)

/**
 * True for anything inside a card (a Panel or a TabbedPanel): empty, loading
 * and error states then draw no card of their own.
 */
export const InCardContext = createContext(false)

/** Whether this section sits inside a TabbedPanel (see EmbeddedContext). */
export function useEmbedded(): boolean {
  return useContext(EmbeddedContext)
}

/** A white card section with the hard shadow. `pad` is 24px, or 28px for a form card. */
export function Panel({
  children,
  className = "",
  pad = "md",
  labelledBy,
  holdsSections = false,
}: {
  children: ReactNode
  className?: string
  pad?: "md" | "lg"
  labelledBy?: string
  /** The page's one card around several sections (e.g. a calendar and its list): those draw no card of their own. */
  holdsSections?: boolean
}) {
  const embedded = useEmbedded()
  return (
    <section
      aria-labelledby={labelledBy}
      className={
        embedded
          ? `flex min-w-0 flex-col gap-3 ${className}`
          : `box-border flex min-w-0 flex-col gap-3 border border-border bg-card shadow-sm ${pad === "lg" ? "p-5 desk:p-7" : "p-5 desk:p-6"} ${className}`
      }
    >
      <InCardContext.Provider value={true}>
        {holdsSections ? <EmbeddedContext.Provider value={true}>{children}</EmbeddedContext.Provider> : children}
      </InCardContext.Provider>
    </section>
  )
}

/**
 * One card that shows one of several lists at a time, chosen by tabs (a
 * page shows at most one list). The sections inside draw no card of their
 * own (see useEmbedded). The page keeps the chosen tab in the address.
 */
export function TabbedPanel<K extends string>({
  label,
  tabs,
  value,
  onChange,
}: {
  label: string
  /** Each tab with its section; a section is drawn once its tab is first opened. */
  tabs: { key: K; label: ReactNode; count?: number; content: ReactNode }[]
  value: K
  onChange: (key: K) => void
}) {
  const id = useId()
  const { number } = useFormat()
  const refs = useRef<Record<string, HTMLButtonElement | null>>({})
  // Sections already opened stay mounted (hidden), so going back to a tab
  // shows it as it was, without loading it again.
  const [opened, setOpened] = useState<K[]>([value])
  if (!opened.includes(value)) setOpened([...opened, value])

  // Arrow keys move between the tabs (and choose), as in any tablist.
  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const keys = tabs.map((tab) => tab.key)
    const at = keys.indexOf(value)
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl"
    const step =
      event.key === "ArrowRight" ? (rtl ? -1 : 1) : event.key === "ArrowLeft" ? (rtl ? 1 : -1) : 0
    const next =
      event.key === "Home" ? keys[0] : event.key === "End" ? keys[keys.length - 1] : step ? keys[(at + step + keys.length) % keys.length] : null
    if (!next) return
    event.preventDefault()
    onChange(next)
    refs.current[next]?.focus()
  }

  return (
    <section aria-label={label} className="box-border flex min-w-0 flex-col gap-5 border border-border bg-card p-5 shadow-sm desk:p-6">
      {/* One row at every width: on the phone each tab grows from its own text width. */}
      <div
        role="tablist"
        aria-label={label}
        onKeyDown={onKeyDown}
        className="flex min-w-0 gap-1.5 border-b border-border pb-4 desk:gap-2"
      >
        {tabs.map((tab) => (
          <button
            key={tab.key}
            ref={(el) => {
              refs.current[tab.key] = el
            }}
            type="button"
            role="tab"
            id={`${id}-${tab.key}`}
            aria-selected={value === tab.key}
            aria-controls={`${id}-${tab.key}-panel`}
            tabIndex={value === tab.key ? 0 : -1}
            className="am-tab min-w-0 flex-auto justify-center px-2 text-[13px] desk:flex-none desk:px-3.5 desk:text-sm"
            onClick={() => onChange(tab.key)}
          >
            <span className="truncate">{tab.label}</span>
            {tab.count !== undefined && <span className="am-tab-count">{number(tab.count)}</span>}
          </button>
        ))}
      </div>
      <InCardContext.Provider value={true}>
        <EmbeddedContext.Provider value={true}>
          <InTabContext.Provider value={true}>
            {tabs
              .filter((tab) => opened.includes(tab.key))
              .map((tab) => (
                // Desktop: one height for every tab, so the card does not jump when the
                // tab changes; a longer list scrolls inside it and, at its end, hands
                // the scroll on to the page (no overscroll-contain). Phone: no inner
                // scroll at all; the list is as long as it is and the page scrolls.
                <div
                  key={tab.key}
                  role="tabpanel"
                  id={`${id}-${tab.key}-panel`}
                  aria-labelledby={`${id}-${tab.key}`}
                  hidden={tab.key !== value}
                  // biome-ignore lint/a11y/noNoninteractiveTabindex: a scrolling region must be reachable by keyboard
                  tabIndex={0}
                  className="-mx-1 min-w-0 flex-col px-1 pb-1 [scrollbar-width:thin] desk:h-[420px] desk:overflow-x-hidden desk:overflow-y-auto [&:not([hidden])]:flex"
                >
                  {tab.content}
                </div>
              ))}
          </InTabContext.Provider>
        </EmbeddedContext.Provider>
      </InCardContext.Provider>
    </section>
  )
}

/** True inside a popup (components/form-popup.tsx): one column, buttons at its end. */
const InPopupContext = createContext(false)

/** What a popup's form sits in: sections without cards, one column. */
export function PopupSections({ children }: { children: ReactNode }) {
  return (
    <InCardContext.Provider value={true}>
      <EmbeddedContext.Provider value={true}>
        <InPopupContext.Provider value={true}>{children}</InPopupContext.Provider>
      </EmbeddedContext.Provider>
    </InCardContext.Provider>
  )
}

/** A card's title (18px), or 16px in a side card. */
export function PanelTitle({ children, id, small = false }: { children: ReactNode; id?: string; small?: boolean }) {
  // Inside a tab the tab names the list; the title stays for screen readers.
  const inTab = useContext(InTabContext)
  return (
    <h2 id={id} className={inTab ? "sr-only" : `m-0 leading-[1.4] font-bold ${small ? "text-base" : "text-lg"}`}>
      {children}
    </h2>
  )
}

/**
 * The main column and the side column; the side column goes under the main one
 * when there is no room. Without a side column the main one takes the whole
 * width, under the band, like the card of any other page.
 */
export function TwoColumns({ main, side }: { main: ReactNode; side?: ReactNode }) {
  const inPopup = useContext(InPopupContext)
  if (!side) return <div className="flex min-w-0 flex-col gap-4 desk:gap-6">{main}</div>
  // A popup has no room for two columns: one under the other.
  if (inPopup) {
    return (
      <div className="flex min-w-0 flex-col gap-5">
        {main}
        {side}
      </div>
    )
  }
  return (
    <div className="flex flex-wrap items-start gap-6">
      <div className="flex min-w-0 flex-[999_1_520px] flex-col gap-4 desk:gap-6">{main}</div>
      <div className="flex min-w-0 flex-[1_1_340px] flex-col gap-4 desk:gap-6">{side}</div>
    </div>
  )
}

/** Label-and-value rows with a line between them (place information, asset details). */
export function InfoRows({ rows }: { rows: { label: ReactNode; value: ReactNode }[] }) {
  return (
    <dl className="m-0 flex flex-col">
      {rows.map((row, index) => (
        <div
          // The rows are fixed for a given screen.
          // biome-ignore lint/suspicious/noArrayIndexKey: the order never changes
          key={index}
          className="flex items-center justify-between gap-3 border-t border-border py-2.5 first:border-t-0"
        >
          <dt className="text-sm text-muted-foreground">{row.label}</dt>
          <dd className="m-0 min-w-0 text-end font-medium [overflow-wrap:anywhere]">{row.value}</dd>
        </div>
      ))}
    </dl>
  )
}

/**
 * A list that scrolls inside its card when it is taller than 304px, fading
 * at the bottom. `hint` receives whether it scrolls, for the "Scroll to see
 * the rest" line in the card's header.
 */
export function ScrollList({
  label,
  children,
  onScrollable,
}: {
  label: string
  children: ReactNode
  onScrollable: (scrolls: boolean) => void
}) {
  const ref = useRef<HTMLDivElement>(null)
  // Inside a tab the tab itself scrolls: no second scrolling box in it.
  const inTab = useContext(InTabContext)
  const [scrolls, setScrolls] = useState(false)
  const report = useRef(onScrollable)
  report.current = onScrollable

  useEffect(() => {
    const element = ref.current
    if (!element) return
    const measure = () => {
      const next = element.scrollHeight > element.clientHeight + 1
      setScrolls(next)
      report.current(next)
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    for (const child of Array.from(element.children)) observer.observe(child)
    return () => observer.disconnect()
  })

  return (
    // biome-ignore lint/a11y/noNoninteractiveTabindex: a scrolling region must be reachable by keyboard
    <div
      ref={ref}
      role="region"
      aria-label={label}
      tabIndex={scrolls ? 0 : undefined}
      className={
        inTab
          ? "box-border flex flex-none flex-col gap-3"
          : `box-border flex max-h-[304px] flex-none snap-y snap-mandatory flex-col gap-3 overflow-x-hidden overflow-y-auto pe-1 [scrollbar-width:thin] ${scrolls ? "pb-10 [mask-image:linear-gradient(to_bottom,#000_calc(100%-40px),transparent)]" : ""}`
      }
    >
      {children}
    </div>
  )
}

/** The grey "Scroll to see the rest" line under a card title. */
export function ScrollHint() {
  return (
    <span className="inline-flex items-center gap-1 text-[13px] text-muted-foreground">
      <ChevronDown aria-hidden="true" className="size-3.5" strokeWidth={1.8} />
      <Trans>Scroll to see the rest</Trans>
    </span>
  )
}

/** A round initial (36px), for workers. */
export function Initial({ name, size = 36 }: { name: string; size?: number }) {
  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size }}
      className="inline-flex flex-none items-center justify-center rounded-full bg-secondary text-[15px] font-bold text-primary-hover"
    >
      {name.trim().charAt(0).toUpperCase()}
    </span>
  )
}

/**
 * The bar above a list, the same on every page: the search and the pickers
 * in the first row from the start (a page link or button at its end), then
 * the filter buttons in their own row under them.
 */
export function ListToolbar({
  children,
  filters,
  end,
}: {
  /** ToolbarSearch and ToolbarSelect, in that order. */
  children?: ReactNode
  /** FilterTabs (or a Segmented choice). */
  filters?: ReactNode
  end?: ReactNode
}) {
  return (
    <div className="flex min-w-0 flex-col gap-3">
      {(children || end) && (
        <div className="flex min-w-0 flex-wrap items-center gap-3">
          {children}
          {end && <div className="ms-auto flex items-center gap-3">{end}</div>}
        </div>
      )}
      {filters}
    </div>
  )
}

/** The search box of a ListToolbar: 320px on the desktop, full width on the phone. */
export function ToolbarSearch({
  id,
  label,
  placeholder,
  value,
  onChange,
  maxLength,
}: {
  id: string
  label: string
  placeholder: string
  value: string
  onChange: (value: string) => void
  maxLength: number
}) {
  return (
    <div className="relative w-full desk:w-[320px]">
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <Search aria-hidden="true" className="pointer-events-none absolute start-3.5 top-3 size-5 text-muted-foreground" strokeWidth={1.8} />
      <input
        id={id}
        type="search"
        maxLength={maxLength}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="box-border h-11 w-full min-w-0 border border-input bg-card ps-11 pe-3.5 text-[15px] text-foreground outline-none placeholder:text-muted-foreground focus-visible:border-primary focus-visible:shadow-[0_0_0_3px_rgba(77,114,150,0.2)]"
      />
    </div>
  )
}

/** A picker of a ListToolbar (a place, a role): 240px on the desktop, full width on the phone; its first option names it. */
export function ToolbarSelect({
  id,
  label,
  value,
  onChange,
  disabled,
  children,
}: {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  disabled?: boolean
  children: ReactNode
}) {
  return (
    <div className="w-full desk:w-[240px]">
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <NativeSelect id={id} value={value} onChange={onChange} disabled={disabled}>
        {children}
      </NativeSelect>
    </div>
  )
}

/** Filter buttons with a count each (places, workers). They wrap onto more rows; nothing scrolls sideways. */
export function FilterTabs<K extends string>({
  label,
  tabs,
  value,
  onChange,
}: {
  label: string
  tabs: { key: K; label: ReactNode; count: number }[]
  value: K
  onChange: (key: K) => void
}) {
  const { number } = useFormat()
  return (
    <div
      role="group"
      aria-label={label}
      className="flex min-w-0 flex-wrap gap-2"
    >
      {tabs.map((tab) => (
        <button
          key={tab.key}
          type="button"
          className="am-tab"
          aria-pressed={value === tab.key}
          onClick={() => onChange(tab.key)}
        >
          {tab.label}
          <span className="am-tab-count">{number(tab.count)}</span>
        </button>
      ))}
    </div>
  )
}

/** "1 to 12 of 30 places" with Previous and Next, under a list shown a page at a time. */
export function ListFooter({
  page,
  pageSize,
  total,
  range,
  onPage,
}: {
  page: number
  pageSize: number
  total: number
  /** The text for the shown range, e.g. t`${from} to ${to} of ${total} places`. */
  range: (from: string, to: string, total: string) => string
  onPage: (page: number) => void
}) {
  const { number } = useFormat()
  if (total === 0) return null
  const pages = Math.max(1, Math.ceil(total / pageSize))
  // One page: "1 to 4 of 4" says nothing the list does not show.
  if (pages === 1) return null
  const from = (page - 1) * pageSize + 1
  const to = Math.min(total, page * pageSize)
  return (
    <nav aria-label={t`Pages`} className="flex flex-wrap items-center justify-between gap-3">
      <span aria-live="polite" className="text-sm text-muted-foreground">
        {range(number(from), number(to), number(total))}
      </span>
      <div className="flex gap-2">
        <Button type="button" variant="outline" disabled={page <= 1} onClick={() => onPage(page - 1)}>
          <Trans>Previous</Trans>
        </Button>
        <Button type="button" variant="outline" disabled={page >= pages} onClick={() => onPage(page + 1)}>
          <Trans>Next</Trans>
        </Button>
      </div>
    </nav>
  )
}

/** A form field: the label above, a grey hint or a red error under it. */
/**
 * After a field's label: a red star for a field that must be filled, or
 * "(Optional)" for one that may stay empty. Every form marks each field it
 * asks for one way or the other; read-only fields get neither.
 */
export function FieldNeed({ required, optional }: { required?: boolean; optional?: boolean }) {
  if (required) {
    return (
      <>
        <span aria-hidden="true" className="ms-1 text-destructive">
          *
        </span>
        <span className="sr-only">
          {" "}
          <Trans>(required)</Trans>
        </span>
      </>
    )
  }
  if (optional) {
    return (
      <span className="ms-1.5 text-[13px] font-normal text-muted-foreground">
        <Trans>(optional)</Trans>
      </span>
    )
  }
  return null
}

export function Field({
  id,
  label,
  hint,
  error,
  required,
  optional,
  children,
}: {
  id: string
  label: ReactNode
  hint?: ReactNode
  error?: ReactNode
  /** The field must be filled: a red star after the label. */
  required?: boolean
  /** The field may stay empty: "(optional)" after the label. */
  optional?: boolean
  children: ReactNode
}) {
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
        <FieldNeed required={required} optional={optional} />
      </label>
      {children}
      {error ? (
        <span id={`${id}-error`} role="alert" className="text-[13px] text-destructive">
          {error}
        </span>
      ) : hint ? (
        <span id={`${id}-hint`} className="text-[13px] text-muted-foreground">
          {hint}
        </span>
      ) : null}
    </div>
  )
}

/** Fields side by side (two at 1440, one under the other on the phone). */
export function FieldRow({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-[repeat(auto-fit,minmax(min(200px,100%),1fr))] gap-4">{children}</div>
}

/** A native select drawn like the inputs, with the chevron at the end. */
export function NativeSelect({
  id,
  value,
  onChange,
  children,
  disabled,
  invalid,
  describedBy,
  label,
}: {
  id: string
  value: string
  onChange: (value: string) => void
  children: ReactNode
  disabled?: boolean
  invalid?: boolean
  describedBy?: string
  /** The name read out when no <label> points at the select. */
  label?: string
}) {
  return (
    <div className="relative">
      <select
        id={id}
        value={value}
        aria-label={label}
        disabled={disabled}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        onChange={(e) => onChange(e.target.value)}
        className="box-border h-11 w-full appearance-none border border-input bg-card ps-3.5 pe-11 text-[15px] text-foreground outline-none focus:border-primary focus:shadow-[0_0_0_3px_rgba(77,114,150,.2)] disabled:bg-secondary disabled:text-muted-foreground aria-invalid:border-destructive"
      >
        {children}
      </select>
      <ChevronDown
        aria-hidden="true"
        className="pointer-events-none absolute end-3.5 top-3 size-5 text-muted-foreground"
        strokeWidth={1.8}
      />
    </div>
  )
}

/** The form's buttons, at the end of the row. */
export function FormButtons({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap justify-end gap-3">{children}</div>
}

/**
 * The phone's bottom bar for a form's main buttons (Send report, Approve),
 * in place of the tabs. On the desktop the buttons stay in the form.
 */
export function PhoneActionBar({ children }: { children: ReactNode }) {
  // In a popup the buttons stay in it, held at its bottom while the form scrolls.
  if (useContext(InPopupContext))
    return <div className="sticky -bottom-4 z-10 -mx-4 -mb-4 flex gap-2.5 border-t border-border bg-card px-4 py-3 desk:hidden [&>*]:flex-1">{children}</div>
  return (
    <>
      <div aria-hidden="true" className="h-[calc(76px+env(safe-area-inset-bottom))] desk:hidden" />
      <div className="fixed inset-x-0 bottom-0 z-30 flex gap-2.5 border-t border-border bg-card px-4 pt-4 pb-[calc(16px+env(safe-area-inset-bottom))] desk:hidden [&>*]:flex-1">
        {children}
      </div>
    </>
  )
}

/** A choice of a few options as large buttons in a grid (priority). */
export function Segmented<K extends string>({
  label,
  options,
  value,
  onChange,
  disabled = false,
}: {
  label: string
  options: { key: K; label: ReactNode }[]
  value: K
  onChange: (key: K) => void
  /** A real disabled state: no click and no keyboard. */
  disabled?: boolean
}) {
  return (
    <div role="group" aria-label={label} className="grid grid-cols-2 gap-2">
      {options.map((option) => {
        const on = option.key === value
        return (
          <button
            key={option.key}
            type="button"
            aria-pressed={on}
            disabled={disabled}
            onClick={() => onChange(option.key)}
            className={`am-seg flex h-12 cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 items-center justify-center gap-1.5 border px-3 text-[15px] ${on ? "border-primary bg-primary/8 font-semibold text-primary-hover" : "border-border bg-card font-medium text-foreground"}`}
          >
            {on && <Check aria-hidden="true" className="size-4" strokeWidth={1.8} />}
            {option.label}
          </button>
        )
      })}
    </div>
  )
}

/**
 * An email that may wrap: it breaks after the "@" first (worker.audit@ /
 * example.com), not in the middle of a word, and only then wherever it must.
 */
export function EmailText({ email }: { email: string }) {
  const at = email.indexOf("@")
  if (at < 0) return <bdi dir="ltr">{email}</bdi>
  return (
    <bdi dir="ltr" className="[overflow-wrap:break-word]">
      {email.slice(0, at + 1)}
      <wbr />
      {email.slice(at + 1)}
    </bdi>
  )
}
