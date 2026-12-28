export const locales = ["en", "de", "es", "cs"] as const

export type Locale = (typeof locales)[number]

export const defaultLocale: Locale = "en"

export const medusaLocales: Record<Locale, string> = {
  en: "en-GB",
  de: "de-DE",
  es: "es-ES",
  cs: "cs-CZ",
}

export function isLocale(value: unknown): value is Locale {
  return (
    typeof value === "string" &&
    locales.includes(value as Locale)
  )
}

export function toAppLocale(value: unknown): Locale | undefined {
  if (value === "" || value == null) {
    return defaultLocale
  }

  if (isLocale(value)) {
    return value
  }

  if (typeof value !== "string") {
    return undefined
  }

  const match = Object.entries(medusaLocales).find(
    ([, medusaLocale]) =>
      medusaLocale.toLowerCase() === value.toLowerCase()
  )

  return match?.[0] as Locale | undefined
}