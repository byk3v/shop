"use client"

import { useLocale } from "next-intl"
import { useRouter } from "next/navigation"
import { useTransition } from "react"

import { changeLanguage } from "@i18n/actions"

export default function LanguageSelector() {
  const locale = useLocale()
  const router = useRouter()
  const [pending, startTransition] = useTransition()

  function handleChange(value: string) {
    startTransition(async () => {
      await changeLanguage(value)
      router.refresh()
    })
  }

  return (
    <select
      aria-label="Language"
      value={locale}
      disabled={pending}
      onChange={(event) =>
        handleChange(event.target.value)
      }
      className="rounded-md border px-3 py-2"
    >
      <option value="en">English</option>
      <option value="de">Deutsch</option>
      <option value="es">Español</option>
      <option value="cs">Čeština</option>
    </select>
  )
}