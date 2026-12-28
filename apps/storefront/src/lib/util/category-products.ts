export function paginateUniqueProducts<T extends { id: string }>(
  products: T[],
  page: number,
  limit: number,
  sort: (products: T[]) => T[]
) {
  const uniqueProducts = new Map<string, T>()

  for (const product of products) {
    uniqueProducts.set(product.id, product)
  }

  const sortedProducts = sort([...uniqueProducts.values()])
  const start = (Math.max(1, page) - 1) * limit

  return {
    products: sortedProducts.slice(start, start + limit),
    count: uniqueProducts.size,
  }
}
