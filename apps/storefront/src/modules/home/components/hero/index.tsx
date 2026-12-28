import Image from "next/image"
import { getTranslations } from "next-intl/server"

import { CatalogCategory } from "@lib/data/catalog-categories"
import { catalogMenuEntries } from "@lib/data/catalog-menu"
import { getCategoryNameTranslator, translateCategoryName } from "@lib/util/category-name"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

type HeroProps = {
  categories: CatalogCategory[]
}

const fallbackBackgrounds = [
  "bg-[#dfab87]",
  "bg-[#d5e0c8]",
  "bg-[#efcf75]",
]

const categoryArtwork = [
  <>
    <span className="absolute right-[9%] top-[8%] h-[72%] aspect-square rounded-full bg-[#f3dfb9]" />
    <span className="absolute right-[24%] top-[28%] h-[34%] w-[25%] rotate-[-8deg] rounded-sm bg-[#bf684c] shadow-xl" />
    <span className="absolute right-[18%] top-[28%] h-[34%] w-[4%] bg-[#f5d399]" />
    <span className="absolute right-[24%] top-[43%] h-[4%] w-[25%] bg-[#f5d399]" />
    <span className="absolute right-[12%] bottom-[10%] h-[12%] w-[22%] rotate-6 rounded-full bg-[#9fbd9e]" />
  </>,
  <>
    <span className="absolute right-[12%] top-[11%] h-[64%] aspect-square rounded-full bg-[#eeb36f]" />
    <span className="absolute right-[25%] top-[24%] h-[45%] w-[17%] rotate-6 rounded-lg bg-[#63856e] shadow-xl" />
    <span className="absolute right-[18%] bottom-[13%] h-[23%] w-[36%] -rotate-6 rounded-lg bg-[#f7e9c9] shadow-lg" />
    <span className="absolute right-[31%] top-[39%] h-[7%] w-[7%] rounded-full bg-[#f8e9c6]" />
  </>,
  <>
    <span className="absolute right-[11%] top-[9%] h-[70%] aspect-square rounded-full bg-[#f3e5c4]" />
    <span className="absolute right-[22%] top-[23%] h-[50%] w-[30%] rotate-[-9deg] rounded-sm bg-[#72977c] shadow-xl" />
    <span className="absolute right-[16%] top-[19%] h-[50%] w-[30%] rotate-[7deg] rounded-sm border-[10px] border-[#b45f49] bg-[#f0c77e] shadow-lg" />
    <span className="absolute right-[24%] bottom-[14%] h-[7%] w-[31%] rotate-3 rounded-full bg-[#d78e68]" />
  </>,
]

function getMetadataString(
  category: CatalogCategory,
  key: string
) {
  const value = category.metadata?.[key]
  return typeof value === "string" && value.trim() ? value : undefined
}

function getFeaturedCategories(categories: CatalogCategory[]) {
  const categoriesByHandle = new Map(
    categories.map((category) => [category.handle, category])
  )

  return catalogMenuEntries
    .slice(0, 3)
    .flatMap(({ handle }) => {
      const category = categoriesByHandle.get(handle)
      return category ? [category] : []
    })
}

export default async function Hero({ categories }: HeroProps) {
  const t = await getTranslations("Home")
  const categoryTranslations = await getCategoryNameTranslator()
  const featuredCategories = getFeaturedCategories(categories)

  if (!featuredCategories.length) {
    return null
  }

  return (
    <section className="content-container py-8 small:py-10">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 lg:grid-rows-2">
        {featuredCategories.map((category, index) => {
          const image = getMetadataString(category, "homepage_image")
          const title = translateCategoryName(category, categoryTranslations)
          const eyebrow = getMetadataString(category, "homepage_eyebrow")
          const description = getMetadataString(
            category,
            "homepage_description"
          )
          const isPrimary = index === 0

          return (
            <LocalizedClientLink
              key={category.id}
              href={`/categories/${category.handle}`}
              className={`group relative isolate flex min-h-[260px] overflow-hidden ${
                isPrimary
                  ? "lg:col-span-2 lg:row-span-2 lg:min-h-[560px]"
                  : "lg:min-h-[272px]"
              } ${fallbackBackgrounds[index % fallbackBackgrounds.length]}`}
            >
              {image && (
                <Image
                  src={image}
                  alt={title}
                  fill
                  sizes={
                    isPrimary
                      ? "(max-width: 1024px) 100vw, 66vw"
                      : "(max-width: 1024px) 100vw, 33vw"
                  }
                  className="z-0 object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  unoptimized
                />
              )}
              {!image && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
                >
                  {categoryArtwork[index]}
                </div>
              )}
              {image && (
                <div className="absolute inset-0 z-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
              )}
              <div
                className={`relative z-10 mt-auto flex max-w-xl flex-col items-start p-6 text-[#202724] small:p-8 ${
                  isPrimary ? "small:p-10" : ""
                }`}
              >
                {eyebrow && (
                  <span className="mb-2 text-xs font-medium uppercase tracking-[0.18em]">
                    {eyebrow}
                  </span>
                )}
                <h1
                  className={`max-w-lg font-semibold leading-tight ${
                    isPrimary
                      ? "text-4xl small:text-6xl"
                      : "text-3xl small:text-4xl"
                  }`}
                >
                  {title}
                </h1>
                {description && (
                  <p className="mt-3 max-w-md text-sm leading-relaxed small:text-base">
                    {description}
                  </p>
                )}
                <span className="mt-5 inline-flex rounded-full bg-white/90 px-5 py-2 text-sm font-semibold text-black shadow-sm transition-colors group-hover:bg-white">
                  {t("viewCategory")}
                </span>
              </div>
            </LocalizedClientLink>
          )
        })}
      </div>
    </section>
  )
}
