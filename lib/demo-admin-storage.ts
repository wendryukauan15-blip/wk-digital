import { getDemoProducts } from "@/lib/demo-products-storage"
import type { DemoProduct } from "@/lib/demo-products"

export type DemoOrderStatus =
  | "Novo"
  | "Em preparo"
  | "Saiu para entrega"
  | "Concluído"
  | "Cancelado"

export type DemoPaymentMethod = "Pix" | "Dinheiro" | "Cartão na entrega"

export type DemoAdminOrderItem = {
  productId: string
  name: string
  price: number
  quantity: number
}

export type DemoAdminOrder = {
  id: string
  customerName: string
  customerPhone: string
  customerAddress: string
  paymentMethod: DemoPaymentMethod
  status: DemoOrderStatus
  items: DemoAdminOrderItem[]
  subtotal: number
  notes: string
  source: "WhatsApp" | "Instagram" | "Google" | "Direto"
  createdAt: string
}

export type DemoAdminCustomer = {
  id: string
  name: string
  phone: string
  address: string
  ordersCount: number
  totalSpent: number
  lastOrderAt: string
}

export type CreateDemoOrderInput = {
  customerName: string
  customerPhone?: string
  customerAddress: string
  paymentMethod: DemoPaymentMethod
  items: DemoAdminOrderItem[]
  notes?: string
  source?: "WhatsApp" | "Instagram" | "Google" | "Direto"
}

export const DEMO_ADMIN_ORDERS_UPDATED_EVENT = "demo-admin-orders-updated"
export const DEMO_LAST_ORDER_UPDATED_EVENT = "demo-last-order-updated"

const ORDERS_KEY = "wk-demo-admin-orders"
const VISITS_KEY = "wk-demo-admin-visits"
const LAST_ORDER_ID_KEY = "wk-demo-last-order-id"

const customerNames = [
  "Lucas Martins",
  "Amanda Souza",
  "Carlos Henrique",
  "Fernanda Lima",
  "Rafaela Gomes",
  "João Pedro",
  "Larissa Alves",
  "Mateus Ribeiro",
  "Camila Rocha",
  "Bruno Fernandes",
  "Patrícia Silva",
  "Marcos Vinicius",
]

const streets = [
  "Rua Argentina, 245",
  "Av. Brasil, 891",
  "Rua Paraná, 120",
  "Rua Santa Catarina, 455",
  "Av. Rio Grande do Sul, 99",
  "Rua das Flores, 510",
  "Rua Bahia, 300",
]

const sources: DemoAdminOrder["source"][] = [
  "WhatsApp",
  "Instagram",
  "Google",
  "Direto",
]

const notesPool = [
  "Sem cebola",
  "Trocar refrigerante por água",
  "Entregar no portão",
  "Sem observações",
  "Pagar com troco para R$ 100",
  "Caprichar no molho",
]

function randomItem<T>(list: T[]) {
  return list[Math.floor(Math.random() * list.length)]
}

function randomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function formatPhone(index: number) {
  return `+55 45 9999${String(1000 + index).slice(-4)}`
}

function makeOrderId(index: number) {
  return `#${1800 + index}`
}

function hoursAgoToIso(hoursAgo: number) {
  const d = new Date()
  d.setHours(d.getHours() - hoursAgo)
  d.setMinutes(d.getMinutes() - randomInt(0, 50))
  return d.toISOString()
}

function getActiveProducts() {
  return getDemoProducts().filter((p) => p.status === "Ativo no cardápio")
}

function buildOrderItems(products: DemoProduct[]) {
  const count = randomInt(1, Math.min(3, Math.max(1, products.length)))
  const shuffled = [...products].sort(() => Math.random() - 0.5).slice(0, count)

  return shuffled.map((product) => ({
    productId: product.id,
    name: product.name,
    price: product.price,
    quantity: randomInt(1, 2),
  }))
}

function calcSubtotal(items: DemoAdminOrderItem[]) {
  return items.reduce((sum, item) => sum + item.price * item.quantity, 0)
}

function getNextOrderId(existingOrders: DemoAdminOrder[]) {
  const nextIdNumber =
    Math.max(
      1800,
      ...existingOrders.map((o) => {
        const n = Number(o.id.replace("#", ""))
        return Number.isFinite(n) ? n : 1800
      })
    ) + 1

  return `#${nextIdNumber}`
}

function generateSeedOrders(): DemoAdminOrder[] {
  const products = getActiveProducts()

  if (!products.length) return []

  const statuses: DemoOrderStatus[] = [
    "Novo",
    "Em preparo",
    "Saiu para entrega",
    "Concluído",
    "Concluído",
    "Concluído",
    "Concluído",
    "Cancelado",
  ]

  return Array.from({ length: 18 }).map((_, index) => {
    const items = buildOrderItems(products)
    const subtotal = calcSubtotal(items)

    return {
      id: makeOrderId(index + 1),
      customerName: customerNames[index % customerNames.length],
      customerPhone: formatPhone(index + 1),
      customerAddress: `${randomItem(streets)}, Centro`,
      paymentMethod: randomItem(["Pix", "Dinheiro", "Cartão na entrega"]),
      status: statuses[index % statuses.length],
      items,
      subtotal,
      notes: randomItem(notesPool),
      source: randomItem(sources),
      createdAt: hoursAgoToIso(index * 2 + 1),
    }
  })
}

export function getDemoAdminOrders(): DemoAdminOrder[] {
  if (typeof window === "undefined") return []

  const raw = window.localStorage.getItem(ORDERS_KEY)
  if (raw) {
    try {
      return JSON.parse(raw) as DemoAdminOrder[]
    } catch {
      window.localStorage.removeItem(ORDERS_KEY)
    }
  }

  const seed = generateSeedOrders()
  window.localStorage.setItem(ORDERS_KEY, JSON.stringify(seed))
  return seed
}

export function saveDemoAdminOrders(orders: DemoAdminOrder[]) {
  if (typeof window === "undefined") return
  window.localStorage.setItem(ORDERS_KEY, JSON.stringify(orders))
  window.dispatchEvent(new Event(DEMO_ADMIN_ORDERS_UPDATED_EVENT))
  window.dispatchEvent(new Event(DEMO_LAST_ORDER_UPDATED_EVENT))
}

export function getDemoOrderById(orderId: string) {
  return getDemoAdminOrders().find((order) => order.id === orderId) || null
}

export function setDemoLastOrderId(orderId: string) {
  if (typeof window === "undefined") return
  window.localStorage.setItem(LAST_ORDER_ID_KEY, orderId)
  window.dispatchEvent(new Event(DEMO_LAST_ORDER_UPDATED_EVENT))
}

export function getDemoLastOrderId() {
  if (typeof window === "undefined") return null
  return window.localStorage.getItem(LAST_ORDER_ID_KEY)
}

export function clearDemoLastOrderId() {
  if (typeof window === "undefined") return
  window.localStorage.removeItem(LAST_ORDER_ID_KEY)
  window.dispatchEvent(new Event(DEMO_LAST_ORDER_UPDATED_EVENT))
}

export function getDemoLastOrder() {
  const orderId = getDemoLastOrderId()
  if (!orderId) return null
  return getDemoOrderById(orderId)
}

export function createDemoOrderFromSite(
  input: CreateDemoOrderInput
): DemoAdminOrder | null {
  if (typeof window === "undefined") return null
  if (!input.items.length) return null

  const orders = getDemoAdminOrders()
  const subtotal = calcSubtotal(input.items)

  const newOrder: DemoAdminOrder = {
    id: getNextOrderId(orders),
    customerName: input.customerName.trim(),
    customerPhone: input.customerPhone?.trim() || "",
    customerAddress: input.customerAddress.trim(),
    paymentMethod: input.paymentMethod,
    status: "Novo",
    items: input.items,
    subtotal,
    notes: input.notes?.trim() || "Sem observações",
    source: input.source || "WhatsApp",
    createdAt: new Date().toISOString(),
  }

  saveDemoAdminOrders([newOrder, ...orders].slice(0, 100))
  setDemoLastOrderId(newOrder.id)

  return newOrder
}

export function seedOneNewDemoOrder() {
  if (typeof window === "undefined") return

  const products = getActiveProducts()
  if (!products.length) return

  const orders = getDemoAdminOrders()
  const items = buildOrderItems(products)
  const subtotal = calcSubtotal(items)

  const newOrder: DemoAdminOrder = {
    id: getNextOrderId(orders),
    customerName: randomItem(customerNames),
    customerPhone: formatPhone(orders.length + 1),
    customerAddress: `${randomItem(streets)}, Centro`,
    paymentMethod: randomItem(["Pix", "Dinheiro", "Cartão na entrega"]),
    status: randomItem(["Novo", "Em preparo", "Saiu para entrega"]),
    items,
    subtotal,
    notes: randomItem(notesPool),
    source: randomItem(sources),
    createdAt: new Date().toISOString(),
  }

  saveDemoAdminOrders([newOrder, ...orders].slice(0, 50))
}

export function updateDemoOrderStatus(id: string, status: DemoOrderStatus) {
  const orders = getDemoAdminOrders().map((order) =>
    order.id === id ? { ...order, status } : order
  )

  saveDemoAdminOrders(orders)

  const lastOrderId = getDemoLastOrderId()
  if (lastOrderId === id && typeof window !== "undefined") {
    window.dispatchEvent(new Event(DEMO_LAST_ORDER_UPDATED_EVENT))
  }
}

export function getDemoAdminCustomers(): DemoAdminCustomer[] {
  const orders = getDemoAdminOrders()
  const map = new Map<string, DemoAdminCustomer>()

  for (const order of orders) {
    const key = order.customerPhone || `${order.customerName}-${order.customerAddress}`

    const existing = map.get(key)
    if (!existing) {
      map.set(key, {
        id: key,
        name: order.customerName,
        phone: order.customerPhone,
        address: order.customerAddress,
        ordersCount: 1,
        totalSpent: order.subtotal,
        lastOrderAt: order.createdAt,
      })
      continue
    }

    existing.ordersCount += 1

    if (order.status !== "Cancelado") {
      existing.totalSpent += order.subtotal
    }

    if (new Date(order.createdAt) > new Date(existing.lastOrderAt)) {
      existing.lastOrderAt = order.createdAt
      existing.address = order.customerAddress
    }
  }

  return Array.from(map.values()).sort((a, b) => b.totalSpent - a.totalSpent)
}

export function getDemoVisits() {
  if (typeof window === "undefined") {
    return {
      today: 3842,
      week: [1820, 2140, 1980, 2460, 3120, 4280, 3650],
    }
  }

  const raw = window.localStorage.getItem(VISITS_KEY)
  if (raw) {
    try {
      return JSON.parse(raw) as {
        today: number
        week: number[]
      }
    } catch {
      window.localStorage.removeItem(VISITS_KEY)
    }
  }

  const data = {
    today: 3200 + randomInt(200, 900),
    week: [1820, 2140, 1980, 2460, 3120, 4280, 3650].map(
      (value) => value + randomInt(-120, 160)
    ),
  }

  window.localStorage.setItem(VISITS_KEY, JSON.stringify(data))
  return data
}

export function formatCurrency(value: number) {
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  })
}

export function formatDateTime(value: string) {
  return new Date(value).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  })
}