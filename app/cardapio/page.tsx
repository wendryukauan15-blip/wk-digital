"use client"

import Link from "next/link"
import { useEffect, useMemo, useState, type ReactNode } from "react"
import type { DemoProduct, MenuCategory } from "@/lib/demo-products"
import {
  DEMO_PRODUCTS_UPDATED_EVENT,
  getDemoProducts,
} from "@/lib/demo-products-storage"
import type { DemoStoreSettings } from "@/lib/demo-store"
import {
  DEMO_STORE_UPDATED_EVENT,
  getDemoStore,
} from "@/lib/demo-store-storage"
import {
  createDemoOrderFromSite,
  type DemoPaymentMethod,
} from "@/lib/demo-admin-storage"

type PaymentMethod = DemoPaymentMethod
type OrderType = "Entrega" | "Retirada"

type CartItem = DemoProduct & {
  quantity: number
}

type CheckoutDraft = {
  name: string
  address: string
  paymentMethod: PaymentMethod
  orderType: OrderType
}

const categories: MenuCategory[] = [
  "Todos",
  "Burgers",
  "Pizzas",
  "Combos",
  "Bebidas",
]

const CHECKOUT_DRAFT_KEY = "wk-demo-checkout-draft"

function formatPrice(price: number) {
  return price.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  })
}

function buildWhatsAppLink(phone: string, message: string) {
  const normalizedPhone = phone.replace(/\D/g, "")
  return `https://wa.me/${normalizedPhone}?text=${encodeURIComponent(message)}`
}

function shouldShowBadge(product: DemoProduct) {
  return Boolean(product.featured && product.badge?.trim())
}

function getSavedCheckoutDraft(): CheckoutDraft | null {
  if (typeof window === "undefined") return null

  const raw = window.localStorage.getItem(CHECKOUT_DRAFT_KEY)
  if (!raw) return null

  try {
    return JSON.parse(raw) as CheckoutDraft
  } catch {
    window.localStorage.removeItem(CHECKOUT_DRAFT_KEY)
    return null
  }
}

function saveCheckoutDraft(draft: CheckoutDraft) {
  if (typeof window === "undefined") return
  window.localStorage.setItem(CHECKOUT_DRAFT_KEY, JSON.stringify(draft))
}

function hexToRgba(hex: string, alpha: number) {
  const safeHex = hex.replace("#", "").trim()

  if (safeHex.length !== 6) {
    return `rgba(255,255,255,${alpha})`
  }

  const r = Number.parseInt(safeHex.slice(0, 2), 16)
  const g = Number.parseInt(safeHex.slice(2, 4), 16)
  const b = Number.parseInt(safeHex.slice(4, 6), 16)

  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

function Toast({
  message,
  onClose,
  primaryColor,
}: {
  message: string
  onClose: () => void
  primaryColor: string
}) {
  return (
    <div className="pointer-events-none fixed left-1/2 top-4 z-[120] w-[calc(100%-20px)] max-w-[460px] -translate-x-1/2">
      <div
        className="pointer-events-auto rounded-[24px] border px-4 py-4 shadow-[0_24px_60px_rgba(0,0,0,0.35)] backdrop-blur-2xl animate-[toastIn_.35s_ease]"
        style={{
          borderColor: hexToRgba(primaryColor, 0.24),
          background: `linear-gradient(180deg, ${hexToRgba(
            primaryColor,
            0.18
          )} 0%, rgba(11,18,32,0.92) 100%)`,
        }}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm font-black text-white">
              Pedido registrado com sucesso
            </p>
            <p className="mt-1 text-xs leading-5 text-white/80">{message}</p>
          </div>

          <button
            onClick={onClose}
            className="shrink-0 rounded-full border border-white/10 bg-white/10 px-3 py-1 text-[11px] font-semibold text-white/90"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  )
}

function FieldLabel({ children }: { children: ReactNode }) {
  return (
    <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.24em] text-white/40">
      {children}
    </p>
  )
}

function PremiumModal({
  open,
  onClose,
  title,
  subtitle,
  accentColor,
  children,
}: {
  open: boolean
  onClose: () => void
  title: string
  subtitle: string
  accentColor: string
  children: ReactNode
}) {
  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-[6px] animate-[fadeIn_.22s_ease]"
      onClick={onClose}
    >
      <div className="flex min-h-dvh items-end justify-center sm:p-4">
        <div
          onClick={(e) => e.stopPropagation()}
          className="flex h-[92dvh] w-full max-w-[470px] flex-col overflow-hidden rounded-t-[34px] border border-white/10 bg-[#0b1220] shadow-[0_-30px_90px_rgba(0,0,0,0.55)] animate-[sheetUp_.32s_cubic-bezier(0.22,1,0.36,1)] sm:h-[88vh] sm:rounded-[34px]"
        >
          <div className="relative border-b border-white/10 bg-[#0b1220]/95 px-4 pb-4 pt-3 backdrop-blur-2xl">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.06),transparent_55%)]" />
            <div className="relative">
              <div className="mx-auto mb-4 h-1.5 w-14 rounded-full bg-white/15" />

              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p
                    className="text-[11px] font-semibold uppercase tracking-[0.28em]"
                    style={{ color: accentColor }}
                  >
                    {subtitle}
                  </p>
                  <h2 className="mt-1 text-[2rem] font-black leading-none text-white">
                    {title}
                  </h2>
                </div>

                <button
                  onClick={onClose}
                  className="shrink-0 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold text-white/90 transition-all hover:bg-white/10"
                >
                  Fechar
                </button>
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-4 pb-6 pt-4 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
            {children}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function CardapioPage() {
  const [activeCategory, setActiveCategory] = useState<MenuCategory>("Todos")
  const [search, setSearch] = useState("")
  const [products, setProducts] = useState<DemoProduct[]>([])
  const [store, setStore] = useState<DemoStoreSettings | null>(null)

  const [cart, setCart] = useState<CartItem[]>([])
  const [isCartOpen, setIsCartOpen] = useState(false)

  const [customerName, setCustomerName] = useState("")
  const [customerAddress, setCustomerAddress] = useState("")
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("Pix")
  const [orderType, setOrderType] = useState<OrderType>("Entrega")
  const [notes, setNotes] = useState("")

  const [nameError, setNameError] = useState("")
  const [addressError, setAddressError] = useState("")
  const [formMessage, setFormMessage] = useState("")

  const [quickBuyProduct, setQuickBuyProduct] = useState<DemoProduct | null>(null)
  const [quickBuyQuantity, setQuickBuyQuantity] = useState(1)
  const [quickBuyName, setQuickBuyName] = useState("")
  const [quickBuyAddress, setQuickBuyAddress] = useState("")
  const [quickBuyPayment, setQuickBuyPayment] = useState<PaymentMethod>("Pix")
  const [quickBuyOrderType, setQuickBuyOrderType] =
    useState<OrderType>("Entrega")
  const [quickBuyNotes, setQuickBuyNotes] = useState("")
  const [quickBuyNameError, setQuickBuyNameError] = useState("")
  const [quickBuyAddressError, setQuickBuyAddressError] = useState("")
  const [quickBuyFormMessage, setQuickBuyFormMessage] = useState("")

  const [toastMessage, setToastMessage] = useState("")

  useEffect(() => {
    const loadProducts = () => {
      setProducts(getDemoProducts())
    }

    loadProducts()

    const sync = () => loadProducts()
    window.addEventListener(DEMO_PRODUCTS_UPDATED_EVENT, sync)

    return () => {
      window.removeEventListener(DEMO_PRODUCTS_UPDATED_EVENT, sync)
    }
  }, [])

  useEffect(() => {
    const loadStore = () => {
      setStore(getDemoStore())
    }

    loadStore()

    const sync = () => loadStore()
    window.addEventListener(DEMO_STORE_UPDATED_EVENT, sync)

    return () => {
      window.removeEventListener(DEMO_STORE_UPDATED_EVENT, sync)
    }
  }, [])

  useEffect(() => {
    const draft = getSavedCheckoutDraft()
    if (!draft) return

    setCustomerName(draft.name || "")
    setCustomerAddress(draft.address || "")
    setPaymentMethod(draft.paymentMethod || "Pix")
    setOrderType(draft.orderType || "Entrega")

    setQuickBuyName(draft.name || "")
    setQuickBuyAddress(draft.address || "")
    setQuickBuyPayment(draft.paymentMethod || "Pix")
    setQuickBuyOrderType(draft.orderType || "Entrega")
  }, [])

  useEffect(() => {
    if (!toastMessage) return

    const timer = setTimeout(() => {
      setToastMessage("")
    }, 3500)

    return () => clearTimeout(timer)
  }, [toastMessage])

  useEffect(() => {
    if (isCartOpen || quickBuyProduct) {
      document.body.style.overflow = "hidden"
    } else {
      document.body.style.overflow = ""
    }

    return () => {
      document.body.style.overflow = ""
    }
  }, [isCartOpen, quickBuyProduct])

  const safeThemeColors = useMemo(() => {
    return (
      store?.themeColors || {
        primary: store?.corPrimaria || "#f97316",
        secondary: "#ef4444",
        accent: "#fb923c",
        background: "#050816",
        surface: "#0c1020",
        card: "#0b1220",
        textPrimary: "#ffffff",
        textSecondary: "rgba(255,255,255,0.72)",
        badge: store?.corPrimaria || "#f97316",
        whatsapp: "#22c55e",
      }
    )
  }, [store])

  const filteredProducts = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase()

    return products
      .filter((item) => item.status === "Ativo no cardápio")
      .filter((item) => {
        const matchesCategory =
          activeCategory === "Todos" || item.category === activeCategory

        const matchesSearch =
          !normalizedSearch ||
          item.name.toLowerCase().includes(normalizedSearch) ||
          item.description.toLowerCase().includes(normalizedSearch) ||
          item.category.toLowerCase().includes(normalizedSearch)

        return matchesCategory && matchesSearch
      })
  }, [activeCategory, search, products])

  const cartItemsCount = useMemo(
    () => cart.reduce((acc, item) => acc + item.quantity, 0),
    [cart]
  )

  const cartSubtotal = useMemo(
    () => cart.reduce((acc, item) => acc + item.price * item.quantity, 0),
    [cart]
  )

  const deliveryFee = useMemo(() => {
    if (!store) return 0
    if (orderType === "Retirada") return 0
    if (!store.deliveryAtivo) return 0
    if (cartSubtotal <= 0) return 0

    if (store.taxaGratisAcimaDe > 0 && cartSubtotal >= store.taxaGratisAcimaDe) {
      return 0
    }

    return store.taxaEntrega || 0
  }, [store, cartSubtotal, orderType])

  const cartTotal = useMemo(() => {
    return cartSubtotal + deliveryFee
  }, [cartSubtotal, deliveryFee])

  const quickBuySubtotal = useMemo(() => {
    if (!quickBuyProduct) return 0
    return quickBuyProduct.price * quickBuyQuantity
  }, [quickBuyProduct, quickBuyQuantity])

  const quickBuyDeliveryFee = useMemo(() => {
    if (!store) return 0
    if (quickBuyOrderType === "Retirada") return 0
    if (!store.deliveryAtivo) return 0
    if (!quickBuyProduct) return 0

    if (
      store.taxaGratisAcimaDe > 0 &&
      quickBuySubtotal >= store.taxaGratisAcimaDe
    ) {
      return 0
    }

    return store.taxaEntrega || 0
  }, [store, quickBuyProduct, quickBuySubtotal, quickBuyOrderType])

  const quickBuyTotal = useMemo(() => {
    return quickBuySubtotal + quickBuyDeliveryFee
  }, [quickBuySubtotal, quickBuyDeliveryFee])

  function getCartQuantity(productId: string) {
    return cart.find((item) => item.id === productId)?.quantity || 0
  }

  function addToCart(product: DemoProduct) {
    setCart((prev) => {
      const exists = prev.find((item) => item.id === product.id)

      if (exists) {
        return prev.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      }

      return [...prev, { ...product, quantity: 1 }]
    })
  }

  function increaseQuantity(productId: string) {
    setCart((prev) =>
      prev.map((item) =>
        item.id === productId
          ? { ...item, quantity: item.quantity + 1 }
          : item
      )
    )
  }

  function decreaseQuantity(productId: string) {
    setCart((prev) =>
      prev
        .map((item) =>
          item.id === productId
            ? { ...item, quantity: item.quantity - 1 }
            : item
        )
        .filter((item) => item.quantity > 0)
    )
  }

  function removeFromCart(productId: string) {
    setCart((prev) => prev.filter((item) => item.id !== productId))
  }

  function handleOpenCart() {
    setIsCartOpen(true)
    setFormMessage("")
  }

  function saveCustomerDraft(
    name: string,
    address: string,
    payment: PaymentMethod,
    type: OrderType
  ) {
    saveCheckoutDraft({
      name: name.trim(),
      address: address.trim(),
      paymentMethod: payment,
      orderType: type,
    })
  }

  function keepSavedCheckoutDraftSafe(keepSavedData: boolean) {
    return keepSavedData ? getSavedCheckoutDraft() : null
  }

  function resetQuickBuyForm(keepSavedData = true) {
    const draft = keepSavedCheckoutDraftSafe(keepSavedData)

    setQuickBuyQuantity(1)
    setQuickBuyName(draft?.name || "")
    setQuickBuyAddress(draft?.address || "")
    setQuickBuyPayment(draft?.paymentMethod || "Pix")
    setQuickBuyOrderType(draft?.orderType || "Entrega")
    setQuickBuyNotes("")
    setQuickBuyNameError("")
    setQuickBuyAddressError("")
    setQuickBuyFormMessage("")
  }

  function openQuickBuy(product: DemoProduct) {
    setQuickBuyProduct(product)
    resetQuickBuyForm(true)
  }

  function closeQuickBuy() {
    setQuickBuyProduct(null)
    resetQuickBuyForm(true)
  }

  function increaseQuickBuyQuantity() {
    setQuickBuyQuantity((prev) => prev + 1)
  }

  function decreaseQuickBuyQuantity() {
    setQuickBuyQuantity((prev) => (prev > 1 ? prev - 1 : 1))
  }

  function resetCartCheckoutAfterOrder() {
    const draft = getSavedCheckoutDraft()

    setCart([])
    setCustomerName(draft?.name || "")
    setCustomerAddress(draft?.address || "")
    setPaymentMethod(draft?.paymentMethod || "Pix")
    setOrderType(draft?.orderType || "Entrega")
    setNotes("")
    setNameError("")
    setAddressError("")
    setFormMessage("")
    setIsCartOpen(false)
  }

  function handleFinishQuickBuy() {
    if (!quickBuyProduct || !store) return

    let hasError = false

    if (!quickBuyName.trim()) {
      setQuickBuyNameError("Informe seu nome.")
      hasError = true
    } else {
      setQuickBuyNameError("")
    }

    if (quickBuyOrderType === "Entrega" && !quickBuyAddress.trim()) {
      setQuickBuyAddressError("Informe seu endereço.")
      hasError = true
    } else {
      setQuickBuyAddressError("")
    }

    if (hasError) {
      setQuickBuyFormMessage("Preencha os campos obrigatórios para continuar.")
      return
    }

    setQuickBuyFormMessage("")
    saveCustomerDraft(
      quickBuyName,
      quickBuyAddress,
      quickBuyPayment,
      quickBuyOrderType
    )

    const createdOrder = createDemoOrderFromSite({
      customerName: quickBuyName,
      customerAddress:
        quickBuyOrderType === "Retirada"
          ? "Retirada no local"
          : quickBuyAddress,
      paymentMethod: quickBuyPayment,
      items: [
        {
          productId: quickBuyProduct.id,
          name: quickBuyProduct.name,
          price: quickBuyProduct.price,
          quantity: quickBuyQuantity,
        },
      ],
      notes:
        quickBuyOrderType === "Retirada"
          ? `${quickBuyNotes?.trim() || "Sem observações"} | Tipo: Retirada`
          : quickBuyNotes,
      source: "WhatsApp",
    })

    if (!createdOrder) {
      setQuickBuyFormMessage("Não foi possível registrar o pedido agora.")
      return
    }

    const finalMessage = `*PEDIDO RAPIDO*
Numero: ${createdOrder.id}

Item:
- ${quickBuyQuantity}x ${quickBuyProduct.name} — ${formatPrice(quickBuySubtotal)}

Categoria: ${quickBuyProduct.category}
Tipo: ${quickBuyOrderType}
Subtotal: ${formatPrice(quickBuySubtotal)}
Frete: ${
      quickBuyOrderType === "Retirada"
        ? "R$ 0,00"
        : formatPrice(quickBuyDeliveryFee)
    }
Total: ${formatPrice(quickBuyTotal)}

Nome: ${quickBuyName}
Endereco: ${
      quickBuyOrderType === "Retirada" ? "Retirada no local" : quickBuyAddress
    }
Pagamento: ${quickBuyPayment}

Observacao: ${quickBuyNotes.trim() || "Sem observações"}`

    setToastMessage(
      `Pedido ${createdOrder.id} registrado. Agora o cliente pode acompanhar o status na home.`
    )

    closeQuickBuy()
    window.open(buildWhatsAppLink("5545999857670", finalMessage), "_blank")
  }

  function handleFinishOrder() {
    if (!store) return

    if (cart.length === 0) {
      setFormMessage("Adicione itens ao carrinho para finalizar.")
      return
    }

    if (store.pedidoMinimo > 0 && cartSubtotal < store.pedidoMinimo) {
      setFormMessage(`O pedido mínimo é ${formatPrice(store.pedidoMinimo)}.`)
      return
    }

    let hasError = false

    if (!customerName.trim()) {
      setNameError("Informe seu nome.")
      hasError = true
    } else {
      setNameError("")
    }

    if (orderType === "Entrega" && !customerAddress.trim()) {
      setAddressError("Informe seu endereço.")
      hasError = true
    } else {
      setAddressError("")
    }

    if (hasError) {
      setFormMessage("Preencha os campos obrigatórios para continuar.")
      return
    }

    setFormMessage("")
    saveCustomerDraft(customerName, customerAddress, paymentMethod, orderType)

    const createdOrder = createDemoOrderFromSite({
      customerName,
      customerAddress:
        orderType === "Retirada" ? "Retirada no local" : customerAddress,
      paymentMethod,
      items: cart.map((item) => ({
        productId: item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
      })),
      notes:
        orderType === "Retirada"
          ? `${notes?.trim() || "Sem observações"} | Tipo: Retirada`
          : notes,
      source: "WhatsApp",
    })

    if (!createdOrder) {
      setFormMessage("Não foi possível registrar o pedido agora.")
      return
    }

    const orderLines = cart
      .map(
        (item) =>
          `- ${item.quantity}x ${item.name} — ${formatPrice(
            item.price * item.quantity
          )}`
      )
      .join("\n")

    const finalMessage = `*PEDIDO COMPLETO*
Numero: ${createdOrder.id}

Itens:
${orderLines}

Tipo: ${orderType}
Subtotal: ${formatPrice(cartSubtotal)}
Frete: ${orderType === "Retirada" ? "R$ 0,00" : formatPrice(deliveryFee)}
Total: ${formatPrice(cartTotal)}

Nome: ${customerName}
Endereco: ${
      orderType === "Retirada" ? "Retirada no local" : customerAddress
    }
Pagamento: ${paymentMethod}

Observacao: ${notes.trim() || "Sem observações"}`

    setToastMessage(
      `Pedido ${createdOrder.id} registrado. O acompanhamento já aparece na home.`
    )

    resetCartCheckoutAfterOrder()
    window.open(buildWhatsAppLink("5545999857670", finalMessage), "_blank")
  }

  if (!store) {
    return (
      <main className="min-h-screen bg-[#050816] text-white">
        <div className="mx-auto flex min-h-screen w-full max-w-[470px] items-center justify-center px-4">
          <p className="text-sm font-semibold text-white/70">
            Carregando cardápio...
          </p>
        </div>
      </main>
    )
  }

  return (
    <main
      className="min-h-screen overflow-x-hidden"
      style={{
        background: `radial-gradient(circle at top, ${hexToRgba(
          safeThemeColors.primary,
          0.18
        )}, transparent 28%), radial-gradient(circle at bottom, ${hexToRgba(
          safeThemeColors.secondary,
          0.12
        )}, transparent 24%), linear-gradient(180deg, ${safeThemeColors.surface} 0%, ${safeThemeColors.background} 100%)`,
        color: safeThemeColors.textPrimary,
      }}
    >
      <style jsx global>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        @keyframes sheetUp {
          from {
            opacity: 0;
            transform: translateY(32px) scale(0.985);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @keyframes toastIn {
          from {
            opacity: 0;
            transform: translate(-50%, -10px);
          }
          to {
            opacity: 1;
            transform: translate(-50%, 0);
          }
        }
      `}</style>

      {toastMessage && (
        <Toast
          message={toastMessage}
          onClose={() => setToastMessage("")}
          primaryColor={safeThemeColors.primary}
        />
      )}

      <div className="mx-auto flex min-h-screen w-full max-w-[470px] flex-col border-x border-white/5 shadow-[0_0_0_1px_rgba(255,255,255,0.03)]">
        <section className="relative overflow-hidden px-4 pb-5 pt-4">
          <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:22px_22px] opacity-20" />

          <div className="relative z-10 overflow-hidden rounded-[30px] border border-white/10 bg-white/5 px-4 py-3 shadow-[0_18px_50px_rgba(0,0,0,0.20)] backdrop-blur-xl">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.05),transparent_58%)]" />

            <div className="relative flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <Link
                  href="/"
                  className="inline-flex shrink-0 items-center gap-2 rounded-full border border-white/10 bg-[#0b1220]/80 px-3 py-2 text-sm font-semibold text-white/90 transition-all hover:bg-[#111a2c]"
                >
                  <span className="text-base leading-none">←</span>
                  <span>Voltar</span>
                </Link>

                <div className="min-w-0">
                  <p className="truncate text-base font-black text-white">
                    {store.nomeRestaurante}
                  </p>
                  <p className="truncate text-xs text-white/55">
                    {store.tempoMedioEntrega} • Pedido mínimo{" "}
                    {formatPrice(store.pedidoMinimo)}
                  </p>
                </div>
              </div>

              <button
                onClick={handleOpenCart}
                className="shrink-0 rounded-full px-3.5 py-2 text-[11px] font-bold shadow-[0_8px_24px_rgba(0,0,0,0.18)] transition-all"
                style={{
                  border: `1px solid ${
                    cartItemsCount > 0
                      ? hexToRgba(safeThemeColors.primary, 0.35)
                      : "rgba(255,255,255,0.10)"
                  }`,
                  backgroundColor:
                    cartItemsCount > 0
                      ? hexToRgba(safeThemeColors.primary, 0.16)
                      : "rgba(255,255,255,0.05)",
                  color:
                    cartItemsCount > 0
                      ? safeThemeColors.textPrimary
                      : "rgba(255,255,255,0.70)",
                }}
              >
                Carrinho • {cartItemsCount}
              </button>
            </div>
          </div>

          <div className="relative z-10 mt-4 rounded-[28px] border border-white/10 bg-white/5 p-3 shadow-[0_10px_30px_rgba(0,0,0,0.14)] backdrop-blur-xl">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar burger, pizza, combo..."
              className="w-full rounded-[20px] border border-white/10 bg-[#0b1220] px-4 py-3 text-sm text-white placeholder:text-white/35 outline-none"
            />
          </div>
        </section>

        <section className="px-4 pb-4">
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-[22px] border border-white/10 bg-white/5 p-3 text-center shadow-[0_10px_28px_rgba(0,0,0,0.12)]">
              <div className="text-sm font-black text-white">
                {store.deliveryAtivo ? "Ativo" : "Off"}
              </div>
              <div className="mt-1 text-[11px] text-white/55">Delivery</div>
            </div>

            <div className="rounded-[22px] border border-white/10 bg-white/5 p-3 text-center shadow-[0_10px_28px_rgba(0,0,0,0.12)]">
              <div className="text-sm font-black text-white">
                {store.retiradaAtiva ? "Ativa" : "Off"}
              </div>
              <div className="mt-1 text-[11px] text-white/55">Retirada</div>
            </div>

            <div className="rounded-[22px] border border-white/10 bg-white/5 p-3 text-center shadow-[0_10px_28px_rgba(0,0,0,0.12)]">
              <div className="text-sm font-black text-white">
                {store.taxaGratisAcimaDe > 0
                  ? cartSubtotal >= store.taxaGratisAcimaDe && cartSubtotal > 0
                    ? "Grátis"
                    : formatPrice(store.taxaEntrega)
                  : formatPrice(store.taxaEntrega)}
              </div>
              <div className="mt-1 text-[11px] text-white/55">Entrega</div>
            </div>
          </div>
        </section>

        <section className="sticky top-0 z-20 border-y border-white/10 px-4 py-3 backdrop-blur-2xl">
          <div
            className="absolute inset-0"
            style={{
              backgroundColor: hexToRgba(safeThemeColors.surface, 0.92),
            }}
          />
          <div className="relative flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
            {categories.map((item) => {
              const isActive = activeCategory === item

              return (
                <button
                  key={item}
                  onClick={() => setActiveCategory(item)}
                  className="whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition-all"
                  style={{
                    background: isActive
                      ? `linear-gradient(90deg, ${safeThemeColors.primary}, ${safeThemeColors.secondary})`
                      : "rgba(255,255,255,0.05)",
                    color: isActive
                      ? "#ffffff"
                      : "rgba(255,255,255,0.68)",
                    border: isActive
                      ? "none"
                      : "1px solid rgba(255,255,255,0.10)",
                    boxShadow: isActive
                      ? `0 10px 26px ${hexToRgba(safeThemeColors.primary, 0.28)}`
                      : "none",
                  }}
                >
                  {item}
                </button>
              )
            })}
          </div>
        </section>

        <section className="px-4 pb-36 pt-5">
          <div className="mb-4 flex items-end justify-between gap-3">
            <div className="min-w-0">
              <p
                className="text-[11px] font-semibold uppercase tracking-[0.26em]"
                style={{ color: hexToRgba(safeThemeColors.accent, 0.85) }}
              >
                Cardápio
              </p>
              <h1 className="mt-2 text-2xl font-black leading-tight text-white">
                Escolha seu pedido
              </h1>
              <p className="mt-2 text-sm leading-6 text-white/58">
                {search.trim()
                  ? `Resultados para "${search}" em ${
                      activeCategory === "Todos"
                        ? "todas as categorias"
                        : activeCategory
                    }`
                  : activeCategory === "Todos"
                    ? "Todos os itens disponíveis"
                    : `Exibindo itens de ${activeCategory}`}
              </p>
            </div>

            <Link
              href="/"
              className="shrink-0 text-xs font-semibold"
              style={{ color: safeThemeColors.accent }}
            >
              Voltar
            </Link>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="rounded-[28px] border border-white/10 bg-white/5 p-6 text-center backdrop-blur-xl">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white/5 text-2xl">
                🍽️
              </div>
              <p className="mt-4 text-base font-bold text-white">
                Nenhum item encontrado
              </p>
              <p className="mt-2 text-sm leading-6 text-white/60">
                Tente buscar por outro nome ou mudar a categoria para ver mais
                opções.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredProducts.map((item) => {
                const quantity = getCartQuantity(item.id)
                const showBadge = shouldShowBadge(item)

                return (
                  <article
                    key={item.id}
                    className="group overflow-hidden rounded-[30px] border border-white/10 bg-white/5 shadow-[0_24px_60px_rgba(0,0,0,0.24)] backdrop-blur-xl transition-all duration-300"
                  >
                    <div className="relative">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-56 w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />

                      {showBadge && (
                        <div
                          className="absolute left-4 top-4 rounded-full border px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-xl"
                          style={{
                            borderColor: hexToRgba(safeThemeColors.badge, 0.45),
                            backgroundColor: hexToRgba(
                              safeThemeColors.badge,
                              0.22
                            ),
                          }}
                        >
                          {item.badge}
                        </div>
                      )}

                      <div className="absolute bottom-4 right-4 z-10">
                        <div className="rounded-full border border-white/10 bg-white/95 px-4 py-2 shadow-[0_16px_38px_rgba(0,0,0,0.30)] backdrop-blur-xl">
                          <span className="text-[15px] font-extrabold tracking-[-0.02em] text-[#111827]">
                            {formatPrice(item.price)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="p-4">
                      <div>
                        <div className="mb-2 inline-flex rounded-full border border-white/10 bg-[#0b1220] px-3 py-1 text-[10px] font-semibold uppercase tracking-wide text-white/55">
                          {item.category}
                        </div>

                        <h3 className="text-lg font-bold text-white">
                          {item.name}
                        </h3>
                        <p className="mt-1 text-sm leading-6 text-white/62">
                          {item.description}
                        </p>
                      </div>

                      <div className="mt-4 grid grid-cols-2 gap-3">
                        {quantity === 0 ? (
                          <button
                            onClick={() => addToCart(item)}
                            className="rounded-[18px] px-4 py-3 text-sm font-semibold transition-all hover:scale-[1.01]"
                            style={{
                              border: `1px solid ${hexToRgba(
                                safeThemeColors.primary,
                                0.28
                              )}`,
                              backgroundColor: hexToRgba(
                                safeThemeColors.primary,
                                0.1
                              ),
                              color: "#ffffff",
                            }}
                          >
                            + Adicionar
                          </button>
                        ) : (
                          <div
                            className="flex items-center justify-between rounded-[18px] px-3 py-2"
                            style={{
                              border: `1px solid ${hexToRgba(
                                safeThemeColors.primary,
                                0.32
                              )}`,
                              backgroundColor: hexToRgba(
                                safeThemeColors.primary,
                                0.18
                              ),
                              color: "#ffffff",
                            }}
                          >
                            <button
                              onClick={() => decreaseQuantity(item.id)}
                              className="flex h-9 w-9 items-center justify-center rounded-full border text-lg font-bold text-white transition-all hover:scale-105"
                              style={{
                                borderColor: hexToRgba(
                                  safeThemeColors.primary,
                                  0.22
                                ),
                                backgroundColor: "rgba(8,16,31,0.70)",
                              }}
                            >
                              -
                            </button>

                            <div className="flex min-w-[70px] flex-col items-center justify-center">
                              <span className="text-base font-black leading-none text-white">
                                {quantity}
                              </span>
                              <span className="mt-1 text-[10px] font-semibold uppercase tracking-wide text-white/75">
                                no carrinho
                              </span>
                            </div>

                            <button
                              onClick={() => increaseQuantity(item.id)}
                              className="flex h-9 w-9 items-center justify-center rounded-full border text-lg font-bold text-white transition-all hover:scale-105"
                              style={{
                                borderColor: hexToRgba(
                                  safeThemeColors.primary,
                                  0.22
                                ),
                                backgroundColor: "rgba(8,16,31,0.70)",
                              }}
                            >
                              +
                            </button>
                          </div>
                        )}

                        <button
                          onClick={() => openQuickBuy(item)}
                          className="rounded-[18px] px-4 py-3 text-sm font-bold text-white shadow-[0_15px_35px_rgba(0,0,0,0.28)] transition-all hover:scale-[1.01]"
                          style={{
                            backgroundColor: safeThemeColors.whatsapp,
                          }}
                        >
                          Pedir agora
                        </button>
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </section>

        <PremiumModal
          open={Boolean(quickBuyProduct)}
          onClose={closeQuickBuy}
          title="Finalizar este item"
          subtitle="Pedido rápido"
          accentColor={hexToRgba(safeThemeColors.whatsapp, 0.9)}
        >
          {quickBuyProduct && (
            <div className="space-y-4">
              <div className="overflow-hidden rounded-[26px] border border-white/10 bg-white/5 shadow-[0_20px_50px_rgba(0,0,0,0.22)]">
                <div className="relative">
                  <img
                    src={quickBuyProduct.image}
                    alt={quickBuyProduct.name}
                    className="h-40 w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/65 to-transparent" />
                  <div className="absolute bottom-3 right-3 rounded-full border border-white/10 bg-white/95 px-4 py-2 shadow-[0_16px_38px_rgba(0,0,0,0.30)]">
                    <span className="text-sm font-extrabold text-[#111827]">
                      {formatPrice(quickBuyProduct.price)}
                    </span>
                  </div>
                </div>

                <div className="p-4">
                  <div className="mb-2 inline-flex rounded-full border border-white/10 bg-[#0b1220] px-3 py-1 text-[10px] font-semibold uppercase tracking-wide text-white/55">
                    {quickBuyProduct.category}
                  </div>

                  <h3 className="text-lg font-bold text-white">
                    {quickBuyProduct.name}
                  </h3>
                  <p className="mt-1 text-sm leading-6 text-white/62">
                    {quickBuyProduct.description}
                  </p>

                  <div
                    className="mt-4 flex items-center justify-between rounded-[22px] px-3 py-3"
                    style={{
                      border: `1px solid ${hexToRgba(
                        safeThemeColors.whatsapp,
                        0.24
                      )}`,
                      backgroundColor: hexToRgba(
                        safeThemeColors.whatsapp,
                        0.1
                      ),
                    }}
                  >
                    <div>
                      <p
                        className="text-[11px] font-semibold uppercase tracking-[0.18em]"
                        style={{
                          color: hexToRgba(safeThemeColors.whatsapp, 0.88),
                        }}
                      >
                        Quantidade
                      </p>
                      <p className="mt-1 text-xs text-white/55">
                        Ajuste rápido antes de enviar
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={decreaseQuickBuyQuantity}
                        className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-[#08101f] text-lg font-bold text-white transition-all hover:scale-105"
                      >
                        -
                      </button>

                      <div className="min-w-[42px] text-center text-base font-black text-white">
                        {quickBuyQuantity}
                      </div>

                      <button
                        onClick={increaseQuickBuyQuantity}
                        className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-[#08101f] text-lg font-bold text-white transition-all hover:scale-105"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-[26px] border border-white/10 bg-white/5 p-4 shadow-[0_18px_45px_rgba(0,0,0,0.18)]">
                <div className="mb-4">
                  <FieldLabel>Tipo do pedido</FieldLabel>

                  <div className="mt-3 grid grid-cols-2 gap-3">
                    <button
                      onClick={() => setQuickBuyOrderType("Entrega")}
                      disabled={!store.deliveryAtivo}
                      className="rounded-[18px] px-4 py-3 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-45"
                      style={{
                        touchAction: "manipulation",
                        background:
                          quickBuyOrderType === "Entrega"
                            ? safeThemeColors.whatsapp
                            : "rgba(255,255,255,0.05)",
                        color: "#fff",
                      }}
                    >
                      🚚 Entrega
                    </button>

                    <button
                      onClick={() => setQuickBuyOrderType("Retirada")}
                      disabled={!store.retiradaAtiva}
                      className="rounded-[18px] px-4 py-3 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-45"
                      style={{
                        touchAction: "manipulation",
                        background:
                          quickBuyOrderType === "Retirada"
                            ? safeThemeColors.whatsapp
                            : "rgba(255,255,255,0.05)",
                        color: "#fff",
                      }}
                    >
                      🏪 Retirada
                    </button>
                  </div>
                </div>

                <div className="mb-4">
                  <FieldLabel>Resumo rápido</FieldLabel>

                  <div className="mt-3 space-y-2 rounded-[20px] border border-white/10 bg-[#08101f] px-4 py-4">
                    <div className="flex items-center justify-between text-sm text-white/70">
                      <span>Subtotal</span>
                      <span>{formatPrice(quickBuySubtotal)}</span>
                    </div>

                    <div className="flex items-center justify-between text-sm text-white/70">
                      <span>Frete</span>
                      <span>
                        {quickBuyOrderType === "Retirada"
                          ? "R$ 0,00"
                          : formatPrice(quickBuyDeliveryFee)}
                      </span>
                    </div>

                    <div className="h-px bg-white/10" />

                    <div className="flex items-center justify-between text-base font-black text-white">
                      <span>Total</span>
                      <span>{formatPrice(quickBuyTotal)}</span>
                    </div>
                  </div>
                </div>

                <FieldLabel>
                  Dados para{" "}
                  {quickBuyOrderType === "Entrega" ? "entrega" : "retirada"}
                </FieldLabel>

                <div className="space-y-3">
                  <div>
                    <input
                      value={quickBuyName}
                      onChange={(e) => {
                        setQuickBuyName(e.target.value)
                        if (quickBuyNameError) setQuickBuyNameError("")
                        if (quickBuyFormMessage) setQuickBuyFormMessage("")
                      }}
                      placeholder="Seu nome"
                      className={`w-full rounded-[18px] px-4 py-3 text-sm text-white placeholder:text-white/35 outline-none ${
                        quickBuyNameError
                          ? "border border-red-400/40 bg-red-500/10"
                          : "border border-white/10 bg-[#08101f]"
                      }`}
                    />
                    {quickBuyNameError && (
                      <p className="mt-2 text-xs text-red-300">
                        {quickBuyNameError}
                      </p>
                    )}
                  </div>

                  {quickBuyOrderType === "Entrega" && (
                    <div>
                      <input
                        value={quickBuyAddress}
                        onChange={(e) => {
                          setQuickBuyAddress(e.target.value)
                          if (quickBuyAddressError) setQuickBuyAddressError("")
                          if (quickBuyFormMessage) setQuickBuyFormMessage("")
                        }}
                        placeholder="Seu endereço"
                        className={`w-full rounded-[18px] px-4 py-3 text-sm text-white placeholder:text-white/35 outline-none ${
                          quickBuyAddressError
                            ? "border border-red-400/40 bg-red-500/10"
                            : "border border-white/10 bg-[#08101f]"
                        }`}
                      />
                      {quickBuyAddressError && (
                        <p className="mt-2 text-xs text-red-300">
                          {quickBuyAddressError}
                        </p>
                      )}
                    </div>
                  )}

                  <select
                    value={quickBuyPayment}
                    onChange={(e) =>
                      setQuickBuyPayment(e.target.value as PaymentMethod)
                    }
                    className="w-full rounded-[18px] border border-white/10 bg-[#08101f] px-4 py-3 text-sm text-white outline-none"
                  >
                    <option>Pix</option>
                    <option>Dinheiro</option>
                    <option>Cartão na entrega</option>
                  </select>

                  <textarea
                    value={quickBuyNotes}
                    onChange={(e) => setQuickBuyNotes(e.target.value)}
                    placeholder="Observação do pedido"
                    rows={4}
                    className="w-full resize-none rounded-[18px] border border-white/10 bg-[#08101f] px-4 py-3 text-sm text-white placeholder:text-white/35 outline-none"
                  />
                </div>

                {quickBuyFormMessage && (
                  <div className="mt-4 rounded-[18px] border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-200">
                    {quickBuyFormMessage}
                  </div>
                )}

                <button
                  onClick={handleFinishQuickBuy}
                  className="mt-4 w-full rounded-[20px] px-5 py-4 text-sm font-black text-white shadow-[0_18px_45px_rgba(0,0,0,0.35)] transition-all hover:scale-[1.01]"
                  style={{
                    backgroundColor: safeThemeColors.whatsapp,
                  }}
                >
                  Confirmar pedido
                </button>

                <p className="mt-2 text-center text-[11px] text-white/45">
                  envio automático via WhatsApp
                </p>
              </div>
            </div>
          )}
        </PremiumModal>

        <PremiumModal
          open={isCartOpen}
          onClose={() => setIsCartOpen(false)}
          title="Finalizar pedido"
          subtitle="Checkout"
          accentColor={hexToRgba(safeThemeColors.accent, 0.85)}
        >
          <div className="space-y-4">
            <div>
              <FieldLabel>Seus itens</FieldLabel>

              <div className="space-y-3">
                {cart.length === 0 ? (
                  <div className="rounded-[24px] border border-white/10 bg-white/5 p-5 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white/5 text-xl">
                      🛒
                    </div>
                    <p className="mt-3 text-sm font-semibold text-white">
                      Seu carrinho está vazio
                    </p>
                    <p className="mt-1 text-xs leading-5 text-white/55">
                      Adicione itens do cardápio para continuar.
                    </p>
                  </div>
                ) : (
                  cart.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-[24px] border border-white/10 bg-white/5 p-4 shadow-[0_14px_35px_rgba(0,0,0,0.14)]"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h3 className="truncate text-sm font-bold text-white">
                            {item.name}
                          </h3>
                          <p className="mt-1 text-xs text-white/55">
                            {formatPrice(item.price)} cada
                          </p>
                        </div>

                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="shrink-0 text-xs font-semibold text-red-300"
                        >
                          Remover
                        </button>
                      </div>

                      <div className="mt-3 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => decreaseQuantity(item.id)}
                            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-[#08101f] text-white transition-all hover:scale-105"
                          >
                            -
                          </button>

                          <div className="min-w-[36px] text-center text-sm font-bold text-white">
                            {item.quantity}
                          </div>

                          <button
                            onClick={() => increaseQuantity(item.id)}
                            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-[#08101f] text-white transition-all hover:scale-105"
                          >
                            +
                          </button>
                        </div>

                        <div className="shrink-0 text-sm font-black text-white">
                          {formatPrice(item.price * item.quantity)}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="rounded-[26px] border border-white/10 bg-white/5 p-4 shadow-[0_18px_45px_rgba(0,0,0,0.18)]">
              <div className="mb-4">
                <FieldLabel>Tipo do pedido</FieldLabel>

                <div className="mt-3 grid grid-cols-2 gap-3">
                  <button
                    onClick={() => setOrderType("Entrega")}
                    disabled={!store.deliveryAtivo}
                    className="rounded-[18px] px-4 py-3 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-45"
                    style={{
                      touchAction: "manipulation",
                      background:
                        orderType === "Entrega"
                          ? `linear-gradient(90deg, ${safeThemeColors.primary}, ${safeThemeColors.secondary})`
                          : "rgba(255,255,255,0.05)",
                      color: "#fff",
                    }}
                  >
                    🚚 Entrega
                  </button>

                  <button
                    onClick={() => setOrderType("Retirada")}
                    disabled={!store.retiradaAtiva}
                    className="rounded-[18px] px-4 py-3 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-45"
                    style={{
                      touchAction: "manipulation",
                      background:
                        orderType === "Retirada"
                          ? `linear-gradient(90deg, ${safeThemeColors.primary}, ${safeThemeColors.secondary})`
                          : "rgba(255,255,255,0.05)",
                      color: "#fff",
                    }}
                  >
                    🏪 Retirada
                  </button>
                </div>
              </div>

              <div className="mb-4">
                <FieldLabel>Resumo do pedido</FieldLabel>

                <div className="mt-3 space-y-2 rounded-[20px] border border-white/10 bg-[#08101f] px-4 py-4">
                  <div className="flex items-center justify-between text-sm text-white/70">
                    <span>Subtotal</span>
                    <span>{formatPrice(cartSubtotal)}</span>
                  </div>

                  <div className="flex items-center justify-between text-sm text-white/70">
                    <span>Frete</span>
                    <span>
                      {orderType === "Retirada"
                        ? "R$ 0,00"
                        : formatPrice(deliveryFee)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-sm text-white/70">
                    <span>Pedido mínimo</span>
                    <span>{formatPrice(store.pedidoMinimo)}</span>
                  </div>

                  {store.taxaGratisAcimaDe > 0 && (
                    <div className="flex items-center justify-between text-sm text-white/70">
                      <span>Frete grátis acima de</span>
                      <span>{formatPrice(store.taxaGratisAcimaDe)}</span>
                    </div>
                  )}

                  <div className="h-px bg-white/10" />

                  <div className="flex items-center justify-between text-lg font-black text-white">
                    <span>Total</span>
                    <span>{formatPrice(cartTotal)}</span>
                  </div>
                </div>
              </div>

              <FieldLabel>
                Dados para {orderType === "Entrega" ? "entrega" : "retirada"}
              </FieldLabel>

              <div className="space-y-3">
                <div>
                  <input
                    value={customerName}
                    onChange={(e) => {
                      setCustomerName(e.target.value)
                      if (nameError) setNameError("")
                      if (formMessage) setFormMessage("")
                    }}
                    placeholder="Seu nome"
                    className={`w-full rounded-[18px] px-4 py-3 text-sm text-white placeholder:text-white/35 outline-none ${
                      nameError
                        ? "border border-red-400/40 bg-red-500/10"
                        : "border border-white/10 bg-[#08101f]"
                    }`}
                  />
                  {nameError && (
                    <p className="mt-2 text-xs text-red-300">{nameError}</p>
                  )}
                </div>

                {orderType === "Entrega" && (
                  <div>
                    <input
                      value={customerAddress}
                      onChange={(e) => {
                        setCustomerAddress(e.target.value)
                        if (addressError) setAddressError("")
                        if (formMessage) setFormMessage("")
                      }}
                      placeholder="Seu endereço"
                      className={`w-full rounded-[18px] px-4 py-3 text-sm text-white placeholder:text-white/35 outline-none ${
                        addressError
                          ? "border border-red-400/40 bg-red-500/10"
                          : "border border-white/10 bg-[#08101f]"
                      }`}
                    />
                    {addressError && (
                      <p className="mt-2 text-xs text-red-300">
                        {addressError}
                      </p>
                    )}
                  </div>
                )}

                <select
                  value={paymentMethod}
                  onChange={(e) =>
                    setPaymentMethod(e.target.value as PaymentMethod)
                  }
                  className="w-full rounded-[18px] border border-white/10 bg-[#08101f] px-4 py-3 text-sm text-white outline-none"
                >
                  <option>Pix</option>
                  <option>Dinheiro</option>
                  <option>Cartão na entrega</option>
                </select>

                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Observação do pedido"
                  rows={4}
                  className="w-full resize-none rounded-[18px] border border-white/10 bg-[#08101f] px-4 py-3 text-sm text-white placeholder:text-white/35 outline-none"
                />
              </div>

              {formMessage && (
                <div className="mt-4 rounded-[18px] border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-200">
                  {formMessage}
                </div>
              )}

              <button
                onClick={handleFinishOrder}
                disabled={cart.length === 0}
                className="mt-4 w-full rounded-[20px] px-5 py-4 text-sm font-black text-white shadow-[0_18px_45px_rgba(0,0,0,0.35)] transition-all hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-50"
                style={{
                  backgroundColor: safeThemeColors.whatsapp,
                }}
              >
                Confirmar pedido
              </button>

              <p className="mt-2 text-center text-[11px] text-white/45">
                envio automático via WhatsApp
              </p>
            </div>
          </div>
        </PremiumModal>

        <div
          className="fixed bottom-0 left-1/2 z-30 w-full max-w-[470px] -translate-x-1/2 px-4 pb-4 pt-3"
          style={{
            background:
              "linear-gradient(to top, rgba(5,8,22,0.98) 55%, rgba(5,8,22,0))",
          }}
        >
          <button
            onClick={handleOpenCart}
            className="w-full rounded-[28px] border border-white/10 p-3 shadow-[0_24px_60px_rgba(0,0,0,0.40)] backdrop-blur-2xl transition-all hover:translate-y-[-1px]"
            style={{
              backgroundColor: hexToRgba(safeThemeColors.card, 0.95),
            }}
          >
            {cartItemsCount === 0 ? (
              <div className="rounded-[22px] border border-white/10 bg-[#141d31] px-5 py-4 text-center">
                <div className="text-sm font-black text-white">
                  Seu carrinho está vazio
                </div>
                <div className="mt-1 text-xs text-white/55">
                  Adicione itens para finalizar
                </div>
              </div>
            ) : (
              <div
                className="rounded-[22px] px-5 py-4 text-center text-sm font-black text-white shadow-[0_18px_45px_rgba(0,0,0,0.28)]"
                style={{
                  background: `linear-gradient(90deg, ${safeThemeColors.primary}, ${safeThemeColors.secondary})`,
                }}
              >
                Finalizar pedido • {cartItemsCount}{" "}
                {cartItemsCount === 1 ? "item" : "itens"} •{" "}
                {formatPrice(cartTotal)}
              </div>
            )}
          </button>
        </div>
      </div>
    </main>
  )
}