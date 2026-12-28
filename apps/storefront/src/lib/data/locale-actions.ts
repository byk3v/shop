"use server"

import { sdk } from "@lib/config"
import {
  defaultLocale,
  medusaLocales,
  toAppLocale,
} from "@i18n/locales"
import { revalidateTag } from "next/cache"
import { cookies as nextCookies } from "next/headers"
import { getAuthHeaders, getCacheTag, getCartId } from "./cookies"

const MEDUSA_LOCALE_COOKIE = "_medusa_locale"
const APP_LOCALE_COOKIE = "POKETO_LOCALE"

/**
 * Gets the current locale from cookies
 */
export const getLocale = async (): Promise<string | null> => {
  try {
    const cookieStore = await nextCookies()
    return cookieStore.get(MEDUSA_LOCALE_COOKIE)?.value ?? null
  } catch {
    return null
  }
}

/**
 * Sets the locale cookie
 */
export const setLocaleCookie = async (localeCode: string) => {
  const appLocale = toAppLocale(localeCode)

  if (!appLocale) {
    throw new Error(`Unsupported locale: ${localeCode}`)
  }

  const cookieStore = await nextCookies()
  const cookieOptions = {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    httpOnly: true,
  }

  cookieStore.set(APP_LOCALE_COOKIE, appLocale, cookieOptions)
  cookieStore.set(
    MEDUSA_LOCALE_COOKIE,
    medusaLocales[appLocale],
    cookieOptions
  )

  return {
    appLocale,
    medusaLocale: medusaLocales[appLocale],
  }
}

/**
 * Updates the locale preference via SDK and stores in cookie.
 * Also updates the cart with the new locale if one exists.
 */
export const updateLocale = async (localeCode: string): Promise<string> => {
  const { medusaLocale } = await setLocaleCookie(localeCode)

  const cartId = await getCartId()

  if (cartId) {
    const headers = await getAuthHeaders()

    await sdk.store.cart.update(
      cartId,
      { locale: medusaLocale },
      {},
      headers
    )

    const cartCacheTag = await getCacheTag("carts")
    if (cartCacheTag) {
      revalidateTag(cartCacheTag, { expire: 0 })
    }
  }

  for (const tag of ["products", "categories", "collections"]) {
    const cacheTag = await getCacheTag(tag)
    if (cacheTag) {
      revalidateTag(cacheTag, { expire: 0 })
    }
  }

  return medusaLocale
}
