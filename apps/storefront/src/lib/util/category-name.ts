import { getTranslations } from "next-intl/server"

type CategoryName = {
  handle: string
  name: string
}

export type CategoryTranslations = {
  (key: string): string
  has(key: string): boolean
}

export function translateCategoryName(
  category: CategoryName,
  translations: CategoryTranslations
) {
  const key = category.handle as Parameters<CategoryTranslations>[0]
  return translations.has(key) ? translations(key) : category.name
}

export async function getCategoryNameTranslator() {
  return (await getTranslations("CatalogCategories")) as CategoryTranslations
}
