import "server-only"

import { getLocale } from "next-intl/server"

import {
  medusaLocales,
  defaultLocale,
  isLocale,
} from "@i18n/locales"

export async function getLocaleHeaders() {
  const language = await getLocale()

  const locale = isLocale(language)
    ? language
    : defaultLocale

  return {
    "x-medusa-locale": medusaLocales[locale],
  }
}