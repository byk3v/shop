# Catalog taxonomy implementation

## Current support

The backend runs Medusa 2.23.2 and uses native product categories. The earlier flat sample categories (`Shirts`, `Sweatshirts`, `Pants`, and `Merch`) have been removed from the local development catalog. Products can be linked to multiple categories. The Next.js storefront uses the native Store API and has localized country routes, category pages, product pages, and `next-intl` messages for English, Czech, Spanish, and German.

The storefront previously queried only the selected category, built navigation from category roots, and did not localize category labels. Product pages already use the product handle for their stable URL.

## Implemented architecture

### Native categories and seed

`apps/backend/src/lib/catalog-taxonomy.ts` holds the requested example hierarchy as data and derives every child handle from its complete parent handle plus its suffix. It creates categories through Medusa core category workflows, parents children with `parent_category_id`, and marks managed records in metadata. The `initial-data-seed.ts` flow runs it after creating its four existing sample categories. A standalone command is available for development:

```sh
cd apps/backend
pnpm run seed:catalog
```

The seed preflights all requested handles before writes. An unowned or ambiguous handle causes an error rather than overwriting an unrelated category. It removes the four known legacy sample categories by exact handle/name after checking they are roots without children; associated demo products remain, but those old category links are detached. It also assigns the existing `t-shirt`, `sweatshirt`, and `sweatpants` development products to `gifts`, `up-to-4`, and `preschoolers`, preserving their other category links. Re-running reuses taxonomy category IDs and does not duplicate those assignments. New categories receive sibling ranks in the declared order; managed categories keep their stored rank on later runs because Medusa rank updates reorder sibling records. Other categories and products remain in place.

The current taxonomy has 55 category records. It includes separate downloadable worksheet branches under schoolchildren and schools/kindergartens, and distinct same-label categories such as `up-to-4-games`, `preschoolers-games`, and `schoolchildren-from-6-games`.

### Localized labels

Medusa category names remain English. The storefront keeps translations centrally in `CatalogCategories` in `apps/storefront/messages/{en,cs,es,de}.json`, keyed by stable category handle. The shared `translateCategoryName` helper uses the localized value and falls back to the English Medusa name. The menu, category titles, subcategory cards, breadcrumbs, and product category breadcrumbs use this source. Locale routing and localized links keep category handles in the URL while changing the locale.

### Menu and visibility

`apps/storefront/src/lib/data/catalog-menu.ts` defines the ordered root menu as a list of handle references. A list permits repeated references to the same category. The category tree provides nested menu items and uses the same localized label function as the rest of the storefront. Active, public taxonomy categories appear in the menu even before products are assigned, so navigation is visible during catalog setup. The first three menu roots define the homepage feature order. The storefront excludes the four removed fixture handles from its tree to guard against stale Next.js fetch-cache results. Product-empty branches remain hidden from subcategory cards.

The Store API supplies active, public categories. `getCatalogCategoryTree` fetches products using the current country’s region through the existing product query, so published status, sales channel, and market visibility remain in force. It records visible product IDs per directly assigned category and calculates descendant counts as a set union. Empty roots and children appear in the top navigation while empty branches remain hidden from subcategory cards. Unreachable children (for example, children whose parent is unavailable) are omitted from the public tree.

### Category product listing

The category tree contains the selected category ID and every reachable descendant ID, including grandchildren. Category pages send this full ID set to `/store/products`; Medusa applies its normal product visibility, region, and option filters. Results are collected across API pages, deduplicated by product ID, sorted with a stable handle/ID tie-break, and paginated after the unique total is known. Product cards continue to link to `/products/{handle}` regardless of the category from which they were opened.

## Files and validation

- Backend seed implementation: `apps/backend/src/lib/catalog-taxonomy.ts`, `apps/backend/src/scripts/seed-catalog-taxonomy.ts`, `apps/backend/src/migration-scripts/initial-data-seed.ts`, and `apps/backend/package.json`.
- Storefront tree, menu, translations, and product listing: `apps/storefront/src/lib/data/`, `apps/storefront/src/lib/util/`, category/product templates and routes, shared navigation/footer, and four message files.
- Unit coverage checks all 55 unique handles and English/Czech/Spanish/German label coverage. The development seed removed four fixture categories, assigned three test products once, and its repeat pass made no category or product changes. Live storefront responses returned the first three category links and labels in all four locales; the three category pages rendered their assigned products. Backend and storefront TypeScript checks, Medusa lint, and storefront ESLint pass.

## Decisions still pending

1. Real product-to-category assignments. The current category hierarchy and names are the requested implementation example; only three clearly identified demo products are assigned for local storefront validation.
2. Whether the old apparel demo products should also be removed. This implementation retains the products and removes only their old category associations.
3. Whether merchandising needs a richer menu editor with custom labels or static destinations. The current ordered handle list supports repeated category links and nested category children.
4. The preferred product breadcrumb when a product belongs to several branches. The current product template uses the first category returned by Medusa, while its URL and canonical product handle stay stable.
5. Search facet presentation for repeated labels. The existing search index is not changed here; labels may need parent context or category handles to distinguish same-name branches.
6. Whether managed category sibling ranks should be explicitly reconciled after a manual reorder in Medusa Admin. The seed currently preserves managed ranks after creation to avoid rank side effects on sibling records and remain idempotent.

The seed was run only against the local development database. It has not been run against production.
