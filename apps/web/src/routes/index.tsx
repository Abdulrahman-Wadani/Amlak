import { createFileRoute, Link } from "@tanstack/react-router"
import { msg } from "@lingui/core/macro"
import { useLingui } from "@lingui/react"
import { Trans } from "@lingui/react/macro"
import { Bell, CalendarClock, Check, ExternalLink, ReceiptText, Wrench, X, type LucideIcon } from "lucide-react"
import type { ReactNode } from "react"
import { cn } from "cn"
import { useAuth } from "@/lib/auth"
import { LanguageButton } from "@/components/auth-layout"
import { buttonVariants } from "@/components/ui/button"

export const Route = createFileRoute("/")({
  component: Landing,
})

// A visible keyboard focus on every call to action: blue on light ground, white on the navy.
const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-primary"
const FOCUS_ON_DARK = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-white"

// One width and one side gutter for the header, the hero, every section and the footer, so all their edges line up.
const CONTAINER = "mx-auto box-border w-full max-w-6xl px-4 desk:px-8"

// What changes for an owner, before and after: the page's one comparison.
const SWAPS = [
  {
    label: msg`Maintenance`,
    before: msg`A broken tap is reported by phone or chat, then forgotten.`,
    after: msg`One ticket with photos, an assigned worker, a due date and a clear status.`,
  },
  {
    label: msg`Bookings`,
    before: msg`Stays on paper or in chats end up on the same dates.`,
    after: msg`One calendar that refuses overlapping stays and repairs on booked days.`,
  },
  {
    label: msg`Money`,
    before: msg`Income and expenses in separate notebooks, so the profit is a guess.`,
    after: msg`Income, expenses and profit for each place, in Saudi riyals.`,
  },
] as const

// Three product moments next to the calendar; the rest of the app is behind them.
const MOMENTS: { icon: LucideIcon; title: ReturnType<typeof msg>; text: ReturnType<typeof msg> }[] = [
  {
    icon: Wrench,
    title: msg`Maintenance tickets with photos`,
    text: msg`Workers report damage from their phone. You approve, assign a due date and close it with after-photos and the cost.`,
  },
  {
    icon: CalendarClock,
    title: msg`Preventive maintenance`,
    text: msg`Set how often each asset is serviced; the ticket opens by itself before it is due.`,
  },
  {
    icon: ReceiptText,
    title: msg`Expenses and reports`,
    text: msg`Log expenses with receipt photos and see each month's income, expenses and profit.`,
  },
]

const STEPS = [
  {
    title: msg`Create a manager account`,
    text: msg`Sign up with your email and enter the code we send you.`,
  },
  {
    title: msg`Add your places`,
    text: msg`Add each place and the assets inside it.`,
  },
  {
    title: msg`Invite your workers`,
    text: msg`They get an email and join your places; workers do not sign up on their own.`,
  },
] as const

function Landing() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-[15px] leading-[1.6] text-foreground">
      <SiteHeader />
      <main className="flex flex-1 flex-col">
        <Hero />
        <Why />
        <Features />
        <HowItWorks />
      </main>
      <SiteFooter />
    </div>
  )
}

function Brand({ onDark = false }: { onDark?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <span
        aria-hidden="true"
        className={cn(
          "flex size-[30px] flex-none items-center justify-center text-base leading-none font-extrabold desk:size-9 desk:text-[19px]",
          onDark ? "bg-white text-foreground" : "bg-foreground text-white"
        )}
      >
        <Trans comment="Brand glyph: negative-space letter inside the white tile; Arabic uses the letter أ">A</Trans>
      </span>
      <span className={cn("text-[22px] leading-none font-extrabold", onDark ? "text-white" : "text-foreground")}>
        <Trans comment="Brand wordmark, Latin letters only in English">Amlak</Trans>
      </span>
    </span>
  )
}

function SectionLinks({ className }: { className: string }) {
  const { i18n } = useLingui()
  const links = [
    { href: "#why", label: i18n._(msg`Why Amlak`) },
    { href: "#features", label: i18n._(msg`Features`) },
    { href: "#how", label: i18n._(msg`How it works`) },
  ]
  return (
    <nav aria-label={i18n._(msg`Main`)} className={className}>
      {links.map((link) => (
        <a
          key={link.href}
          href={link.href}
          className="am-nav inline-flex min-h-11 items-center px-3 text-sm font-semibold text-foreground no-underline"
        >
          {link.label}
        </a>
      ))}
    </nav>
  )
}

/** Signed in: one way back into the app. Signed out: create an account, or sign in. */
function Calls({ onDark = false }: { onDark?: boolean }) {
  const { user } = useAuth()
  const size = "lg"
  const focus = onDark ? FOCUS_ON_DARK : FOCUS
  const outline = onDark ? "border-white/45 bg-transparent text-white hover:bg-white/10" : ""
  if (user) {
    return (
      <Link to="/home" className={cn(buttonVariants({ size }), focus)}>
        <Trans>Go to your home</Trans>
      </Link>
    )
  }
  return (
    <>
      <Link to="/signup" className={cn(buttonVariants({ size }), focus)}>
        <Trans>Create a manager account</Trans>
      </Link>
      <Link to="/signin" className={cn(buttonVariants({ variant: "outline", size }), outline, focus)}>
        <Trans>Sign in</Trans>
      </Link>
    </>
  )
}

function SiteHeader() {
  const { user } = useAuth()
  return (
    <header className="sticky top-0 z-20 border-b border-border bg-card">
      <div className={cn(CONTAINER, "flex h-[64px] items-center justify-between gap-3 desk:h-[72px]")}>
        <Link to="/" className={cn("flex min-h-11 items-center text-foreground no-underline", FOCUS)}>
          <Brand />
        </Link>
        <SectionLinks className="hidden items-center gap-1 desk:flex" />
        {/* On the phone the header keeps one short action (Sign in or Home), so it never runs past the screen;
            Create a manager account is right below in the hero. */}
        <div className="flex min-w-0 items-center gap-2">
          <LanguageButton />
          {user ? (
            <Link to="/home" className={cn(buttonVariants({ size: "sm" }), FOCUS)}>
              <Trans>Home</Trans>
            </Link>
          ) : (
            <>
              <Link to="/signin" className={cn(buttonVariants({ variant: "outline", size: "sm" }), FOCUS)}>
                <Trans>Sign in</Trans>
              </Link>
              <Link to="/signup" className={cn(buttonVariants({ size: "sm" }), "hidden desk:inline-flex", FOCUS)}>
                <Trans>Create a manager account</Trans>
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  )
}

/**
 * A real screen of the app, framed like the app's cards: square, bordered, a
 * hard shadow. With `phone`, small screens get the phone screen instead, which
 * stays readable where the desktop one would shrink to a thumbnail.
 */
function Screen({
  name,
  phone,
  width,
  height,
  alt,
  eager = false,
}: {
  name: string
  phone?: string
  width: number
  height: number
  alt: string
  eager?: boolean
}) {
  const { i18n } = useLingui()
  const lang = i18n.locale === "ar" ? "ar" : "en"
  return (
    <picture className="block w-full max-w-full">
      {phone && <source media="(max-width: 69.99rem)" srcSet={`/landing/${phone}-${lang}.webp`} width={390} height={560} />}
      <img
        src={`/landing/${name}-${lang}.webp`}
        width={width}
        height={height}
        alt={alt}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        className={cn(
          "mx-auto block h-auto w-full max-w-full border border-border bg-card shadow-[4px_4px_0_rgba(27,36,48,0.18)]",
          phone && "max-desk:max-w-[390px]",
        )}
      />
    </picture>
  )
}

function Hero() {
  const { i18n } = useLingui()
  return (
    <section className="bg-foreground text-white">
      <div className={cn(CONTAINER, "grid items-center gap-10 pt-12 pb-14 desk:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] desk:pt-20 desk:pb-20")}>
        <div className="flex min-w-0 flex-col gap-5">
          <h1 className="m-0 text-[30px] leading-[1.35] font-bold [text-wrap:balance] desk:text-[46px] desk:leading-[1.25]">
            <Trans>Your places, their maintenance and their bookings, in one app.</Trans>
          </h1>
          <p className="m-0 max-w-[34em] text-lg text-info-200">
            <Trans>For property managers in Saudi Arabia and the workers who keep their places running, in Arabic and English.</Trans>
          </p>
          <div className="mt-1 flex flex-wrap gap-3">
            <Calls onDark />
          </div>
        </div>
        <Screen
          name="dashboard"
          phone="phone"
          width={1280}
          height={620}
          eager
          alt={i18n._(msg`The Amlak home screen: tickets waiting for review, today's bookings, maintenance spending and the month's profit.`)}
        />
      </div>
    </section>
  )
}

function Section({ id, title, children, band = false }: { id: string; title: ReactNode; children: ReactNode; band?: boolean }) {
  return (
    <section id={id} className={cn("scroll-mt-20 py-16 desk:py-20", band && "border-y border-border bg-card")}>
      <div className={cn(CONTAINER, "flex flex-col gap-8 desk:gap-10")}>
        <h2 className="m-0 max-w-[30em] text-[26px] leading-[1.35] font-bold [text-wrap:balance] desk:text-[34px]">{title}</h2>
        {children}
      </div>
    </section>
  )
}

function Why() {
  const { i18n } = useLingui()
  return (
    <Section id="why" title={<Trans>From scattered calls and notebooks to one clear record.</Trans>}>
      <div className="flex flex-col gap-4">
        <div className="hidden gap-6 px-6 text-sm font-semibold text-muted-foreground desk:grid desk:grid-cols-[180px_1fr_1fr]">
          <span />
          <span>
            <Trans>Without Amlak</Trans>
          </span>
          <span className="text-good-700">
            <Trans>With Amlak</Trans>
          </span>
        </div>
        {SWAPS.map((row) => (
          <div
            key={row.label.id}
            className="grid gap-3 border border-border bg-card p-5 shadow-sm desk:grid-cols-[180px_1fr_1fr] desk:items-center desk:gap-6 desk:p-6"
          >
            <h3 className="m-0 text-lg font-bold">{i18n._(row.label)}</h3>
            <p className="m-0 flex items-start gap-2.5 text-muted-foreground">
              <X aria-hidden="true" className="mt-1 size-4 flex-none text-crit" />
              <span>{i18n._(row.before)}</span>
            </p>
            <p className="m-0 flex items-start gap-2.5 font-semibold text-good-900">
              <Check aria-hidden="true" className="mt-1 size-4 flex-none text-good" />
              <span>{i18n._(row.after)}</span>
            </p>
          </div>
        ))}
      </div>
    </Section>
  )
}

function Features() {
  const { i18n } = useLingui()
  return (
    <Section id="features" title={<Trans>What you run from Amlak.</Trans>} band>
      {/* The booking calendar as it is in the app, then three short moments. */}
      <div className="grid items-center gap-6 desk:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] desk:gap-10">
        <Screen
          name="calendar"
          width={1182}
          height={736}
          alt={i18n._(msg`The Amlak booking calendar for one villa: each stay as a bar with the guest's name, and repair days marked.`)}
        />
        <div className="flex flex-col gap-3">
          <h3 className="m-0 text-xl leading-[1.4] font-bold">
            <Trans>Bookings that never overlap</Trans>
          </h3>
          <p className="m-0 text-muted-foreground">
            <Trans>
              See the month for each place, with guests, check-ins and check-outs. Amlak refuses a stay that overlaps another, and a repair on a booked day.
            </Trans>
          </p>
        </div>
      </div>
      <div className="grid gap-4 desk:grid-cols-3">
        {MOMENTS.map((moment) => (
          <article key={moment.title.id} className="flex flex-col gap-3 border border-border bg-background p-6">
            <span className="inline-flex size-11 flex-none items-center justify-center bg-info-50 text-primary [&_svg]:size-5">
              <moment.icon aria-hidden="true" />
            </span>
            <h3 className="m-0 text-lg leading-[1.4] font-bold">{i18n._(moment.title)}</h3>
            <p className="m-0 text-muted-foreground">{i18n._(moment.text)}</p>
          </article>
        ))}
      </div>
      <p className="m-0 flex items-start gap-2.5 text-muted-foreground">
        <Bell aria-hidden="true" className="mt-1 size-4 flex-none text-primary" />
        <span>
          <Trans>Reminders and overdue alerts arrive by email and in the app, in each person's own language.</Trans>
        </span>
      </p>
    </Section>
  )
}

function HowItWorks() {
  const { i18n } = useLingui()
  return (
    <Section id="how" title={<Trans>How it works</Trans>}>
      {/* A real sequence, so the steps are numbered. */}
      <ol className="m-0 grid list-none gap-4 p-0 desk:grid-cols-3">
        {STEPS.map((step, index) => (
          <li key={step.title.id} className="flex gap-4 border border-border bg-card p-5 shadow-sm">
            <span aria-hidden="true" className="font-mono text-2xl leading-none font-semibold text-info-700 tabular-nums">
              {index + 1}
            </span>
            <div className="flex flex-col gap-1">
              <h3 className="m-0 text-lg leading-[1.4] font-bold">{i18n._(step.title)}</h3>
              <p className="m-0 text-muted-foreground">{i18n._(step.text)}</p>
            </div>
          </li>
        ))}
      </ol>
    </Section>
  )
}

const TEAM = [
  { name: "Abdulrahman Wadani", href: "https://github.com/Abdulrahman-Wadani" },
  { name: "Abdulwahab Al Matrudi", href: "https://github.com/wahabxvii" },
  { name: "Azzam Al Duyuli", href: "https://github.com/CyberSpace0" },
]

function SiteFooter() {
  return (
    <footer className="bg-foreground py-14 text-white desk:py-16">
      <div className={cn(CONTAINER, "flex flex-col gap-10")}>
        <div className="flex flex-col gap-6 desk:flex-row desk:items-center desk:justify-between">
          <div className="flex max-w-[34em] flex-col gap-2">
            <h2 className="m-0 text-[26px] leading-[1.35] font-bold [text-wrap:balance] desk:text-[32px]">
              <Trans>Start with your first place today.</Trans>
            </h2>
            <p className="m-0 text-info-200">
              <Trans>Managers create an account in a minute. Workers join when their manager invites them.</Trans>
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Calls onDark />
          </div>
        </div>

        <div className="flex flex-col gap-4 border-t border-white/15 pt-8 desk:flex-row desk:items-center desk:justify-between">
          <Brand onDark />
          {/* Who built it, as a quiet line: the page is about the product. */}
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-info-200">
            <p className="m-0">
              <Trans>Built by</Trans>
            </p>
            <ul className="m-0 flex list-none flex-wrap items-center gap-x-5 p-0">
              {TEAM.map((person) => (
                <li key={person.href}>
                  <a
                    href={person.href}
                    target="_blank"
                    rel="noreferrer"
                    className={cn("inline-flex min-h-11 items-center gap-1.5 text-white underline underline-offset-4", FOCUS_ON_DARK)}
                  >
                    {person.name}
                    <ExternalLink aria-hidden="true" className="size-3.5" />
                    <span className="sr-only">
                      <Trans>(GitHub, opens in a new tab)</Trans>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </footer>
  )
}
