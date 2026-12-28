import { CatalogCategory } from "@lib/data/catalog-categories"
import { CategoryTranslations, translateCategoryName } from "@lib/util/category-name"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

export default function CategoryMenuItem({
  category,
  translations,
  depth = 0,
}: {
  category: CatalogCategory
  translations: CategoryTranslations
  depth?: number
}) {
  const children = category.category_children
  const root = depth === 0
  const groupClass =
    depth === 0
      ? "group/menu-root"
      : depth === 1
        ? "group/menu-level-one"
        : depth === 2
          ? "group/menu-level-two"
          : "group/menu-level-three"
  const dropdownClass =
    depth === 0
      ? "group-hover/menu-root:visible group-hover/menu-root:opacity-100 group-focus-within/menu-root:visible group-focus-within/menu-root:opacity-100"
      : depth === 1
        ? "group-hover/menu-level-one:visible group-hover/menu-level-one:opacity-100 group-focus-within/menu-level-one:visible group-focus-within/menu-level-one:opacity-100"
        : depth === 2
          ? "group-hover/menu-level-two:visible group-hover/menu-level-two:opacity-100 group-focus-within/menu-level-two:visible group-focus-within/menu-level-two:opacity-100"
          : "group-hover/menu-level-three:visible group-hover/menu-level-three:opacity-100 group-focus-within/menu-level-three:visible group-focus-within/menu-level-three:opacity-100"

  return (
    <li className={`${groupClass} ${root ? "relative flex h-full items-center" : "relative"}`}>
      <LocalizedClientLink
        href={`/categories/${category.handle}`}
        className={
          root
            ? "py-4 text-xs font-medium uppercase tracking-wide text-ui-fg-base transition-colors hover:text-ui-fg-interactive"
            : "flex items-center justify-between gap-6 px-4 py-2 text-sm text-ui-fg-base hover:bg-ui-bg-subtle"
        }
      >
        {translateCategoryName(category, translations)}
        {!root && children.length > 0 && (
          <span aria-hidden="true" className="text-ui-fg-muted">
            ›
          </span>
        )}
      </LocalizedClientLink>
      {children.length > 0 && (
        <ul
          className={
            root
              ? `invisible absolute left-0 top-full z-50 min-w-56 border border-ui-border-base bg-white py-2 opacity-0 shadow-lg transition-opacity ${dropdownClass}`
              : `invisible absolute left-full top-0 z-50 min-w-56 border border-ui-border-base bg-white py-2 opacity-0 shadow-lg transition-opacity ${dropdownClass}`
          }
        >
          {children.map((child) => (
            <CategoryMenuItem
              key={child.id}
              category={child}
              translations={translations}
              depth={depth + 1}
            />
          ))}
        </ul>
      )}
    </li>
  )
}
