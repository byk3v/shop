import { getTranslations } from "next-intl/server"

import LocalizedClientLink from "@modules/common/components/localized-client-link"

export type BreadcrumbItem = {
  label: string
  href?: string
}

export default async function Breadcrumbs({
  items,
}: {
  items: BreadcrumbItem[]
}) {
  const t = await getTranslations("Navigation")

  return (
    <nav
      aria-label="Breadcrumb"
      className="content-container border-b border-ui-border-base py-4"
    >
      <ol className="flex flex-wrap items-center gap-2 text-sm text-ui-fg-subtle">
        <li>
          <LocalizedClientLink
            href="/"
            className="transition-colors hover:text-ui-fg-base"
          >
            {t("home")}
          </LocalizedClientLink>
        </li>
        {items.map((item, index) => {
          const isCurrent = index === items.length - 1 || !item.href

          return (
            <li key={`${item.label}-${index}`} className="flex items-center gap-2">
              <span aria-hidden="true">/</span>
              {item.href && !isCurrent ? (
                <LocalizedClientLink
                  href={item.href}
                  className="transition-colors hover:text-ui-fg-base"
                >
                  {item.label}
                </LocalizedClientLink>
              ) : (
                <span
                  aria-current="page"
                  className="truncate text-ui-fg-base"
                >
                  {item.label}
                </span>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
