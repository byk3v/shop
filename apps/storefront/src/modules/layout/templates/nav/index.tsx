import { Suspense } from "react"
import { getTranslations } from "next-intl/server"
import { getCatalogCategoryTree } from "@lib/data/catalog-categories"
import { catalogMenuEntries } from "@lib/data/catalog-menu"
import { listLocales } from "@lib/data/locales"
import { getLocale } from "@lib/data/locale-actions"
import { listRegions } from "@lib/data/regions"
import { getCategoryNameTranslator } from "@lib/util/category-name"
import { StoreRegion } from "@medusajs/types"
import CategoryMenuItem from "@modules/layout/components/category-menu-item"
import LanguageSelector from "@modules/common/components/language-selector"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import CartButton from "@modules/layout/components/cart-button"
import Search from "@modules/layout/components/search"
import SideMenu from "@modules/layout/components/side-menu"

export default async function Nav({
  countryCode,
}: {
  countryCode: string
}) {
  const t = await getTranslations("Navigation")
  const [regions, locales, currentLocale, catalogTree, categoryTranslations] = await Promise.all([
    listRegions().then((regions: StoreRegion[]) => regions),
    listLocales(),
    getLocale(),
    getCatalogCategoryTree(countryCode),
    getCategoryNameTranslator(),
  ])

  return (
    <div className="sticky top-0 inset-x-0 z-50 group">
      <header className="relative h-16 mx-auto border-b duration-200 bg-white border-ui-border-base">
        <nav className="content-container txt-xsmall-plus text-ui-fg-subtle flex items-center justify-between w-full h-full text-small-regular">
          <div className="flex-1 basis-0 h-full flex items-center">
            <div className="h-full">
              <SideMenu regions={regions} locales={locales} currentLocale={currentLocale} />
            </div>
          </div>

          <div className="flex items-center h-full">
            <LocalizedClientLink
              href="/"
              className="txt-compact-xlarge-plus hover:text-ui-fg-base uppercase"
              data-testid="nav-store-link"
            >
              Medusa Store
            </LocalizedClientLink>
          </div>

          <div className="flex items-center gap-x-6 h-full flex-1 basis-0 justify-end">
            <Search />
            <LanguageSelector />
            <div className="hidden small:flex items-center gap-x-6 h-full">
              <LocalizedClientLink
                className="hover:text-ui-fg-base"
                href="/account"
                data-testid="nav-account-link"
              >
                {t("account")}
              </LocalizedClientLink>
            </div>
            <Suspense
              fallback={
                <LocalizedClientLink
                  className="hover:text-ui-fg-base flex gap-2"
                  href="/cart"
                  data-testid="nav-cart-link"
                >
                  {t("cart")} (0)
                </LocalizedClientLink>
              }
            >
              <CartButton />
            </Suspense>
          </div>
        </nav>
      </header>
      <nav
        aria-label={t("categories")}
        className="border-b border-ui-border-base bg-white"
      >
        <div className="content-container overflow-x-auto">
          <ul className="flex min-h-14 items-center justify-between gap-8 whitespace-nowrap">
            {catalogMenuEntries.map((entry, index) => {
              const category = catalogTree.byHandle.get(entry.handle)

              if (!category) {
                return null
              }

              return (
                <CategoryMenuItem
                  key={`${entry.handle}-${index}`}
                  category={category}
                  translations={categoryTranslations}
                />
              )
            })}
          </ul>
        </div>
      </nav>
    </div>
  )
}
