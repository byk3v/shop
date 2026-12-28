import { getRequestConfig } from "next-intl/server"
import { cookies } from "next/headers"

import { defaultLocale, isLocale } from "./locales"

export default getRequestConfig(async () => {
  const cookieStore = await cookies()

  const value = cookieStore.get("POKETO_LOCALE")?.value

  const locale = isLocale(value)
    ? value
    : defaultLocale

  return {
    locale,
    messages: (
      await import(`../../messages/${locale}.json`)
    ).default,
  }
})