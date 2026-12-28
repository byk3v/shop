"use server"

import { isLocale } from "./locales"
import { updateLocale } from "@lib/data/locale-actions"

export async function changeLanguage(locale: string) {
  if (!isLocale(locale)) {
    throw new Error("Unsupported locale")
  }

  return updateLocale(locale)
}