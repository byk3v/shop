import type { MedusaContainer } from "@medusajs/framework"
import {
  ContainerRegistrationKeys,
  MedusaError,
} from "@medusajs/framework/utils"
import {
  createProductCategoriesWorkflow,
  deleteProductCategoriesWorkflow,
  updateProductsWorkflow,
  updateProductCategoriesWorkflow,
} from "@medusajs/medusa/core-flows"

export const CATALOG_TAXONOMY_OWNER = "poketo-catalog-v1"

export type CatalogCategoryDefinition = {
  handle: string
  name: string
  parent_handle?: string
  rank: number
}

type CategoryBranch = {
  suffix: string
  name: string
  children?: CategoryBranch[]
}

const categoryBranches: CategoryBranch[] = [
  { suffix: "gifts", name: "Gifts" },
  {
    suffix: "up-to-4",
    name: "Children up to 4",
    children: [
      { suffix: "alphabet", name: "Alphabet" },
      { suffix: "games", name: "Games" },
      { suffix: "illustrated-recipes", name: "Illustrated Recipes" },
      { suffix: "books", name: "Books" },
      { suffix: "posters", name: "Posters" },
      { suffix: "crafts", name: "Crafts" },
      { suffix: "stickers", name: "Stickers" },
      { suffix: "cases", name: "Cases" },
    ],
  },
  {
    suffix: "preschoolers",
    name: "Preschoolers",
    children: [
      { suffix: "alphabet", name: "Alphabet" },
      { suffix: "games", name: "Games" },
      { suffix: "illustrated-recipes", name: "Illustrated Recipes" },
      { suffix: "books", name: "Books" },
      { suffix: "posters", name: "Posters" },
      { suffix: "crafts", name: "Crafts" },
      { suffix: "stickers", name: "Stickers" },
      { suffix: "preschool-kits", name: "Preschool Kits" },
    ],
  },
  {
    suffix: "schoolchildren",
    name: "Schoolchildren",
    children: [
      {
        suffix: "from-6",
        name: "Ages 6+ / First Grade",
        children: [
          { suffix: "alphabet", name: "Alphabet" },
          { suffix: "games", name: "Games" },
          { suffix: "illustrated-recipes", name: "Illustrated Recipes" },
          { suffix: "books", name: "Books" },
          { suffix: "posters", name: "Posters" },
          { suffix: "crafts", name: "Crafts" },
          { suffix: "stickers", name: "Stickers" },
        ],
      },
      {
        suffix: "from-8",
        name: "Ages 8+ / Third Grade",
        children: [
          { suffix: "spelling", name: "Spelling" },
          { suffix: "grammar", name: "Grammar" },
          { suffix: "multiplication", name: "Multiplication" },
          { suffix: "parts-of-speech", name: "Parts of Speech" },
        ],
      },
      {
        suffix: "school-supplies",
        name: "School Supplies",
        children: [
          { suffix: "cases", name: "Cases" },
          { suffix: "stickers", name: "Stickers" },
          { suffix: "notebooks", name: "Notebooks" },
        ],
      },
      {
        suffix: "downloadable-worksheets",
        name: "Downloadable Worksheets",
      },
    ],
  },
  {
    suffix: "schools-and-kindergartens",
    name: "Schools & Kindergartens",
    children: [
      {
        suffix: "kindergartens",
        name: "Kindergartens",
        children: [
          { suffix: "classroom-labels", name: "Classroom Labels" },
          { suffix: "preschool-kits", name: "Preschool Kits" },
        ],
      },
      {
        suffix: "first-grade",
        name: "First Grade",
        children: [
          { suffix: "alphabet", name: "Alphabet" },
          { suffix: "numbers", name: "Numbers" },
        ],
      },
      {
        suffix: "third-grade",
        name: "Third Grade",
        children: [
          { suffix: "spelling", name: "Spelling" },
          { suffix: "grammar", name: "Grammar" },
          { suffix: "multiplication", name: "Multiplication" },
        ],
      },
      {
        suffix: "downloadable-worksheets",
        name: "Downloadable Worksheets",
      },
    ],
  },
  { suffix: "illustrated-recipes", name: "Illustrated Recipes" },
  { suffix: "games", name: "Games" },
  { suffix: "books", name: "Books" },
  { suffix: "crafts", name: "Crafts" },
  { suffix: "accessories", name: "Accessories" },
]

export function getCatalogCategoryDefinitions(): CatalogCategoryDefinition[] {
  const definitions: CatalogCategoryDefinition[] = []

  const addBranches = (
    branches: CategoryBranch[],
    parentHandle?: string
  ) => {
    branches.forEach((branch, rank) => {
      const handle = parentHandle
        ? `${parentHandle}-${branch.suffix}`
        : branch.suffix

      definitions.push({
        handle,
        name: branch.name,
        parent_handle: parentHandle,
        rank,
      })

      if (branch.children?.length) {
        addBranches(branch.children, handle)
      }
    })
  }

  addBranches(categoryBranches)
  return definitions
}

type ExistingCategory = {
  id: string
  handle: string
  name: string
  parent_category_id?: string | null
  rank?: number
  is_active?: boolean
  is_internal?: boolean
  metadata?: Record<string, unknown> | null
  category_children?: { id: string }[]
}

const legacyTestCategories = [
  { handle: "shirts", name: "Shirts" },
  { handle: "sweatshirts", name: "Sweatshirts" },
  { handle: "pants", name: "Pants" },
  { handle: "merch", name: "Merch" },
]

function categoryMetadata(category: ExistingCategory) {
  return category.metadata ?? {}
}

export async function seedCatalogCategories(container: MedusaContainer) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const definitions = getCatalogCategoryDefinitions()
  const handles = definitions.map(({ handle }) => handle)

  const { data } = await query.graph({
    entity: "product_category",
    fields: [
      "id",
      "handle",
      "name",
      "parent_category_id",
      "rank",
      "is_active",
      "is_internal",
      "metadata",
      "category_children.id",
    ],
    pagination: { take: 1000 },
  })

  let existingCategories = data as ExistingCategory[]
  let categoriesByHandle = new Map<string, ExistingCategory[]>()

  const indexCategoriesByHandle = (categories: ExistingCategory[]) => {
    const indexed = new Map<string, ExistingCategory[]>()

    for (const category of categories) {
      const matches = indexed.get(category.handle) ?? []
      matches.push(category)
      indexed.set(category.handle, matches)
    }

    return indexed
  }
  categoriesByHandle = indexCategoriesByHandle(existingCategories)

  const conflicts = definitions.flatMap(({ handle }) => {
    const matches = categoriesByHandle.get(handle) ?? []

    if (
      matches.length > 1 ||
      (matches.length === 1 &&
        categoryMetadata(matches[0]).poketo_catalog_taxonomy !==
          CATALOG_TAXONOMY_OWNER)
    ) {
      return [handle]
    }

    return []
  })

  const legacyConflicts = legacyTestCategories.flatMap((expected) => {
    const matches = categoriesByHandle.get(expected.handle) ?? []
    const category = matches[0]

    if (
      matches.length > 1 ||
      (category &&
        (category.name !== expected.name ||
          category.parent_category_id ||
          (category.category_children?.length ?? 0) > 0))
    ) {
      return [expected.handle]
    }

    return []
  })

  if (conflicts.length || legacyConflicts.length) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      `Catalog taxonomy seed found category handle conflicts: ${[...conflicts, ...legacyConflicts].join(", ")}. No category was changed. Resolve these collisions explicitly, then run the seed again.`
    )
  }

  const legacyIds = legacyTestCategories.flatMap(({ handle }) => {
    const category = categoriesByHandle.get(handle)?.[0]
    return category ? [category.id] : []
  })

  if (legacyIds.length) {
    await deleteProductCategoriesWorkflow(container).run({ input: legacyIds })

    const { data: remainingCategories } = await query.graph({
      entity: "product_category",
      fields: [
        "id",
        "handle",
        "name",
        "parent_category_id",
        "rank",
        "is_active",
        "is_internal",
        "metadata",
      ],
      pagination: { take: 1000 },
    })

    existingCategories = remainingCategories as ExistingCategory[]
    categoriesByHandle = indexCategoriesByHandle(existingCategories)
    logger.info(
      `Removed ${legacyIds.length} legacy sample categories; linked demo products were retained.`
    )
  }

  const taxonomyHandles = new Set(handles)
  const rankOffsetFor = (parentId: string | null | undefined) => {
    return existingCategories.filter(
      (category) =>
        (category.parent_category_id ?? null) === (parentId ?? null) &&
        !taxonomyHandles.has(category.handle)
    ).length
  }

  const categoryIds = new Map<string, string>()
  let created = 0
  let updated = 0

  for (const definition of definitions) {
    const existing = categoriesByHandle.get(definition.handle)?.[0]
    const parentCategoryId = definition.parent_handle
      ? categoryIds.get(definition.parent_handle)
      : undefined
    const rank = rankOffsetFor(parentCategoryId) + definition.rank

    if (definition.parent_handle && !parentCategoryId) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        `Catalog taxonomy seed could not resolve parent ${definition.parent_handle} for ${definition.handle}.`
      )
    }

    const metadata = {
      ...((existing && categoryMetadata(existing)) ?? {}),
      poketo_catalog_taxonomy: CATALOG_TAXONOMY_OWNER,
    }

    if (!existing) {
      const { result } = await createProductCategoriesWorkflow(container).run({
        input: {
          product_categories: [
            {
              name: definition.name,
              handle: definition.handle,
              parent_category_id: parentCategoryId,
              rank,
              is_active: true,
              is_internal: false,
              metadata,
            },
          ],
        },
      })

      categoryIds.set(definition.handle, result[0].id)
      created += 1
      continue
    }

    categoryIds.set(definition.handle, existing.id)

    const needsUpdate =
      existing.name !== definition.name ||
      (existing.parent_category_id ?? null) !== (parentCategoryId ?? null) ||
      existing.is_active !== true ||
      existing.is_internal !== false ||
      categoryMetadata(existing).poketo_catalog_taxonomy !==
        CATALOG_TAXONOMY_OWNER

    if (needsUpdate) {
      await updateProductCategoriesWorkflow(container).run({
        input: {
          selector: { id: existing.id },
          update: {
            name: definition.name,
            handle: definition.handle,
            parent_category_id: parentCategoryId ?? null,
            is_active: true,
            is_internal: false,
            metadata,
          },
        },
      })
      updated += 1
    }
  }

  logger.info(
    `Catalog taxonomy ready: ${definitions.length} categories (${created} created, ${updated} updated, product links outside removed legacy categories preserved).`
  )

  return {
    categories: definitions.length,
    created,
    updated,
    categoryIds,
  }
}

export async function seedCatalogDemoProductAssignments(
  container: MedusaContainer,
  categoryIds: Map<string, string>
) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const assignments = [
    { productHandle: "t-shirt", categoryHandle: "gifts" },
    { productHandle: "sweatshirt", categoryHandle: "up-to-4" },
    { productHandle: "sweatpants", categoryHandle: "preschoolers" },
  ]

  logger.info("Checking development products for the category showcase...")
  const { data } = await query.graph({
    entity: "product",
    fields: ["id", "handle", "categories.id"],
    filters: { handle: assignments.map(({ productHandle }) => productHandle) },
    pagination: { take: assignments.length },
  })

  const products = data as Array<{
    id: string
    handle: string
    categories?: { id: string }[]
  }>
  logger.info(`Found ${products.length} matching development product(s).`)
  const productsByHandle = new Map(
    products.map((product) => [product.handle, product])
  )
  const missingProducts = assignments
    .map(({ productHandle }) => productHandle)
    .filter((handle) => !productsByHandle.has(handle))

  if (missingProducts.length) {
    logger.warn(
      `Skipped catalog demo product assignments; missing product handle(s): ${missingProducts.join(", ")}. Run the initial data seed first.`
    )
    return { assigned: 0, skipped: missingProducts.length }
  }

  const updates = assignments.flatMap(({ productHandle, categoryHandle }) => {
    const product = productsByHandle.get(productHandle)!
    const categoryId = categoryIds.get(categoryHandle)

    if (!categoryId) {
      throw new MedusaError(
        MedusaError.Types.NOT_FOUND,
        `Catalog demo assignment cannot resolve category ${categoryHandle}.`
      )
    }

    const productCategoryIds = new Set(
      (product.categories ?? []).map(({ id }) => id)
    )

    if (productCategoryIds.has(categoryId)) {
      return []
    }

    productCategoryIds.add(categoryId)
    return [{ id: product.id, category_ids: [...productCategoryIds] }]
  })

  if (updates.length) {
    await updateProductsWorkflow(container).run({
      input: { products: updates },
    })
  }

  logger.info(
    `Catalog demo products assigned to Gifts, Children up to 4, and Preschoolers (${updates.length} updated).`
  )

  return { assigned: assignments.length, updated: updates.length }
}
