/// <reference types="jest" />

import { readFileSync } from "node:fs"
import { resolve } from "node:path"

import { getCatalogCategoryDefinitions } from "../catalog-taxonomy"

describe("Poketo catalog taxonomy", () => {
  it("creates the complete requested tree with globally unique handles", () => {
    const categories = getCatalogCategoryDefinitions()
    const handles = categories.map(({ handle }) => handle)

    expect(categories).toHaveLength(55)
    expect(new Set(handles).size).toBe(handles.length)
    expect(handles).toContain("up-to-4-games")
    expect(handles).toContain("preschoolers-games")
    expect(handles).toContain("schoolchildren-from-6-games")
    expect(handles).toContain("schoolchildren-from-8-multiplication")
    expect(handles).toContain(
      "schools-and-kindergartens-third-grade-multiplication"
    )
    expect(handles).toContain("schoolchildren-downloadable-worksheets")
    expect(handles).toContain(
      "schools-and-kindergartens-downloadable-worksheets"
    )
  })

  it("has a localized label for every category handle in all launch locales", () => {
    const definitions = getCatalogCategoryDefinitions()
    const locales = ["en", "cs", "es", "de"]

    for (const locale of locales) {
      const messages = JSON.parse(
        readFileSync(
          resolve(__dirname, `../../../../storefront/messages/${locale}.json`),
          "utf8"
        )
      ) as { CatalogCategories: Record<string, string> }

      for (const category of definitions) {
        expect(messages.CatalogCategories[category.handle]).toBeTruthy()
        if (locale === "en") {
          expect(messages.CatalogCategories[category.handle]).toBe(category.name)
        }
      }
    }
  })

})
