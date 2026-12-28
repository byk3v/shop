import { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import { notFound } from "next/navigation"

import { getRegion } from "@lib/data/regions"
import Breadcrumbs from "@modules/common/components/breadcrumbs"
import StoreTemplate from "@modules/store/templates"

export const metadata: Metadata = {
  title: "Store",
  description: "Explore all of our products.",
}

export default async function StorePage(props: {
  params: Promise<{ countryCode: string }>
}) {
  const { countryCode } = await props.params
  const [region, t] = await Promise.all([
    getRegion(countryCode),
    getTranslations("Navigation"),
  ])

  if (!region) {
    notFound()
  }

  return (
    <>
      <Breadcrumbs items={[{ label: t("store") }]} />
      <StoreTemplate currencyCode={region.currency_code} />
    </>
  )
}
