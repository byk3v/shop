import "server-only"

import { cache } from "react"

import { listCategories } from "./categories"
import { listProducts } from "./products"
import {
  buildCatalogCategoryTree,
  CatalogCategory,
  CatalogCategoryTree,
} from "../util/catalog-category-tree"

export type { CatalogCategory, CatalogCategoryTree }

const PRODUCT_QUERY_LIMIT = 100
const REMOVED_SAMPLE_CATEGORY_HANDLES = new Set([
  "shirts",
  "sweatshirts",
  "pants",
  "merch",
])

async function getVisibleProductCategoryIds(
  countryCode: string,
  categoryIds: string[]
) {
  const categoryIdsWithVisibleProducts = new Map<string, Set<string>>()

  if (!categoryIds.length) {
    return categoryIdsWithVisibleProducts
  }

  const seenProductIds = new Set<string>()
  let offset = 0
  let count = 0

  do {
    const { response } = await listProducts({
      countryCode,
      pageParam: 1,
      queryParams: {
        category_id: categoryIds,
        fields: "id,categories.id",
        limit: PRODUCT_QUERY_LIMIT,
        offset,
      },
    })

    count = response.count

    for (const product of response.products) {
      if (seenProductIds.has(product.id)) {
        continue
      }

      seenProductIds.add(product.id)
      const productCategoryIds = new Set(
        (product.categories ?? []).map((category) => category.id)
      )

      for (const categoryId of productCategoryIds) {
        const productIds =
          categoryIdsWithVisibleProducts.get(categoryId) ?? new Set<string>()
        productIds.add(product.id)
        categoryIdsWithVisibleProducts.set(categoryId, productIds)
      }
    }

    if (!response.products.length) {
      break
    }

    offset += response.products.length
  } while (offset < count)

  return categoryIdsWithVisibleProducts
}

export const getCatalogCategoryTree = cache(
  async (countryCode: string): Promise<CatalogCategoryTree> => {
    const categories = (await listCategories({
      limit: 1000,
      fields:
        "id,name,handle,parent_category_id,rank,is_active,is_internal,metadata",
    })).filter((category) => !REMOVED_SAMPLE_CATEGORY_HANDLES.has(category.handle))
    const emptyMemberships = new Map<string, Set<string>>()
    const initialTree = buildCatalogCategoryTree(categories, emptyMemberships)
    const reachableCategoryIds = [...initialTree.byId.keys()]
    const visibleProducts = await getVisibleProductCategoryIds(
      countryCode,
      reachableCategoryIds
    )

    return buildCatalogCategoryTree(categories, visibleProducts)
  }
)
