import { createFileRoute, redirect } from "@tanstack/react-router"

// A request opens inside the support page (the design's Support and Support requests),
// so a link to one request lands there with that request chosen.
export const Route = createFileRoute("/_authenticated/support/$support_id")({
  beforeLoad: ({ params }) => {
    throw redirect({ to: "/support", search: { id: params.support_id } })
  },
})
