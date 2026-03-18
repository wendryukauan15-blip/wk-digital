import type { DemoProduct } from "@/lib/demo-products"
import { demoProductsSeed } from "@/lib/demo-products"

const STORAGE_KEY = "wk-demo-products"
export const DEMO_PRODUCTS_UPDATED_EVENT = "demo-products-updated"

function isBrowser() {
  return typeof window !== "undefined"
}

export function getDefaultDemoProducts(): DemoProduct[] {
  return structuredClone(demoProductsSeed)
}

export function getDemoProducts(): DemoProduct[] {
  if (!isBrowser()) return getDefaultDemoProducts()

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)

    if (!raw) {
      const seed = getDefaultDemoProducts()
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seed))
      return seed
    }

    const parsed = JSON.parse(raw)

    if (!Array.isArray(parsed)) {
      const seed = getDefaultDemoProducts()
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seed))
      return seed
    }

    return parsed as DemoProduct[]
  } catch {
    const seed = getDefaultDemoProducts()
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seed))
    return seed
  }
}

export function saveDemoProducts(products: DemoProduct[]) {
  if (!isBrowser()) return
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(products))
  window.dispatchEvent(new Event(DEMO_PRODUCTS_UPDATED_EVENT))
}

export function addDemoProduct(product: DemoProduct) {
  const current = getDemoProducts()
  saveDemoProducts([product, ...current])
}

export function updateDemoProduct(
  productId: string,
  updates: Partial<DemoProduct>
) {
  const current = getDemoProducts()
  const next = current.map((item) =>
    item.id === productId ? { ...item, ...updates } : item
  )
  saveDemoProducts(next)
}

export function removeDemoProduct(productId: string) {
  const current = getDemoProducts()
  const next = current.filter((item) => item.id !== productId)
  saveDemoProducts(next)
}

export function resetDemoProducts() {
  saveDemoProducts(getDefaultDemoProducts())
}