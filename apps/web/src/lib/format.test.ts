import { describe, expect, it } from "vitest"
import { formatAmount, formatDate, formatMoney, formatNumber, formatRelative, intlLocale, moneyDigits } from "@/lib/format"

const ARABIC_INDIC = /[\u0660-\u0669\u06F0-\u06F9]/

describe("intlLocale", () => {
  it("uses Western digits for Arabic", () => {
    expect(intlLocale("ar")).toBe("ar-u-nu-latn")
    expect(intlLocale("en")).toBe("en")
  })
})

describe("formatNumber and formatMoney", () => {
  it("writes Arabic numbers with Western digits", () => {
    const ar = formatNumber(1234567.5, "ar")
    expect(ar).not.toMatch(ARABIC_INDIC)
    expect(ar.replace(/\D/g, "")).toBe("12345675")
    expect(formatNumber(1234567.5, "en")).toBe("1,234,567.5")
  })

  it("formats whole amounts without decimals", () => {
    expect(formatMoney(7500, "SAR", "en", { maximumFractionDigits: 0 }).replace(/\s/g, " ")).toBe("SAR 7,500")
  })

  it("formats amounts with their currency", () => {
    // Intl puts a no-break space after the code.
    expect(formatMoney(1150, "SAR", "en").replace(/\s/g, " ")).toBe("SAR 1,150.00")
    const ar = formatMoney(1150, "SAR", "ar")
    expect(ar).not.toMatch(ARABIC_INDIC)
    expect(ar).toContain("1,150")
  })
})

describe("formatDate", () => {
  it("writes Arabic dates with Western digits and Arabic month names", () => {
    const ar = formatDate("2026-11-10", "ar", { year: "numeric", month: "long", day: "numeric" })
    expect(ar).not.toMatch(ARABIC_INDIC)
    expect(ar).toContain("10")
    expect(ar).toContain("\u0646\u0648\u0641\u0645\u0628\u0631") // "November" in Arabic
    expect(ar).toContain("2026")
  })

  it("shows a plain day as that day in any time zone", () => {
    expect(formatDate("2026-11-10", "en", { year: "numeric", month: "short", day: "numeric" })).toBe("Nov 10, 2026")
  })

  it("formats times", () => {
    const time = formatDate(new Date(2026, 10, 10, 16, 5), "ar", { hour: "numeric", minute: "2-digit" })
    expect(time).not.toMatch(ARABIC_INDIC)
    expect(time).toContain("4:05")
  })

  it("returns an empty string for an invalid date", () => {
    expect(formatDate("not a date", "en")).toBe("")
  })
})

describe("formatRelative", () => {
  const now = new Date(2026, 10, 18, 15, 0)
  it("says minutes and hours for today", () => {
    expect(formatRelative(new Date(2026, 10, 18, 14, 55), "en", now)).toBe("5 minutes ago")
    expect(formatRelative(new Date(2026, 10, 18, 13, 0), "en", now)).toBe("2 hours ago")
  })
  it("says Yesterday, then the day", () => {
    expect(formatRelative(new Date(2026, 10, 17, 9, 0), "en", now)).toBe("Yesterday")
    expect(formatRelative(new Date(2026, 9, 18, 9, 0), "en", now)).toBe("October 18")
  })
  it("uses Western digits in Arabic", () => {
    expect(formatRelative(new Date(2026, 10, 18, 12, 0), "ar", now)).toMatch(/3/)
  })
})

describe("formatAmount", () => {
  it("writes whole amounts without decimals and others with two, then the currency", () => {
    expect(formatAmount(2400, "SAR", "en")).toBe("2,400\u00A0SAR")
    expect(formatAmount(2370.5, "SAR", "en")).toBe("2,370.50\u00A0SAR")
    expect(formatAmount(0, "SAR", "en")).toBe("0\u00A0SAR")
  })
  it("never shows one decimal", () => {
    expect(moneyDigits(3429.5)).toEqual({ minimumFractionDigits: 2, maximumFractionDigits: 2 })
    expect(moneyDigits(-120)).toEqual({ minimumFractionDigits: 0, maximumFractionDigits: 0 })
  })
  it("keeps Western digits in Arabic", () => {
    expect(formatAmount(1150.25, "SAR", "ar")).not.toMatch(ARABIC_INDIC)
  })
})
