import { createFileRoute } from "@tanstack/react-router"
import { useAuth } from "@/lib/auth"
import { AdminSupport } from "@/components/admin-support"
import { UserSupport } from "@/components/user-support"

export const Route = createFileRoute("/_authenticated/support/")({
  // ?id= chooses a request (links to /support/<id> land here).
  validateSearch: (search: Record<string, unknown>): { id?: string } => (typeof search.id === "string" && search.id ? { id: search.id } : {}),
  component: SupportPage,
})

/** Admins answer every request; everyone else sends theirs and reads the replies. */
function SupportPage() {
  const { user } = useAuth()
  const { id } = Route.useSearch()
  return user?.role === "ADMIN" ? <AdminSupport chosen={id} /> : <UserSupport />
}
