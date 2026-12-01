import { useEffect, useMemo, useState, type FormEvent } from "react"
import { createFileRoute, redirect } from "@tanstack/react-router"
import { Trans } from "@lingui/react/macro"
import { plural, t } from "@lingui/core/macro"
import { CircleAlert, Search, X } from "lucide-react"
import type { User } from "@amlak/shared"
import { storedUser, useAuth } from "@/lib/auth"
import { apiAllPages, sendAnnouncement } from "@/lib/api"
import { roleLabel } from "@/lib/nav"
import { useFormat } from "@/lib/format"
import { focusFirstInvalid } from "@/lib/focus"
import { errorMessage } from "@/lib/errors"
import { LIMITS, tooLong } from "@/lib/limits"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Page } from "@/components/page"
import { Field, FieldNeed, FormButtons, Panel, PanelTitle, Segmented, TwoColumns } from "@/components/panel"
import { toast } from "@/components/toast"
import { ConfirmDialog } from "@/components/states"

export const Route = createFileRoute("/_authenticated/announcements")({
  beforeLoad: () => {
    if (storedUser()?.role !== "ADMIN") throw redirect({ to: "/home" })
  },
  component: Announcements,
})

type Audience = "EVERYONE" | "MANAGER" | "WORKER" | "CHOSEN"
type FieldKey = "titleEn" | "messageEn" | "titleAr" | "messageAr" | "chosen"

/** The API takes at most this many user ids in one announcement. */
const MAX_IDS = 1000

/**
 * A new announcement, delivered as an in-app notification. Each user reads
 * it in their own language, so it is written in both.
 */
function Announcements() {
  const { accessToken } = useAuth()
  const { lang } = useFormat()
  const [audience, setAudience] = useState<Audience>("EVERYONE")
  const [titleEn, setTitleEn] = useState("")
  const [messageEn, setMessageEn] = useState("")
  const [titleAr, setTitleAr] = useState("")
  const [messageAr, setMessageAr] = useState("")
  const [errors, setErrors] = useState<Partial<Record<FieldKey, string>>>({})
  const [error, setError] = useState("")
  const [sending, setSending] = useState(false)
  // Active managers and workers: who "Everyone" and "Chosen users" can reach.
  const [users, setUsers] = useState<User[] | null>(null)
  const [chosen, setChosen] = useState<string[]>([])
  const [search, setSearch] = useState("")
  const [confirming, setConfirming] = useState(false)

  useEffect(() => {
    if (!accessToken) return
    let alive = true
    apiAllPages<User>("/users", accessToken)
      .then((list) => alive && setUsers(list.filter((u) => u.status === "ACTIVE" && u.role !== "ADMIN")))
      .catch(() => alive && setUsers([]))
    return () => {
      alive = false
    }
  }, [accessToken])

  // The people this announcement goes to, so the confirmation can say how many.
  const recipients = useMemo(() => {
    const list = users ?? []
    if (audience === "CHOSEN") return list.filter((u) => chosen.includes(u.id))
    if (audience === "EVERYONE") return list
    return list.filter((u) => u.role === audience)
  }, [users, audience, chosen])

  const matches = useMemo(() => {
    const words = search.trim().toLowerCase()
    if (!words) return []
    return (users ?? [])
      .filter((u) => !chosen.includes(u.id) && (u.fullname.toLowerCase().includes(words) || u.email.toLowerCase().includes(words)))
      .slice(0, 8)
  }, [users, search, chosen])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!accessToken) return
    const next: Partial<Record<FieldKey, string>> = {}
    next.titleEn = titleEn.trim() ? tooLong(titleEn, LIMITS.title) : t`Write the title in English.`
    next.messageEn = messageEn.trim() ? tooLong(messageEn, LIMITS.message) : t`Write the text in English.`
    next.titleAr = titleAr.trim() ? tooLong(titleAr, LIMITS.title) : t`Write the title in Arabic.`
    next.messageAr = messageAr.trim() ? tooLong(messageAr, LIMITS.message) : t`Write the text in Arabic.`
    if (audience === "CHOSEN" && chosen.length === 0) next.chosen = t`Choose at least one user.`
    setErrors(next)
    if (Object.values(next).some(Boolean)) return focusFirstInvalid(event.currentTarget)
    // Ask first: an announcement cannot be taken back.
    setConfirming(true)
  }

  async function send() {
    if (!accessToken) return
    setConfirming(false)
    setSending(true)
    setError("")
    try {
      const text = {
        title_en: titleEn.trim(),
        message_en: messageEn.trim(),
        title_ar: titleAr.trim(),
        message_ar: messageAr.trim(),
      }
      let count = 0
      if (audience === "MANAGER" || audience === "WORKER") {
        count = (await sendAnnouncement(accessToken, { role: audience, ...text })).recipient_count
      } else {
        // "Everyone" (the managers and the workers) and chosen users go as one list
        // of ids, so a failure never leaves half the people with it and half without.
        const ids = recipients.map((u) => u.id)
        for (let i = 0; i < ids.length; i += MAX_IDS) {
          count += (await sendAnnouncement(accessToken, { user_ids: ids.slice(i, i + MAX_IDS), ...text })).recipient_count
        }
      }
      toast(plural(count, { 0: "Sent to no one: no active users.", one: "Sent to one user.", other: "Sent to # users." }))
      setChosen([])
      setTitleEn("")
      setMessageEn("")
      setTitleAr("")
      setMessageAr("")
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setSending(false)
    }
  }

  const invalid = (key: FieldKey, id: string) =>
    errors[key] ? { "aria-invalid": true as const, "aria-describedby": `${id}-error` } : {}

  const english = (
                <div key="en" className="flex flex-col gap-4">
                  <Field id="a-title-en" required label={<Trans>Title in English</Trans>} error={errors.titleEn}>
                    <Input id="a-title-en" maxLength={LIMITS.title} lang="en" dir="ltr" value={titleEn} onChange={(e) => setTitleEn(e.target.value)} {...invalid("titleEn", "a-title-en")} />
                  </Field>
                  <Field id="a-text-en" required label={<Trans>Text in English</Trans>} error={errors.messageEn}>
                    <Textarea id="a-text-en" maxLength={LIMITS.message} lang="en" dir="ltr" rows={3} value={messageEn} onChange={(e) => setMessageEn(e.target.value)} {...invalid("messageEn", "a-text-en")} />
                  </Field>
                </div>
  )
  const arabic = (
                <div key="ar" className="flex flex-col gap-4">
                  <Field id="a-title-ar" required label={<Trans>Title in Arabic</Trans>} error={errors.titleAr}>
                    <Input id="a-title-ar" maxLength={LIMITS.title} lang="ar" dir="rtl" value={titleAr} onChange={(e) => setTitleAr(e.target.value)} {...invalid("titleAr", "a-title-ar")} />
                  </Field>
                  <Field id="a-text-ar" required label={<Trans>Text in Arabic</Trans>} error={errors.messageAr}>
                    <Textarea id="a-text-ar" maxLength={LIMITS.message} lang="ar" dir="rtl" rows={3} value={messageAr} onChange={(e) => setMessageAr(e.target.value)} {...invalid("messageAr", "a-text-ar")} />
                  </Field>
                </div>
  )

  return (
    <Page
      title={<Trans>Announcements</Trans>}
      description={<Trans>Arrives as an in-app notification.</Trans>}
      phoneStart="logo"
      bell={false}
      phoneEnd="none"
    >
      <TwoColumns
        main={
          <Panel labelledBy="new-announcement" className="gap-4">
            <PanelTitle id="new-announcement">
              <Trans>New announcement</Trans>
            </PanelTitle>
            <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <span className="text-sm font-semibold">
                  <Trans>Send to</Trans><FieldNeed required />
                </span>
                <div className="desk:[&>div]:grid-cols-4">
                  <Segmented
                    label={t`Send to`}
                    value={audience}
                    onChange={setAudience}
                    options={[
                      { key: "EVERYONE", label: <Trans>Everyone</Trans> },
                      { key: "MANAGER", label: <Trans>Managers</Trans> },
                      { key: "WORKER", label: <Trans>Workers</Trans> },
                      { key: "CHOSEN", label: <Trans>Chosen users</Trans> },
                    ]}
                  />
                </div>
                {users && audience !== "CHOSEN" && (
                  <span className="text-[13px] text-muted-foreground">
                    {plural(recipients.length, { 0: "No active users.", one: "One active user.", other: "# active users." })}
                  </span>
                )}
              </div>
              {audience === "CHOSEN" && (
                <Field id="a-users" required label={<Trans>Users</Trans>} error={errors.chosen}>
                  <div className="flex flex-col gap-2">
                    {chosen.length > 0 && (
                      <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
                        {(users ?? [])
                          .filter((u) => chosen.includes(u.id))
                          .map((u) => (
                            <li key={u.id} className="inline-flex items-center gap-1 border border-border bg-secondary ps-2.5 text-sm">
                              <span dir="auto">{u.fullname}</span>
                              <button
                                type="button"
                                aria-label={t`Remove ${u.fullname}`}
                                onClick={() => setChosen((all) => all.filter((id) => id !== u.id))}
                                className="inline-flex size-9 cursor-pointer items-center justify-center border-0 bg-transparent text-muted-foreground hover:text-foreground"
                              >
                                <X aria-hidden="true" className="size-4" />
                              </button>
                            </li>
                          ))}
                      </ul>
                    )}
                    <div className="relative">
                      <Search aria-hidden="true" className="pointer-events-none absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        id="a-users"
                        type="search"
                        className="ps-10"
                        placeholder={t`Search by name or email`}
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        {...invalid("chosen", "a-users")}
                      />
                    </div>
                    {matches.length > 0 && (
                      <ul className="m-0 flex list-none flex-col border border-border p-0">
                        {matches.map((u) => (
                          <li key={u.id} className="border-b border-border last:border-b-0">
                            <button
                              type="button"
                              onClick={() => {
                                setChosen((all) => [...all, u.id])
                                setSearch("")
                                setErrors((e) => ({ ...e, chosen: undefined }))
                              }}
                              className="flex min-h-11 w-full cursor-pointer flex-col items-start border-0 bg-card px-3.5 py-2 text-start hover:bg-secondary"
                            >
                              <span dir="auto" className="font-semibold">{u.fullname}</span>
                              <span className="text-[13px] text-muted-foreground [overflow-wrap:anywhere]">
                                {roleLabel(u.role)}
                                {t`, `}
                                <bdi dir="ltr">{u.email}</bdi>
                              </span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </Field>
              )}
              {/* Each language's two fields together, the interface language's first, in the page's own
                  order (not only its look), so keyboard and screen readers meet them in the same order. */}
              <div className="flex flex-col gap-4">
                {lang === "ar" ? [arabic, english] : [english, arabic]}
              </div>
              {error && (
                <p role="alert" className="m-0 flex items-center gap-1.5 text-[13px] text-destructive">
                  <CircleAlert aria-hidden="true" className="size-3.5 shrink-0" />
                  {error}
                </p>
              )}
              <FormButtons>
                <Button type="submit" disabled={sending || users === null}>
                  {sending ? <Trans>Sending…</Trans> : <Trans>Send announcement</Trans>}
                </Button>
              </FormButtons>
            </form>
            <ConfirmDialog
              open={confirming}
              title={plural(recipients.length, { 0: "Send to no one?", one: "Send to one user?", other: "Send to # users?" })}
              text={<Trans>It arrives at once as a notification, in each person's language, and cannot be taken back.</Trans>}
              confirm={<Trans>Send announcement</Trans>}
              busy={sending}
              onConfirm={() => void send()}
              onClose={() => setConfirming(false)}
            />
          </Panel>
        }
      />
    </Page>
  )
}
