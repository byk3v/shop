import type { HttpTypes } from "@medusajs/types"

export type CatalogCategory = Omit<
  HttpTypes.StoreProductCategory,
  "category_children"
> & {
  category_children: CatalogCategory[]
  visible_product_count: number
  product_category_ids: string[]
}

export type CatalogCategoryTree = {
  roots: CatalogCategory[]
  byHandle: Map<string, CatalogCategory>
  byId: Map<string, CatalogCategory>
}

export function buildCatalogCategoryTree(
  categories: HttpTypes.StoreProductCategory[],
  directProducts: Map<string, Set<string>>
): CatalogCategoryTree {
  const byId = new Map<string, CatalogCategory>()
  const byHandle = new Map<string, CatalogCategory>()

  for (const category of categories) {
    const node: CatalogCategory = {
      ...category,
      category_children: [],
      visible_product_count: 0,
      product_category_ids: [],
    }
    byId.set(node.id, node)
    byHandle.set(node.handle, node)
  }

  const roots: CatalogCategory[] = []

  for (const category of byId.values()) {
    if (!category.parent_category_id) {
      roots.push(category)
      continue
    }

    const parent = byId.get(category.parent_category_id)
    if (parent) {
      parent.category_children.push(category)
    }
  }

  const sortSiblings = (siblings: CatalogCategory[]) => {
    siblings.sort(
      (a, b) =>
        (a.rank ?? 0) - (b.rank ?? 0) || a.handle.localeCompare(b.handle)
    )
    siblings.forEach((category) => sortSiblings(category.category_children))
  }
  sortSiblings(roots)

  const reachableCategoryIds = new Set<string>()
  const collectReachable = (category: CatalogCategory) => {
    reachableCategoryIds.add(category.id)
    category.category_children.forEach(collectReachable)
  }
  roots.forEach(collectReachable)

  for (const [id, category] of byId) {
    if (!reachableCategoryIds.has(id)) {
      byId.delete(id)
      byHandle.delete(category.handle)
    }
  }

  const computeSubtreeProducts = (category: CatalogCategory) => {
    const productIds = new Set(directProducts.get(category.id) ?? [])
    const descendantCategoryIds = [category.id]

    for (const child of category.category_children) {
      const childProductIds = computeSubtreeProducts(child)
      childProductIds.forEach((id) => productIds.add(id))
      descendantCategoryIds.push(...child.product_category_ids)
    }

    category.visible_product_count = productIds.size
    category.product_category_ids = descendantCategoryIds
    return productIds
  }
  roots.forEach(computeSubtreeProducts)

  return { roots, byHandle, byId }
}

export function getCategoryAncestors(
  category: CatalogCategory,
  categoriesById: Map<string, CatalogCategory>
) {
  const ancestors: CatalogCategory[] = []
  let parentId = category.parent_category_id

  while (parentId) {
    const parent = categoriesById.get(parentId)
    if (!parent) {
      break
    }
    ancestors.unshift(parent)
    parentId = parent.parent_category_id
  }

  return ancestors
}
