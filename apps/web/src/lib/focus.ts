/**
 * After a form fails its checks, moves focus to the first field marked
 * invalid and brings it into view, so an error lower in a long popup (the
 * due date, for example) is never missed. Runs after React shows the errors.
 */
export function focusFirstInvalid(form: HTMLFormElement | null) {
  requestAnimationFrame(() => {
    const field = form?.querySelector<HTMLElement>('[aria-invalid="true"]')
    if (!field) return
    field.focus({ preventScroll: true })
    field.scrollIntoView({ block: "center", behavior: "smooth" })
  })
}
