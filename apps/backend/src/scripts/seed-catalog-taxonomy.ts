import type { ExecArgs } from "@medusajs/framework/types"
import {
  seedCatalogCategories,
  seedCatalogDemoProductAssignments,
} from "../lib/catalog-taxonomy"

export default async function seedCatalogTaxonomy({
  container,
}: ExecArgs) {
  const { categoryIds } = await seedCatalogCategories(container)
  await seedCatalogDemoProductAssignments(container, categoryIds)
}
