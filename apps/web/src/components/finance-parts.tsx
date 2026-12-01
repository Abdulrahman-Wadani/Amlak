import { t } from "@lingui/core/macro"
import type { ExpenseCategory } from "@amlak/shared"
import { moneyDigits, useFormat } from "@/lib/format"

export const CATEGORIES: ExpenseCategory[] = ["MAINTENANCE", "UTILITIES", "TAXES", "CLEANING", "SUPPLIES", "OTHER"]

/** An expense category as shown (UTILITIES is "Bills", as in the design). */
export function categoryLabel(category: ExpenseCategory): string {
  switch (category) {
    case "MAINTENANCE":
      return t`Maintenance`
    case "UTILITIES":
      return t`Bills`
    case "TAXES":
      return t`Taxes`
    case "CLEANING":
      return t`Cleaning`
    case "SUPPLIES":
      return t`Supplies`
    case "OTHER":
      return t`Other`
  }
}

/** A grey category chip. */
export function CategoryChip({ category }: { category: ExpenseCategory }) {
  return (
    <span className="inline-flex h-[26px] flex-none items-center gap-1.5 border border-border bg-secondary px-2.5 text-[13px] font-semibold whitespace-nowrap text-muted-foreground">
      <span aria-hidden="true" className="size-[7px] bg-muted-foreground" />
      {categoryLabel(category)}
    </span>
  )
}

/**
 * An amount with the currency small after it ("4,650 SAR", "2,370.50 SAR"),
 * in the mono digits of the design. `bold` is for figures; detail rows pass false.
 */
export function Amount({
  value,
  currency,
  className = "",
  bold = true,
}: {
  value: number
  currency: string
  className?: string
  bold?: boolean
}) {
  const { number, currency: label } = useFormat()
  return (
    <span className={`whitespace-nowrap ${className}`}>
      <span className={`font-mono tabular-nums ${bold ? "font-bold" : ""}`}>{number(value, moneyDigits(value))}</span>
      {"\u00A0"}
      {/* The currency in the text face: the Arabic symbol in mono read like code. */}
      <span className={`font-sans text-[0.8em] ${bold ? "font-semibold" : ""}`}>{label(currency)}</span>
    </span>
  )
}
