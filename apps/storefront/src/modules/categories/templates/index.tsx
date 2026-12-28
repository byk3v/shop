import { notFound } from "next/navigation"
import { Suspense } from "react"

import { CatalogCategory } from "@lib/data/catalog-categories"
import { getCategoryNameTranslator, translateCategoryName } from "@lib/util/category-name"
import { OptionValueIds } from "@lib/util/product-option-filters"
import InteractiveLink from "@modules/common/components/interactive-link"
import Breadcrumbs from "@modules/common/components/breadcrumbs"
import SkeletonProductGrid from "@modules/skeletons/templates/skeleton-product-grid"
import RefinementList from "@modules/store/components/refinement-list"
import { SortOptions } from "@modules/store/components/refinement-list/sort-products"
import PaginatedProducts from "@modules/store/templates/paginated-products"

export default async function CategoryTemplate({
  category,
  ancestors,
  categoryIds,
  sortBy,
  page,
  countryCode,
  optionValueIds,
}: {
  category: CatalogCategory
  ancestors: CatalogCategory[]
  categoryIds: string[]
  sortBy?: SortOptions
  page?: string
  countryCode: string
  optionValueIds?: OptionValueIds
}) {
  const pageNumber = page ? parseInt(page) : 1
  const sort = sortBy || "created_at"
  const categoryTranslations = await getCategoryNameTranslator()

  if (!category || !countryCode) notFound()

  const visibleChildren = category.category_children.filter(
    (child) => child.visible_product_count > 0
  )

  return (
    <>
      <Breadcrumbs
        items={[
          ...ancestors.map((parent) => ({
            label: translateCategoryName(parent, categoryTranslations),
            href: `/categories/${parent.handle}`,
          })),
          { label: translateCategoryName(category, categoryTranslations) },
        ]}
      />
      <div
        className="flex flex-col small:flex-row small:items-start py-6 content-container"
        data-testid="category-container"
      >
        <RefinementList
          sortBy={sort}
          data-testid="sort-by-container"
          hideOptionsPicker
        />
        <div className="w-full">
          <div className="mb-8 text-2xl-semi">
            <h1 data-testid="category-page-title">
              {translateCategoryName(category, categoryTranslations)}
            </h1>
          </div>
          {category.description && (
            <div className="mb-8 text-base-regular">
              <p>{category.description}</p>
            </div>
          )}
          {visibleChildren.length > 0 && (
            <div className="mb-8 text-base-large">
              <ul className="grid grid-cols-1 gap-2">
                {visibleChildren.map((child) => (
                  <li key={child.id}>
                    <InteractiveLink href={`/categories/${child.handle}`}>
                      {translateCategoryName(child, categoryTranslations)}
                    </InteractiveLink>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <Suspense
            fallback={
              <SkeletonProductGrid
                numberOfProducts={Math.min(
                  category.visible_product_count || 8,
                  12
                )}
              />
            }
          >
            <PaginatedProducts
              sortBy={sort}
              page={pageNumber}
              categoryIds={categoryIds}
              countryCode={countryCode}
              optionValueIds={optionValueIds}
            />
          </Suspense>
        </div>
      </div>
    </>
  )
}
