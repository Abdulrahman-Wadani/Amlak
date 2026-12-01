import { useEffect, useState } from "react"
import { createFileRoute } from "@tanstack/react-router"
import { Trans } from "@lingui/react/macro"
import { t } from "@lingui/core/macro"
import { Plus } from "lucide-react"
import type { Place, Ticket } from "@amlak/shared"
import { useAuth } from "@/lib/auth"
import { getPlaces, listAllBookingsForPlace, listAllTickets, type Booking } from "@/lib/api"
import { todayIn } from "@/lib/dates"
import { Button } from "@/components/ui/button"
import { Page } from "@/components/page"
import { AddBookingPopup } from "@/components/booking-form"
import { ListToolbar, Panel, ToolbarSelect } from "@/components/panel"
import { EmptyState, LoadError, LoadingList } from "@/components/states"
import { MonthCalendar, isoDay } from "@/components/booking-parts"

export const Route = createFileRoute("/_authenticated/bookings")({
  component: BookingsPage,
})

const LAST_PLACE = "amlak.bookingsPlace"

/** The place the calendar opens on: the one chosen last time, else the first active place, else the first. */
function startingPlace(list: Place[]): string | undefined {
  let last: string | null = null
  try {
    last = localStorage.getItem(LAST_PLACE)
  } catch {
    // Private windows may refuse storage; fall back to an active place.
  }
  if (last && list.some((place) => place.id === last)) return last
  return (list.find((place) => place.status === "ACTIVE") ?? list[0])?.id
}

function rememberPlace(id: string) {
  try {
    localStorage.setItem(LAST_PLACE, id)
  } catch {
    // Not remembered; the next visit opens on an active place.
  }
}

/** A place's bookings, a month at a time: the calendar and the month's list. */
function BookingsPage() {
  const { accessToken, user } = useAuth()
  const isManager = user?.role === "MANAGER"
  const [places, setPlaces] = useState<Place[] | null>(null)
  const [placeId, setPlaceId] = useState("")
  const [month, setMonth] = useState(() => {
    const now = new Date()
    return new Date(now.getFullYear(), now.getMonth(), 1)
  })
  const [bookings, setBookings] = useState<Booking[] | null>(null)
  // Every repair with a day this month, corrective or preventive, open or done.
  const [repairs, setRepairs] = useState<Ticket[]>([])
  const [failed, setFailed] = useState(false)
  const [reload, setReload] = useState(0)

  useEffect(() => {
    if (!accessToken) return
    let alive = true
    getPlaces(accessToken)
      .then((list) => {
        if (!alive) return
        setPlaces(list)
        const start = startingPlace(list)
        if (start) setPlaceId((current) => current || start)
      })
      .catch(() => alive && setFailed(true))
    return () => {
      alive = false
    }
  }, [accessToken])

  useEffect(() => {
    if (!accessToken || !placeId) return
    let alive = true
    setBookings(null)
    setFailed(false)
    const from = isoDay(month)
    const to = isoDay(new Date(month.getFullYear(), month.getMonth() + 1, 0))
    listAllBookingsForPlace(accessToken, placeId, { from, to })
      .then((list) => alive && setBookings(list.sort((a, b) => a.check_in_date.localeCompare(b.check_in_date))))
      .catch(() => alive && setFailed(true))
    listAllTickets(accessToken, { place_id: placeId })
      .then(
        (list) =>
          alive &&
          setRepairs(
            list.filter(
              (ticket) =>
                ticket.due_date && ticket.due_date >= from && ticket.due_date <= to && (ticket.status === "APPROVED" || ticket.status === "COMPLETED"),
            ),
          ),
      )
      .catch(() => alive && setRepairs([]))
    return () => {
      alive = false
    }
  }, [accessToken, placeId, month, reload])

  const place = places?.find((p) => p.id === placeId)
  const [adding, setAdding] = useState(false)

  return (
    <Page
      title={<Trans>Bookings</Trans>}
      phoneActions={false}
      phoneEnd={placeId ? { label: t`Add booking`, icon: "plus", onClick: () => setAdding(true) } : "bell"}
      actions={
        placeId && (
          <Button type="button" onClick={() => setAdding(true)}>
            <Plus aria-hidden="true" />
            <Trans>Add booking</Trans>
          </Button>
        )
      }
    >
      {adding && (
        <AddBookingPopup
          placeId={placeId}
          onClose={() => setAdding(false)}
          onSaved={() => {
            setAdding(false)
            setReload((n) => n + 1)
          }}
        />
      )}
      {places !== null && places.length === 0 ? (
        <EmptyState
          title={<Trans>No places yet</Trans>}
          text={
            isManager ? (
              <Trans>Add a place first; its bookings show here.</Trans>
            ) : (
              <Trans>Places your manager assigns you to show here.</Trans>
            )
          }
        />
      ) : (
        // One card holds the place and its calendar.
        <Panel className="gap-5" holdsSections>
          <ListToolbar>
            <ToolbarSelect id="booking-place" label={t`Place`} value={placeId} onChange={(id) => {
              setPlaceId(id)
              rememberPlace(id)
            }} disabled={!places}>
              {places?.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.place_name}
                </option>
              ))}
            </ToolbarSelect>
          </ListToolbar>
          {failed ? (
            <LoadError title={<Trans>Could not load bookings</Trans>} onRetry={() => setReload((n) => n + 1)} />
          ) : bookings === null || !place ? (
            <LoadingList />
          ) : (
            <MonthCalendar month={month} bookings={bookings} repairs={repairs} today={todayIn(place.timezone)} onMonth={setMonth} />
          )}
        </Panel>
      )}
    </Page>
  )
}
