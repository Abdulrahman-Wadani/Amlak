import { createFileRoute, Link } from "@tanstack/react-router"
import { msg } from "@lingui/core/macro"
import { useLingui } from "@lingui/react"
import { Trans } from "@lingui/react/macro"
import { CalendarClock, Camera, Check, ChevronDown, ExternalLink, Mic, ReceiptText, UserRoundCheck, Wrench } from "lucide-react"
import { type ReactNode, useEffect, useRef } from "react"
import { cn } from "cn"
import { useAuth } from "@/lib/auth"
import { LanguageButton } from "@/components/auth-layout"
import { AmlakMark } from "@/components/amlak-mark"
import { buttonVariants } from "@/components/ui/button"

export const Route = createFileRoute("/")({
  component: Landing,
})

// A visible keyboard focus on every link and button: blue on light ground, white on the navy.
const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-primary"
const FOCUS_ON_DARK = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-white"

// One width and one side gutter for every section, so all their edges line up.
const CONTAINER = "mx-auto box-border w-full max-w-6xl px-4 desk:px-8"

const H2 = "m-0 text-[28px] leading-[1.35] font-bold [text-wrap:balance] desk:text-[38px]"
const LEAD = "m-0 text-lg leading-[1.7] text-muted-foreground"

const QUESTIONS = [
  { q: msg`Do I need to install an app?`, a: msg`No. Amlak opens in the browser on your phone or computer.` },
  { q: msg`I have one chalet. Is Amlak for me?`, a: msg`Yes. Start with one place and add more whenever you like.` },
  { q: msg`Do my workers sign up on their own?`, a: msg`No. You invite each worker by email, and they join your places.` },
  { q: msg`Does it connect to booking platforms?`, a: msg`Not for now. You log your bookings in Amlak.` },
] as const

// The year for the footer, read once when the page loads.
const year = new Date().getFullYear()

const TEAM = [
  { name: "Abdulrahman Wadani", user: "Abdulrahman-Wadani" },
  { name: "Abdulwahab Al Matrudi", user: "wahabxvii" },
  { name: "Azzam Al Duyuli", user: "CyberSpace0" },
] as const

function Landing() {
  return (
    <div className="am-landing flex min-h-screen flex-col bg-card text-[16px] leading-[1.6] text-foreground">
      <SiteHeader />
      <main className="flex flex-1 flex-col">
        <Hero />
        <Problem />
        <Bookings />
        <Maintenance />
        <Money />
        <Workers />
        <Start />
        <Questions />
        <Team />
        <Closing />
      </main>
      <SiteFooter />
    </div>
  )
}

function Brand({ onDark = false, still = false }: { onDark?: boolean; still?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      {/* The header's mark builds itself once on arrival; the footer's stays still. */}
      <AmlakMark onDark={onDark} build={!still} className="size-[30px] desk:size-9" />
      <span className={cn("text-[22px] leading-none font-extrabold", onDark ? "text-white" : "text-foreground")}>
        <Trans comment="Brand wordmark, Latin letters only in English">Amlak</Trans>
      </span>
    </span>
  )
}

/** Marks a group that comes in once when it scrolls into view (.am-inview in motion.css). */
function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (typeof IntersectionObserver === "undefined") {
      el.dataset.shown = ""
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          el.dataset.shown = ""
          observer.disconnect()
        }
      },
      // Start only once the group is a third of the way up the screen, so the reader sees it happen.
      { rootMargin: "0px 0px -33% 0px" },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  return ref
}

/** The page's one call to action; signed in, the way back into the app. */
function MainCall({ onDark = false }: { onDark?: boolean }) {
  const { user } = useAuth()
  const className = cn(buttonVariants({ size: "lg" }), "h-12 px-7 text-base", onDark ? FOCUS_ON_DARK : FOCUS)
  if (user) {
    return (
      <Link to="/home" className={className}>
        <Trans>Go to your home</Trans>
      </Link>
    )
  }
  return (
    <Link to="/signup" className={className}>
      <Trans>Add your first place</Trans>
    </Link>
  )
}

function SiteHeader() {
  const { user } = useAuth()
  return (
    <header className="sticky top-0 z-20 border-b border-border bg-card/95 backdrop-blur">
      <div className={cn(CONTAINER, "flex h-16 items-center justify-between gap-3 desk:h-[72px]")}>
        <Link to="/" className={cn("flex min-h-11 items-center text-foreground no-underline", FOCUS)}>
          <Brand />
        </Link>
        <div className="flex items-center gap-2">
          <LanguageButton />
          {user ? (
            <Link to="/home" className={cn(buttonVariants({ variant: "outline", size: "sm" }), FOCUS)}>
              <Trans>Home</Trans>
            </Link>
          ) : (
            <Link to="/signin" className={cn(buttonVariants({ variant: "outline", size: "sm" }), FOCUS)}>
              <Trans>Sign in</Trans>
            </Link>
          )}
        </div>
      </div>
    </header>
  )
}

/** A real screen of the app, in the page's language. */
function Screen({
  name,
  width,
  height,
  alt,
  eager = false,
}: {
  name: string
  width: number
  height: number
  alt: string
  eager?: boolean
}) {
  const { i18n } = useLingui()
  const lang = i18n.locale === "ar" ? "ar" : "en"
  return (
    <img
      src={`/landing/${name}-${lang}.webp`}
      width={width}
      height={height}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      className="block h-auto w-full max-w-full"
    />
  )
}

function BrowserFrame({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("overflow-hidden rounded-xl border border-border bg-card shadow-[0_30px_70px_-30px_rgba(27,36,48,0.45)]", className)}>
      <div className="flex h-8 items-center gap-1.5 border-b border-border bg-secondary px-3.5" aria-hidden="true">
        <span className="size-2.5 rounded-full bg-[#d3d9e2]" />
        <span className="size-2.5 rounded-full bg-[#d3d9e2]" />
        <span className="size-2.5 rounded-full bg-[#d3d9e2]" />
      </div>
      {children}
    </div>
  )
}

function PhoneFrame({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-[32px] border-[9px] border-foreground bg-card shadow-[0_30px_60px_-25px_rgba(27,36,48,0.6)]",
        className,
      )}
    >
      {children}
    </div>
  )
}

function Hero() {
  const { i18n } = useLingui()
  return (
    <section className="overflow-hidden pt-14 desk:pt-24">
      <div className={cn(CONTAINER, "flex flex-col items-center gap-6 text-center")}>
        <h1 className="am-rise m-0 max-w-[15em] text-[34px] leading-[1.3] font-extrabold [text-wrap:balance] desk:text-[60px] desk:leading-[1.2]">
          <Trans>Manage your properties day to day without a notebook or WhatsApp.</Trans>
        </h1>
        <p className="am-rise m-0 max-w-[34em] text-lg leading-[1.7] text-muted-foreground [animation-delay:60ms] desk:text-xl">
          <Trans>Bookings, maintenance and expenses for your chalets and rest houses, in one app for you and your workers.</Trans>
        </p>
        <div className="am-rise mt-2 [animation-delay:110ms]">
          <MainCall />
        </div>
      </div>
      {/* The product, big: the home screen on a computer, over a soft panel. */}
      <div className={cn(CONTAINER, "am-rise relative mt-14 [animation-delay:180ms] desk:mt-20")}>
        <div aria-hidden="true" className="absolute inset-x-4 top-24 bottom-0 rounded-t-[28px] bg-secondary desk:inset-x-8" />
        <div className="relative px-3 desk:px-16">
          {/* Phones get the app's own phone screen; computers the desktop one. */}
          <PhoneFrame className="mx-auto w-full max-w-[300px] desk:hidden">
            <Screen name="phone-home" eager width={780} height={1380} alt={i18n._(msg`The Amlak home screen on a phone.`)} />
          </PhoneFrame>
          <BrowserFrame className="hidden desk:block">
            <Screen
              name="home"
              eager
              width={1280}
              height={547}
              alt={i18n._(msg`The Amlak home screen: tickets waiting for review, today's bookings, maintenance spending and the month's profit.`)}
            />
          </BrowserFrame>
        </div>
      </div>
    </section>
  )
}

/** How it goes today, as three messages a manager knows. */
function Problem() {
  const bubbles = useReveal<HTMLDivElement>()
  return (
    <section className="bg-secondary py-20 desk:py-28">
      <div className={cn(CONTAINER, "grid items-center gap-12 desk:grid-cols-2 desk:gap-16")}>
        <div className="flex flex-col gap-4">
          <h2 className={H2}>
            <Trans>The booking is in WhatsApp, the fault is in a voice note, and the receipt is in your pocket.</Trans>
          </h2>
          <p className={LEAD}>
            <Trans>That is how most chalets are run today. And the first to find the broken AC is the guest.</Trans>
          </p>
        </div>
        <div ref={bubbles} aria-hidden="true" className="am-inview mx-auto flex w-full max-w-[400px] flex-col gap-3">
          <div className="max-w-[85%] self-start rounded-2xl rounded-ss-sm bg-card px-4 py-3 shadow-sm">
            <Trans>Is the chalet free on Thursday night?</Trans>
          </div>
          <div className="flex w-[70%] items-center gap-3 self-end rounded-2xl rounded-se-sm bg-[#d9e6f2] px-4 py-3 shadow-sm">
            <span className="flex size-8 flex-none items-center justify-center rounded-full bg-primary text-white">
              <Mic className="size-4" />
            </span>
            <span className="flex h-6 flex-1 items-center gap-[3px]">
              {[8, 14, 20, 12, 18, 24, 10, 16, 22, 12, 8, 18, 14, 20, 10].map((h, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: a fixed waveform drawing
                <span key={i} className="w-[3px] rounded-full bg-primary/60" style={{ height: h }} />
              ))}
            </span>
            <span className="font-mono text-xs text-muted-foreground">0:42</span>
          </div>
          <div className="flex max-w-[85%] items-center gap-3 self-start rounded-2xl rounded-ss-sm bg-card px-4 py-3 shadow-sm">
            <ReceiptText className="size-5 flex-none text-muted-foreground" />
            <Trans>The plumber's bill: 350</Trans>
          </div>
        </div>
      </div>
    </section>
  )
}

/** A feature: words on one side, its picture in a soft panel on the other. Flip changes the sides. */
function Feature({
  id,
  title,
  children,
  visual,
  flip = false,
}: {
  id?: string
  title: ReactNode
  children: ReactNode
  visual: ReactNode
  flip?: boolean
}) {
  const row = useReveal<HTMLDivElement>()
  return (
    <section id={id} className="scroll-mt-20 py-20 desk:py-28">
      <div
        ref={row}
        className={cn(
          CONTAINER,
          "am-inview grid items-center gap-10 desk:gap-16",
          flip ? "desk:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]" : "desk:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]",
        )}
      >
        <div className={cn("flex min-w-0 flex-col gap-5", flip && "desk:order-2")}>
          <h2 className={H2}>{title}</h2>
          {children}
        </div>
        <div className="min-w-0 rounded-[24px] bg-secondary p-4 desk:p-10">{visual}</div>
      </div>
    </section>
  )
}

function Bookings() {
  const { i18n } = useLingui()
  return (
    <Feature
      id="bookings"
      title={<Trans>One calendar for each place, never two stays on the same night.</Trans>}
      visual={
        <>
          <PhoneFrame className="mx-auto w-full max-w-[300px] desk:hidden">
            <Screen name="phone-calendar" width={780} height={970} alt={i18n._(msg`The Amlak booking calendar on a phone.`)} />
          </PhoneFrame>
          <BrowserFrame className="hidden desk:block">
          <Screen
            name="calendar"
            width={1182}
            height={736}
            alt={i18n._(msg`The Amlak booking calendar for one villa: each stay as a bar with the guest's name, and repair days marked.`)}
          />
          </BrowserFrame>
        </>
      }
    >
      <p className={LEAD}>
        <Trans>Log the booking. If it clashes with another stay or a planned repair, Amlak refuses it.</Trans>
      </p>
    </Feature>
  )
}

/** One ticket's history, drawn here as the ticket page tells it. */
function TicketCard() {
  const { i18n } = useLingui()
  const steps = [
    { icon: Camera, text: msg`Rahim reported it with two photos` },
    { icon: UserRoundCheck, text: msg`You approved it for Thursday` },
    { icon: Wrench, text: msg`Salem fixed it` },
  ]
  return (
    <div
      aria-hidden="true"
      className="mx-auto flex max-w-[460px] flex-col gap-6 rounded-xl border border-border bg-card p-5 shadow-[0_24px_50px_-30px_rgba(27,36,48,0.5)] desk:p-7"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <span className="text-lg font-bold">
            <Trans>The hall AC is not cooling</Trans>
          </span>
          <span className="text-sm text-muted-foreground">
            <Trans>Al Nakheel Chalet</Trans>
          </span>
        </div>
        <span className="flex-none rounded-full bg-good-50 px-3 py-1 text-xs font-semibold text-good-700">
          <Trans>Resolved</Trans>
        </span>
      </div>
      <ol className="m-0 flex list-none flex-col p-0">
        {steps.map((step) => (
          <li key={step.text.id} className="flex items-center gap-3 border-s-2 border-good/40 ps-4 pb-5 last:pb-0 relative">
            <span className="absolute -start-[17px] flex size-8 items-center justify-center rounded-full border-2 border-card bg-good-50 text-good-700">
              <step.icon className="size-4" />
            </span>
            <span className="ps-4 font-semibold">{i18n._(step.text)}</span>
          </li>
        ))}
      </ol>
    </div>
  )
}

function Maintenance() {
  const { i18n } = useLingui()
  const points = [
    { icon: Camera, text: msg`Your worker reports it from their phone, with photos.` },
    { icon: UserRoundCheck, text: msg`You approve it and choose who fixes it and when.` },
    { icon: Check, text: msg`The ticket is resolved.` },
    { icon: CalendarClock, text: msg`Regular servicing, like cleaning the ACs every three months, opens its own ticket before it is due.` },
  ]
  return (
    <Feature id="maintenance" flip title={<Trans>Your worker photographs the fault, and you know before the guest.</Trans>} visual={<TicketCard />}>
      <ul className="m-0 flex list-none flex-col gap-4 p-0">
        {points.map((point) => (
          <li key={point.text.id} className="flex items-start gap-3 text-lg leading-[1.6]">
            <span className="mt-0.5 flex size-8 flex-none items-center justify-center rounded-full bg-secondary text-primary">
              <point.icon aria-hidden="true" className="size-4" />
            </span>
            <span>{i18n._(point.text)}</span>
          </li>
        ))}
      </ul>
    </Feature>
  )
}

/** The month's numbers for three places, drawn here as the reports page shows them. */
function MoneyCard() {
  const { i18n } = useLingui()
  const rows = [
    { place: msg`Al Nakheel Chalet`, income: 18400, expenses: 3250 },
    { place: msg`Al Rawda Rest House`, income: 12900, expenses: 4100 },
    { place: msg`Corniche Apartment`, income: 7600, expenses: 900 },
  ]
  const max = 18400
  // Latin digits in both languages, as everywhere in the app.
  const number = new Intl.NumberFormat("en-US")
  return (
    <div
      aria-hidden="true"
      className="mx-auto flex max-w-[520px] flex-col gap-5 rounded-xl border border-border bg-card p-5 shadow-[0_24px_50px_-30px_rgba(27,36,48,0.5)] desk:p-6"
    >
      <div className="flex items-center justify-between">
        <span className="text-lg font-bold">
          <Trans>This month</Trans>
        </span>
        <span className="flex gap-4 text-xs font-semibold text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-sm bg-primary" />
            <Trans>Income</Trans>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-sm bg-gold" />
            <Trans>Expenses</Trans>
          </span>
        </span>
      </div>
      {rows.map((row) => (
        <div key={row.place.id} className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between gap-3">
            <span className="font-semibold">{i18n._(row.place)}</span>
            <span className="text-sm text-muted-foreground">
              <Trans>Profit</Trans> <span className="font-mono font-semibold text-good-700">{number.format(row.income - row.expenses)}</span>
            </span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="h-2.5 rounded-full bg-primary" style={{ width: `${(row.income / max) * 100}%` }} />
            <span className="h-2.5 rounded-full bg-gold" style={{ width: `${(row.expenses / max) * 100}%` }} />
          </div>
        </div>
      ))}
    </div>
  )
}

function Money() {
  return (
    <Feature id="money" title={<Trans>How much each chalet made this month.</Trans>} visual={<MoneyCard />}>
      <p className={LEAD}>
        <Trans>Log each expense with a photo of the receipt, and Amlak works out the income, expenses and profit for each place, every month.</Trans>
      </p>
    </Feature>
  )
}

/** The page's one dark band: the worker's side. */
function Workers() {
  const { i18n } = useLingui()
  const row = useReveal<HTMLDivElement>()
  return (
    <section id="workers" className="scroll-mt-20 bg-foreground text-white">
      <div ref={row} className={cn(CONTAINER, "am-inview grid items-center gap-12 py-20 desk:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] desk:py-24")}>
        <div className="flex flex-col gap-5">
          <h2 className={cn(H2, "text-white")}>
            <Trans>Your workers use Amlak in their own language.</Trans>
          </h2>
          <p className="m-0 text-lg leading-[1.7] text-info-200">
            <Trans>Invite a worker by email, and they see only the places you assign them. The app and its alerts reach them in Arabic or English.</Trans>
          </p>
        </div>
        <PhoneFrame className="mx-auto w-full max-w-[280px] border-[#33404f]">
          <Screen name="phone-home" width={780} height={1380} alt={i18n._(msg`The Amlak home screen on a phone.`)} />
        </PhoneFrame>
      </div>
    </section>
  )
}

function Start() {
  const steps = useReveal<HTMLOListElement>()
  const { i18n } = useLingui()
  const items = [msg`Create your account and confirm your email.`, msg`Add your chalet or rest house and what is in it.`, msg`Invite your workers.`]
  return (
    <section id="start" className="scroll-mt-20 py-20 desk:py-28">
      <div className={cn(CONTAINER, "flex flex-col gap-10")}>
        <h2 className={H2}>
          <Trans>How to start</Trans>
        </h2>
        <ol ref={steps} className="am-inview m-0 grid list-none gap-6 p-0 desk:grid-cols-3">
          {items.map((item, index) => (
            <li key={item.id} className="flex items-center gap-4 rounded-2xl bg-secondary p-6">
              <span
                aria-hidden="true"
                className="flex size-11 flex-none items-center justify-center rounded-full bg-foreground font-mono text-lg font-semibold text-white"
              >
                {index + 1}
              </span>
              <span className="text-lg font-semibold">{i18n._(item)}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

function Questions() {
  const { i18n } = useLingui()
  return (
    <section id="questions" className="scroll-mt-20 pb-20 desk:pb-28">
      <div className={cn(CONTAINER, "grid gap-8 desk:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] desk:gap-16")}>
        <h2 className={H2}>
          <Trans>Questions</Trans>
        </h2>
        <div className="flex flex-col border-t border-border">
          {QUESTIONS.map((item) => (
            <details key={item.q.id} className="group border-b border-border">
              <summary
                className={cn(
                  "flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4 text-lg font-semibold [&::-webkit-details-marker]:hidden",
                  FOCUS,
                )}
              >
                {i18n._(item.q)}
                <ChevronDown
                  aria-hidden="true"
                  className="size-5 flex-none text-muted-foreground transition-transform duration-200 group-open:rotate-180"
                />
              </summary>
              <p className="m-0 pb-5 text-muted-foreground">{i18n._(item.a)}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}

function Team() {
  const cards = useReveal<HTMLUListElement>()
  return (
    <section id="team" className="scroll-mt-20 bg-secondary py-20 desk:py-24">
      <div className={cn(CONTAINER, "flex flex-col gap-10")}>
        <h2 className={H2}>
          <Trans>The Amlak team</Trans>
        </h2>
        <ul ref={cards} className="am-inview m-0 grid list-none gap-5 p-0 desk:grid-cols-3">
          {TEAM.map((person) => (
            <li key={person.user}>
              <a
                href={`https://github.com/${person.user}`}
                target="_blank"
                rel="noreferrer"
                className={cn("am-lift flex items-center gap-4 rounded-2xl border border-border bg-card p-5 text-foreground no-underline", FOCUS)}
              >
                <img
                  src={`/landing/team/${person.user}.webp`}
                  width={160}
                  height={160}
                  alt=""
                  loading="lazy"
                  className="size-16 flex-none rounded-full border border-border bg-secondary"
                />
                <span className="flex min-w-0 flex-col gap-1">
                  <span className="text-lg font-bold">{person.name}</span>
                  <span className="flex items-center gap-1.5 text-sm text-muted-foreground" dir="ltr">
                    @{person.user}
                    <ExternalLink aria-hidden="true" className="size-3.5" />
                  </span>
                </span>
                <span className="sr-only">
                  <Trans>(GitHub, opens in a new tab)</Trans>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function Closing() {
  return (
    <section className="py-20 desk:py-28">
      <div className={CONTAINER}>
        <div className="flex flex-col items-center gap-7 rounded-[28px] bg-secondary px-6 py-16 text-center desk:py-20">
          <h2 className={H2}>
            <Trans>Add your first chalet today.</Trans>
          </h2>
          <MainCall />
        </div>
      </div>
    </section>
  )
}

/**
 * A link to a section of this page. It glides there (instant under reduced motion, from motion.css)
 * without writing the section into the address, so a reload starts at the top again.
 * Focus moves to the section, so the keyboard carries on from where the reader lands.
 */
function SectionLink({ href, className, children }: { href: `#${string}`; className: string; children: ReactNode }) {
  return (
    <a
      href={href}
      className={className}
      onClick={(event) => {
        const target = document.getElementById(href.slice(1))
        if (!target) return
        event.preventDefault()
        target.scrollIntoView({ block: "start" })
        target.setAttribute("tabindex", "-1")
        target.focus({ preventScroll: true })
      }}
    >
      {children}
    </a>
  )
}

/** The footer: the brand and its line, three columns of links, then the copyright and the language. */
function SiteFooter() {
  const { i18n } = useLingui()
  const { user } = useAuth()
  const link = cn("inline-flex min-h-9 items-center text-info-200 no-underline hover:text-white", FOCUS_ON_DARK)
  const heading = "m-0 text-sm font-bold text-white"
  const product: { href: `#${string}`; label: ReturnType<typeof msg> }[] = [
    { href: "#bookings", label: msg`Bookings` },
    { href: "#maintenance", label: msg`Maintenance` },
    { href: "#money", label: msg`Profit` },
    { href: "#workers", label: msg`Workers` },
  ]
  return (
    <footer className="bg-foreground text-white">
      <div className={cn(CONTAINER, "grid grid-cols-2 gap-x-6 gap-y-10 pt-16 pb-10 desk:grid-cols-[minmax(0,4fr)_repeat(3,minmax(0,2fr))] desk:gap-10 desk:pt-20")}>
        <div className="col-span-2 flex max-w-[22em] flex-col gap-4 desk:col-span-1">
          <Brand onDark still />
          <p className="m-0 text-info-200">
            <Trans>Bookings, maintenance and expenses for your chalets and rest houses, in one app for you and your workers.</Trans>
          </p>
        </div>
        <nav aria-label={i18n._(msg`Product`)} className="flex flex-col gap-3">
          <h2 className={heading}>
            <Trans>Product</Trans>
          </h2>
          <ul className="m-0 flex list-none flex-col gap-1 p-0">
            {product.map((item) => (
              <li key={item.href}>
                <SectionLink href={item.href} className={link}>
                  {i18n._(item.label)}
                </SectionLink>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label={i18n._(msg`Account`)} className="flex flex-col gap-3">
          <h2 className={heading}>
            <Trans>Account</Trans>
          </h2>
          <ul className="m-0 flex list-none flex-col gap-1 p-0">
            {user ? (
              <li>
                <Link to="/home" className={link}>
                  <Trans>Go to your home</Trans>
                </Link>
              </li>
            ) : (
              <>
                <li>
                  <Link to="/signup" className={link}>
                    <Trans>Create a manager account</Trans>
                  </Link>
                </li>
                <li>
                  <Link to="/signin" className={link}>
                    <Trans>Sign in</Trans>
                  </Link>
                </li>
              </>
            )}
            <li>
              <SectionLink href="#start" className={link}>
                <Trans>How to start</Trans>
              </SectionLink>
            </li>
            <li>
              <SectionLink href="#questions" className={link}>
                <Trans>Questions</Trans>
              </SectionLink>
            </li>
          </ul>
        </nav>
        <nav aria-label={i18n._(msg`The Amlak team`)} className="col-span-2 flex flex-col gap-3 desk:col-span-1">
          <h2 className={heading}>
            <Trans>Team</Trans>
          </h2>
          <ul className="m-0 flex list-none flex-col gap-1 p-0">
            {TEAM.map((person) => (
              <li key={person.user}>
                <a href={`https://github.com/${person.user}`} target="_blank" rel="noreferrer" className={cn(link, "gap-1.5")}>
                  {person.name}
                  <ExternalLink aria-hidden="true" className="size-3.5" />
                  <span className="sr-only">
                    <Trans>(GitHub, opens in a new tab)</Trans>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className={CONTAINER}>
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/15 py-6">
        <p className="m-0 text-sm text-info-200">
          <Trans>© {year} Amlak. All rights reserved.</Trans>
        </p>
        <LanguageButton onDark />
        </div>
      </div>
    </footer>
  )
}
