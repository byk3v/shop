import { Metadata } from "next"
import { notFound } from "next/navigation"

import { getCategoryByHandle } from "@lib/data/categories"
import {
  getCatalogCategoryTree,
} from "@lib/data/catalog-categories"
import { getCategoryAncestors } from "@lib/util/catalog-category-tree"
import {
  getCategoryNameTranslator,
  translateCategoryName,
} from "@lib/util/category-name"
import CategoryTemplate from "@modules/categories/templates"
import { SortOptions } from "@modules/store/components/refinement-list/sort-products"
import { parseOptionValueIds } from "@lib/util/product-option-filters"

type Props = {
  params: Promise<{ category: string[]; countryCode: string }>
  searchParams: Promise<
    Record<string, string | string[] | undefined> & {
      sortBy?: SortOptions
      page?: string
      optionValueIds?: string | string[]
    }
  >
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const params = await props.params
  try {
    const productCategory = await getCategoryByHandle(params.category)

    if (!productCategory) {
      notFound()
    }

    const categoryTranslations = await getCategoryNameTranslator()
    const title =
      translateCategoryName(productCategory, categoryTranslations) +
      " | Medusa Store"

    const description = productCategory.description ?? `${title} category.`

    return {
      title: `${title} | Medusa Store`,
      description,
      alternates: {
        canonical: `${params.category.join("/")}`,
      },
    }
  } catch {
    notFound()
  }
}

export default async function CategoryPage(props: Props) {
  const searchParams = await props.searchParams
  const params = await props.params
  const { sortBy, page } = searchParams
  const optionValueIds = parseOptionValueIds(searchParams)

  const tree = await getCatalogCategoryTree(params.countryCode)
  const categoryHandle = params.category.join("/")
  const productCategory = tree.byHandle.get(categoryHandle)

  if (!productCategory) {
    notFound()
  }

  const ancestors = getCategoryAncestors(productCategory, tree.byId)

  return (
    <CategoryTemplate
      category={productCategory}
      ancestors={ancestors}
      categoryIds={productCategory.product_category_ids}
      sortBy={sortBy}
      page={page}
      countryCode={params.countryCode}
      optionValueIds={optionValueIds}
    />
  )
}
