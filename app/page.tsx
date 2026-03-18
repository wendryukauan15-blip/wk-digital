"use client"

import Link from "next/link"
import { useEffect, useMemo, useState } from "react"
import type { DemoProduct } from "@/lib/demo-products"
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
  clearDemoLastOrderId,
  DEMO_ADMIN_ORDERS_UPDATED_EVENT,
  DEMO_LAST_ORDER_UPDATED_EVENT,
  formatCurrency,
  formatDateTime,
  getDemoLastOrder,
  type DemoAdminOrder,
  type DemoOrderStatus,
} from "@/lib/demo-admin-storage"

type OpeningHours = {
  start: number
  end: number
}

const benefits = [
  {
    title: "Pedido simples e rápido",
    description:
      "Cliente abre, vê o que precisa e chama no WhatsApp sem complicação.",
  },
  {
    title: "Visual que passa confiança",
    description:
      "Uma apresentação bonita faz o restaurante parecer mais forte e mais profissional.",
  },
  {
    title: "Funciona para delivery e retirada",
    description:
      "Ideal para restaurantes, hamburguerias, pizzarias e lanchonetes.",
  },
]

const specialties = [
  {
    title: "Ingredientes selecionados",
    description:
      "Apresentação forte, imagem bonita e sensação de qualidade logo no primeiro olhar.",
    icon: "🍕",
  },
  {
    title: "Entrega com agilidade",
    description:
      "O cliente entende rápido como pedir, reduz dúvida e aumenta conversão no WhatsApp.",
    icon: "⚡",
  },
  {
    title: "Experiência mais profissional",
    description:
      "Um site bonito valoriza a marca e ajuda a fechar mais pedidos todos os dias.",
    icon: "🔥",
  },
]

const testimonials = [
  {
    name: "Mariana A.",
    text: "Visual bonito, pedido rápido e atendimento fácil. Dá vontade de pedir na hora.",
  },
  {
    name: "Carlos R.",
    text: "Muito mais profissional do que aqueles cardápios simples. Passa confiança.",
  },
  {
    name: "Fernanda S.",
    text: "Abri pelo celular e já entendi tudo. Ficou leve, bonito e direto.",
  },
]

function formatHour(hour: number) {
  if (hour === 24) return "00h"
  return `${String(Math.floor(hour)).padStart(2, "0")}h`
}

function parseTimeToHourDecimal(time: string) {
  const [hours, minutes] = time.split(":").map(Number)
  return (hours || 0) + (minutes || 0) / 60
}

function withOpacity(hex: string, alpha: string) {
  const sanitized = hex.replace("#", "")
  if (sanitized.length !== 6) return hex
  return `#${sanitized}${alpha}`
}

function buildOpeningHoursMap(
  store: DemoStoreSettings
): Record<number, OpeningHours> {
  const defaultMap: Record<number, OpeningHours> = {
    0: { start: 18, end: 24 },
    1: { start: 18, end: 24 },
    2: { start: 18, end: 24 },
    3: { start: 18, end: 24 },
    4: { start: 18, end: 24 },
    5: { start: 18, end: 1 },
    6: { start: 18, end: 1 },
  }

  const dayIndexMap: Record<string, number> = {
    Domingo: 0,
    Segunda: 1,
    Terça: 2,
    Quarta: 3,
    Quinta: 4,
    Sexta: 5,
    Sábado: 6,
  }

  for (const hour of store.horarios) {
    const index = dayIndexMap[hour.day]
    if (index === undefined || !hour.enabled) continue

    defaultMap[index] = {
      start: parseTimeToHourDecimal(hour.open),
      end: parseTimeToHourDecimal(hour.close),
    }
  }

  return defaultMap
}

function getRestaurantStatus(
  now: Date,
  openingHoursByDay: Record<number, OpeningHours>,
  mode: DemoStoreSettings["modoLoja"]
) {
  if (mode === "aberto") {
    return {
      isOpen: true,
      label: "Aberto agora",
      helperText: "Atendimento liberado manualmente",
    }
  }

  if (mode === "fechado") {
    return {
      isOpen: false,
      label: "Fechado",
      helperText: "Loja fechada manualmente",
    }
  }

  const currentDay = now.getDay()
  const currentHour = now.getHours() + now.getMinutes() / 60

  const todaySchedule = openingHoursByDay[currentDay]
  const previousDaySchedule = openingHoursByDay[(currentDay + 6) % 7]

  const isOpenToday =
    todaySchedule.end > todaySchedule.start
      ? currentHour >= todaySchedule.start && currentHour < todaySchedule.end
      : currentHour >= todaySchedule.start || currentHour < todaySchedule.end

  const isOpenFromPreviousDayOvernight =
    previousDaySchedule.end <= previousDaySchedule.start &&
    currentHour < previousDaySchedule.end

  const isOpen = isOpenToday || isOpenFromPreviousDayOvernight

  if (isOpen) {
    if (isOpenFromPreviousDayOvernight) {
      return {
        isOpen: true,
        label: "Aberto agora",
        helperText: `Fecha às ${formatHour(previousDaySchedule.end)}`,
      }
    }

    return {
      isOpen: true,
      label: "Aberto agora",
      helperText: `Fecha às ${formatHour(todaySchedule.end)}`,
    }
  }

  return {
    isOpen: false,
    label: "Fechado",
    helperText: `Abre às ${formatHour(todaySchedule.start)}`,
  }
}

function buildWhatsAppLink(phone: string, message: string) {
  const normalizedPhone = phone.replace(/\D/g, "")
  return `https://wa.me/${normalizedPhone}?text=${encodeURIComponent(message)}`
}

function BrandLogo({ logo }: { logo: string }) {
  const [logoError, setLogoError] = useState(false)

  if (logoError || !logo) {
    return (
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 to-red-600 text-lg font-black text-white shadow-[0_10px_30px_rgba(249,115,22,0.35)]">
        WK
      </div>
    )
  }

  return (
    <div className="flex h-14 w-14 items-center justify-center rounded-3xl border border-white/10 bg-[#0b0b12] p-0 shadow-[0_12px_30px_rgba(0,0,0,0.35)]">
      <img
        src={logo}
        alt="Logo do restaurante"
        className="h-full w-full object-contain"
        onError={() => setLogoError(true)}
      />
    </div>
  )
}

function getOrderStatusMeta(status: DemoOrderStatus) {
  const map: Record<
    DemoOrderStatus,
    {
      label: string
      badgeClass: string
      description: string
      progress: number
      progressClass: string
    }
  > = {
    Novo: {
      label: "Novo pedido",
      badgeClass: "border-orange-400/30 bg-orange-500/15 text-orange-200",
      description: "Seu pedido entrou no sistema e está aguardando confirmação.",
      progress: 25,
      progressClass:
        "bg-gradient-to-r from-orange-400 via-orange-500 to-red-500",
    },
    "Em preparo": {
      label: "Em preparo",
      badgeClass: "border-amber-400/30 bg-amber-500/15 text-amber-200",
      description: "O restaurante já aceitou e começou a preparar seu pedido.",
      progress: 50,
      progressClass:
        "bg-gradient-to-r from-orange-400 via-orange-500 to-red-500",
    },
    "Saiu para entrega": {
      label: "Saiu para entrega",
      badgeClass: "border-sky-400/30 bg-sky-500/15 text-sky-200",
      description: "Seu pedido já saiu e está na etapa final do atendimento.",
      progress: 75,
      progressClass:
        "bg-gradient-to-r from-orange-400 via-orange-500 to-red-500",
    },
    Concluído: {
      label: "Pedido concluído",
      badgeClass: "border-emerald-400/30 bg-emerald-500/15 text-emerald-200",
      description: "Pedido finalizado com sucesso.",
      progress: 100,
      progressClass:
        "bg-gradient-to-r from-emerald-400 via-emerald-500 to-green-500",
    },
    Cancelado: {
      label: "Pedido cancelado",
      badgeClass: "border-red-400/30 bg-red-500/15 text-red-200",
      description: "Esse pedido foi cancelado.",
      progress: 100,
      progressClass: "bg-gradient-to-r from-red-400 via-red-500 to-red-600",
    },
  }

  return map[status]
}

function getTimelineSteps(status: DemoOrderStatus) {
  const base = [
    { key: "Novo", label: "Pedido recebido" },
    { key: "Em preparo", label: "Em preparo" },
    { key: "Saiu para entrega", label: "Saiu para entrega" },
    { key: "Concluído", label: "Concluído" },
  ] as const

  if (status === "Cancelado") {
    return [
      { label: "Pedido recebido", state: "done" as const },
      { label: "Cancelado", state: "cancel" as const },
    ]
  }

  const currentIndex = base.findIndex((item) => item.key === status)

  return base.map((item, index) => {
    if (index < currentIndex) {
      return { label: item.label, state: "done" as const }
    }

    if (index === currentIndex) {
      return {
        label: item.label,
        state: status === "Concluído" ? ("done" as const) : ("current" as const),
      }
    }

    return { label: item.label, state: "pending" as const }
  })
}

function OrdersQuickButton({
  trackedOrder,
  onOpen,
}: {
  trackedOrder: DemoAdminOrder | null
  onOpen: () => void
}) {
  if (!trackedOrder) return null

  const statusMeta = getOrderStatusMeta(trackedOrder.status)

  return (
    <button
      onClick={onOpen}
      className="group relative w-full overflow-hidden rounded-[22px] border border-white/10 bg-white/5 p-4 text-left shadow-[0_14px_35px_rgba(0,0,0,0.18)] backdrop-blur-xl transition hover:bg-white/10"
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(249,115,22,0.16),transparent_40%)] opacity-100" />

      <div className="relative z-10 flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-white/45">
            Pedidos
          </p>

          <p className="mt-2 text-sm font-black text-white">
            Acompanhar pedido
          </p>

          <p className="mt-1 text-xs leading-5 text-white/58">
            {trackedOrder.id} • {statusMeta.label}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <span className="relative flex h-3 w-3">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-orange-400 opacity-75" />
            <span className="relative inline-flex h-3 w-3 rounded-full bg-orange-500" />
          </span>

          <span className="rounded-full border border-orange-400/30 bg-orange-500/15 px-2.5 py-1 text-[10px] font-bold text-orange-100">
            Ativo
          </span>
        </div>
      </div>
    </button>
  )
}

function OrderTrackerModal({
  open,
  order,
  onClose,
  onClear,
}: {
  open: boolean
  order: DemoAdminOrder | null
  onClose: () => void
  onClear: () => void
}) {
  if (!open) return null

  const statusMeta = order ? getOrderStatusMeta(order.status) : null
  const timeline = order ? getTimelineSteps(order.status) : []
  const canDismiss =
    order?.status === "Concluído" || order?.status === "Cancelado"

  return (
    <div className="fixed inset-0 z-[80]">
      <button
        aria-label="Fechar modal de pedidos"
        onClick={onClose}
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
      />

      <div className="absolute inset-x-0 bottom-0 mx-auto w-full max-w-[430px] px-3 pb-3 lg:max-w-[460px]">
        <div className="max-h-[86vh] overflow-hidden rounded-[34px] border border-orange-400/20 bg-[linear-gradient(145deg,rgba(249,115,22,0.18),rgba(239,68,68,0.08))] shadow-[0_30px_80px_rgba(0,0,0,0.45)]">
          <div className="flex items-center justify-center px-5 pt-3">
            <div className="h-1.5 w-14 rounded-full bg-white/20" />
          </div>

          <div className="flex max-h-[calc(86vh-18px)] flex-col overflow-hidden">
            <div className="flex items-start justify-between gap-3 px-5 pb-4 pt-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-orange-200/85">
                  Pedidos
                </p>

                <h3 className="mt-2 text-2xl font-black leading-tight text-white">
                  {!order
                    ? "Nenhum pedido ativo"
                    : order.status === "Concluído"
                      ? "Seu pedido foi concluído"
                      : order.status === "Cancelado"
                        ? "Seu pedido foi encerrado"
                        : "Seu último pedido está aqui"}
                </h3>

                <p className="mt-2 text-sm leading-6 text-white/72">
                  {!order
                    ? "Assim que um pedido for enviado pelo cardápio, ele aparecerá aqui para acompanhamento."
                    : order.status === "Concluído"
                      ? "Tudo certo. Seu pedido já foi finalizado e você pode encerrar esse acompanhamento quando quiser."
                      : order.status === "Cancelado"
                        ? "Esse pedido foi encerrado. Você pode fechar esse acompanhamento agora."
                        : "Sempre que o restaurante atualizar no painel, esse status muda automaticamente aqui."}
                </p>
              </div>

              <button
                onClick={onClose}
                className="shrink-0 rounded-full border border-white/10 bg-white/10 px-4 py-2 text-[11px] font-semibold text-white/85 backdrop-blur-xl"
              >
                Fechar
              </button>
            </div>

            <div className="overflow-y-auto px-4 pb-4">
              {order ? (
                <div className="rounded-[26px] border border-white/10 bg-[#0b1220]/88 p-4 backdrop-blur-xl">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/40">
                        Pedido
                      </p>
                      <h4 className="mt-1 text-2xl font-black text-white">
                        {order.id}
                      </h4>
                      <p className="mt-1 text-xs text-white/45">
                        Criado em {formatDateTime(order.createdAt)}
                      </p>
                    </div>

                    <div
                      className={`rounded-full border px-4 py-2 text-xs font-bold ${statusMeta?.badgeClass}`}
                    >
                      {statusMeta?.label}
                    </div>
                  </div>

                  <p className="mt-4 text-sm leading-6 text-white/70">
                    {statusMeta?.description}
                  </p>

                  <div className="mt-4">
                    <div className="mb-2 flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.18em] text-white/40">
                      <span>Andamento</span>
                      <span>{statusMeta?.progress ?? 0}%</span>
                    </div>

                    <div className="h-3 overflow-hidden rounded-full bg-white/10">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${statusMeta?.progressClass}`}
                        style={{ width: `${statusMeta?.progress ?? 0}%` }}
                      />
                    </div>
                  </div>

                  <div className="mt-5 grid gap-3">
                    {timeline.map((step, index) => {
                      const stateClass =
                        step.state === "done"
                          ? "border-emerald-400/30 bg-emerald-500 text-white"
                          : step.state === "current"
                            ? "border-orange-400/30 bg-orange-500 text-white"
                            : step.state === "cancel"
                              ? "border-red-400/30 bg-red-500 text-white"
                              : "border-white/10 bg-white/5 text-white/45"

                      const lineClass =
                        step.state === "done"
                          ? "bg-gradient-to-b from-emerald-400 to-emerald-500"
                          : step.state === "current"
                            ? "bg-gradient-to-b from-orange-400 to-red-500"
                            : step.state === "cancel"
                              ? "bg-red-500"
                              : "bg-white/10"

                      return (
                        <div key={`${step.label}-${index}`} className="flex gap-3">
                          <div className="flex flex-col items-center">
                            <div
                              className={`flex h-8 w-8 items-center justify-center rounded-full border text-xs font-black ${stateClass}`}
                            >
                              {step.state === "done"
                                ? "✓"
                                : step.state === "cancel"
                                  ? "×"
                                  : index + 1}
                            </div>

                            {index !== timeline.length - 1 && (
                              <div
                                className={`mt-2 h-8 w-[2px] rounded-full ${lineClass}`}
                              />
                            )}
                          </div>

                          <div className="pt-1">
                            <p
                              className={`text-sm font-bold ${
                                step.state === "pending"
                                  ? "text-white/45"
                                  : "text-white"
                              }`}
                            >
                              {step.label}
                            </p>

                            <p className="mt-1 text-xs text-white/45">
                              {step.state === "done" && "Etapa concluída"}
                              {step.state === "current" && "Etapa atual"}
                              {step.state === "pending" &&
                                "Aguardando próxima etapa"}
                              {step.state === "cancel" && "Fluxo encerrado"}
                            </p>
                          </div>
                        </div>
                      )
                    })}
                  </div>

                  <div className="mt-5 rounded-[22px] border border-white/10 bg-white/5 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-white/40">
                          Cliente
                        </p>
                        <p className="mt-2 text-sm font-bold text-white">
                          {order.customerName}
                        </p>
                        <p className="mt-1 text-sm text-white/60">
                          {order.customerAddress}
                        </p>
                        <p className="mt-1 text-xs text-white/40">
                          Pagamento: {order.paymentMethod}
                        </p>
                      </div>

                      <div className="text-right">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-white/40">
                          Total
                        </p>
                        <p className="mt-2 text-xl font-black text-white">
                          {formatCurrency(order.subtotal)}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 space-y-2">
                      {order.items.map((item) => (
                        <div
                          key={`${order.id}-${item.productId}`}
                          className="flex items-center justify-between rounded-[18px] border border-white/10 bg-[#08101f] px-4 py-3"
                        >
                          <div>
                            <p className="text-sm font-bold text-white">
                              {item.quantity}x {item.name}
                            </p>
                            <p className="mt-1 text-xs text-white/40">
                              {formatCurrency(item.price)} por unidade
                            </p>
                          </div>

                          <p className="text-sm font-black text-white">
                            {formatCurrency(item.price * item.quantity)}
                          </p>
                        </div>
                      ))}
                    </div>

                    <div className="mt-4 rounded-[18px] border border-white/10 bg-[#08101f] px-4 py-3">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-white/40">
                        Observações
                      </p>
                      <p className="mt-2 text-sm text-white/68">
                        {order.notes || "Sem observações"}
                      </p>
                    </div>

                    {canDismiss && (
                      <button
                        onClick={() => {
                          onClear()
                          onClose()
                        }}
                        className="mt-4 w-full rounded-[18px] border border-white/10 bg-white/5 px-4 py-3 text-sm font-bold text-white/85 transition hover:bg-white/10"
                      >
                        Fechar acompanhamento
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <div className="rounded-[26px] border border-white/10 bg-[#0b1220]/88 p-5 text-center backdrop-blur-xl">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-white/10 bg-white/5 text-2xl">
                    📦
                  </div>

                  <h4 className="mt-4 text-lg font-black text-white">
                    Nenhum pedido para acompanhar
                  </h4>

                  <p className="mt-2 text-sm leading-6 text-white/62">
                    Quando um cliente finalizar um pedido, essa área mostra o
                    andamento completo atualizado pelo painel.
                  </p>

                  <div className="mt-5 grid grid-cols-2 gap-3">
                    <Link
                      href="/cardapio"
                      onClick={onClose}
                      className="rounded-[18px] border border-white/10 bg-white/5 px-4 py-3 text-center text-sm font-bold text-white"
                    >
                      Ver cardápio
                    </Link>

                    <button
                      onClick={onClose}
                      className="rounded-[18px] border border-white/10 bg-white/5 px-4 py-3 text-center text-sm font-bold text-white/78"
                    >
                      Fechar
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function RestaurantPremiumLayoutDemo() {
  const [now, setNow] = useState<Date | null>(null)
  const [products, setProducts] = useState<DemoProduct[]>([])
  const [store, setStore] = useState<DemoStoreSettings | null>(null)
  const [trackedOrder, setTrackedOrder] = useState<DemoAdminOrder | null>(null)
  const [isOrdersModalOpen, setIsOrdersModalOpen] = useState(false)

  useEffect(() => {
    setNow(new Date())

    const interval = setInterval(() => {
      setNow(new Date())
    }, 60000)

    return () => clearInterval(interval)
  }, [])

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
    const loadTrackedOrder = () => {
      setTrackedOrder(getDemoLastOrder())
    }

    loadTrackedOrder()

    window.addEventListener(DEMO_LAST_ORDER_UPDATED_EVENT, loadTrackedOrder)
    window.addEventListener(DEMO_ADMIN_ORDERS_UPDATED_EVENT, loadTrackedOrder)
    window.addEventListener("storage", loadTrackedOrder)

    const interval = setInterval(() => {
      loadTrackedOrder()
    }, 2000)

    return () => {
      window.removeEventListener(
        DEMO_LAST_ORDER_UPDATED_EVENT,
        loadTrackedOrder
      )
      window.removeEventListener(
        DEMO_ADMIN_ORDERS_UPDATED_EVENT,
        loadTrackedOrder
      )
      window.removeEventListener("storage", loadTrackedOrder)
      clearInterval(interval)
    }
  }, [])

  useEffect(() => {
    if (!isOrdersModalOpen) return

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOrdersModalOpen(false)
      }
    }

    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [isOrdersModalOpen])

  const openingHoursByDay = useMemo(() => {
    if (!store) {
      return {
        0: { start: 18, end: 24 },
        1: { start: 18, end: 24 },
        2: { start: 18, end: 24 },
        3: { start: 18, end: 24 },
        4: { start: 18, end: 24 },
        5: { start: 18, end: 1 },
        6: { start: 18, end: 1 },
      }
    }

    return buildOpeningHoursMap(store)
  }, [store])

  const status = useMemo(() => {
    if (!now || !store) {
      return {
        isOpen: true,
        label: "Aberto agora",
        helperText: "Verificando horário",
      }
    }

    return getRestaurantStatus(now, openingHoursByDay, store.modoLoja)
  }, [now, openingHoursByDay, store])

  const featuredProducts = useMemo(() => {
    const visibleProducts = products.filter(
      (item) => item.status === "Ativo no cardápio"
    )

    const featured = visibleProducts.filter((item) => item.featured)

    if (featured.length >= 3) {
      return featured.slice(0, 3)
    }

    return visibleProducts.slice(0, 3)
  }, [products])

  const activeHoursSummary = useMemo(() => {
    if (!store) return []
    return store.horarios.filter((item) => item.enabled).slice(0, 3)
  }, [store])

  if (!store) {
    return (
      <main className="min-h-screen bg-[#050816] text-white">
        <div className="mx-auto flex min-h-screen w-full max-w-[430px] items-center justify-center">
          <p className="text-sm font-semibold text-white/70">
            Carregando loja...
          </p>
        </div>
      </main>
    )
  }

  const theme = store.themeColors
  const primarySoft = withOpacity(theme.primary, "33")
  const primaryBorder = withOpacity(theme.primary, "66")

  const generalWhatsAppLink = buildWhatsAppLink(
    "5545999857670",
    store.mensagemPadraoWhatsapp ||
      "Olá! Quero fazer um pedido pelo cardápio digital."
  )

  const reserveWhatsAppLink = buildWhatsAppLink(
    "5545999857670",
    "Olá! Quero falar com o restaurante."
  )

  return (
    <>
      <main
        className="min-h-screen overflow-x-hidden"
        style={{
          backgroundColor: theme.background,
          color: theme.textPrimary,
        }}
      >
        <div
          className="mx-auto flex min-h-screen w-full max-w-[430px] flex-col shadow-[0_0_0_1px_rgba(255,255,255,0.03)] lg:max-w-[460px]"
          style={{
            background: `radial-gradient(circle at top, ${primarySoft}, transparent 28%), radial-gradient(circle at bottom, ${withOpacity(
              theme.secondary,
              "22"
            )}, transparent 22%), linear-gradient(180deg, ${theme.surface} 0%, ${theme.background} 100%)`,
          }}
        >
          <section className="relative overflow-hidden px-4 pb-6 pt-4">
            <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:22px_22px] opacity-20" />

            <div className="relative z-10 flex items-center justify-between rounded-full border border-white/10 bg-[linear-gradient(135deg,rgba(255,255,255,0.06),rgba(255,255,255,0.03))] px-4 py-3 backdrop-blur-xl">
              <div className="flex items-center gap-3">
                <BrandLogo logo={store.logo} />
                <div>
                  <p className="text-sm font-bold leading-none text-white">
                    {store.nomeRestaurante}
                  </p>
                  <p className="mt-1 text-xs text-white/60">{store.subtitulo}</p>
                </div>
              </div>

              <div className="flex flex-col items-end gap-1">
                <div
                  className="rounded-full border border-white/10 px-3 py-1.5 text-xs font-semibold text-white"
                  style={{
                    backgroundColor: status.isOpen
                      ? withOpacity(theme.primary, "22")
                      : "rgba(239,68,68,0.15)",
                  }}
                >
                  {status.label}
                </div>

                <span className="text-[10px] text-white/45">
                  {status.helperText}
                </span>
              </div>
            </div>

            {trackedOrder && (
              <div className="relative z-10 mt-4">
                <OrdersQuickButton
                  trackedOrder={trackedOrder}
                  onOpen={() => setIsOrdersModalOpen(true)}
                />
              </div>
            )}

            <div className="relative z-10 mt-5 overflow-hidden rounded-[30px] border border-white/10 bg-white/5 p-2 shadow-[0_20px_70px_rgba(0,0,0,0.35)] backdrop-blur-2xl">
              <div className="relative overflow-hidden rounded-[24px]">
                <img
                  src={store.bannerPrincipal}
                  alt={store.nomeRestaurante}
                  className="h-[350px] w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent" />

                <div className="absolute left-4 right-4 top-4 flex items-center justify-between gap-2">
                  {store.mostrarAvaliacoes && (
                    <>
                      <div className="rounded-full border border-white/10 bg-black/35 px-3 py-1.5 text-[11px] font-medium text-white backdrop-blur-xl">
                        ⭐ 4,9 • +1.284 avaliações
                      </div>
                      <div className="rounded-full border border-white/10 bg-black/35 px-3 py-1.5 text-[11px] font-medium text-white backdrop-blur-xl">
                        🚀 {store.tempoMedioEntrega}
                      </div>
                    </>
                  )}
                </div>

                <div className="absolute bottom-0 left-0 right-0 p-5">
                  <div
                    className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[11px] font-semibold backdrop-blur-xl"
                    style={{
                      borderColor: primaryBorder,
                      backgroundColor: primarySoft,
                      color: theme.textPrimary,
                    }}
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: theme.badge }}
                    />
                    {store.avisoLoja || "Restaurante com presença forte no mobile"}
                  </div>

                  <h1 className="mt-3 text-[2.3rem] font-black leading-[0.95] tracking-[-0.04em] text-white">
                    {store.nomeRestaurante}
                    <span
                      className="mt-1 block bg-clip-text text-transparent"
                      style={{
                        backgroundImage: `linear-gradient(90deg, ${theme.primary}, ${theme.secondary})`,
                      }}
                    >
                      {store.subtitulo}
                    </span>
                  </h1>

                  <p className="mt-3 max-w-[96%] text-sm leading-6 text-white/72">
                    {store.textoPrincipalHome}
                  </p>
                </div>
              </div>
            </div>

            <div className="relative z-10 mt-4 grid grid-cols-2 gap-3">
              <Link
                href="/cardapio"
                className="rounded-[22px] px-4 py-4 text-center text-sm font-bold text-white shadow-[0_18px_45px_rgba(0,0,0,0.18)]"
                style={{
                  background: `linear-gradient(90deg, ${theme.primary}, ${theme.secondary})`,
                }}
              >
                Ver cardápio
              </Link>

              <a
                href={generalWhatsAppLink}
                target="_blank"
                rel="noreferrer"
                className="rounded-[22px] border border-white/10 bg-white/5 px-4 py-4 text-center text-sm font-bold text-white/90 backdrop-blur-xl"
              >
                Pedir no WhatsApp
              </a>
            </div>
          </section>

          <section className="px-4 pb-4">
            <div className="grid grid-cols-3 gap-3">
              {[
                ["+2.400", "pedidos entregues"],
                ["4,9 ★", "nota média"],
                [store.tempoMedioEntrega, "tempo médio"],
              ].map(([value, label]) => (
                <div
                  key={label}
                  className="rounded-[24px] border border-white/10 bg-white/5 p-4 text-center backdrop-blur-xl"
                >
                  <div className="text-xl font-black text-white">{value}</div>
                  <div className="mt-1 text-[11px] leading-4 text-white/55">
                    {label}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="px-4 pb-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-[24px] border border-white/10 bg-white/5 p-4 backdrop-blur-xl">
                <p className="text-[11px] uppercase tracking-[0.22em] text-white/40">
                  Delivery
                </p>
                <p className="mt-2 text-sm font-black text-white">
                  {store.deliveryAtivo ? "Ativo" : "Indisponível"}
                </p>
                <p className="mt-1 text-xs text-white/55">
                  {store.taxaGratisAcimaDe > 0
                    ? `Taxa ${formatCurrency(
                        store.taxaEntrega
                      )} • grátis acima de ${formatCurrency(
                        store.taxaGratisAcimaDe
                      )}`
                    : `Taxa: ${formatCurrency(store.taxaEntrega)}`}
                </p>
              </div>

              <div className="rounded-[24px] border border-white/10 bg-white/5 p-4 backdrop-blur-xl">
                <p className="text-[11px] uppercase tracking-[0.22em] text-white/40">
                  Retirada
                </p>
                <p className="mt-2 text-sm font-black text-white">
                  {store.retiradaAtiva ? "Disponível" : "Indisponível"}
                </p>
                <p className="mt-1 text-xs text-white/55">
                  Pedido mínimo: {formatCurrency(store.pedidoMinimo)}
                </p>
              </div>
            </div>
          </section>

          {store.instagram?.trim() && (
            <section className="px-4 pb-4">
              <div className="rounded-[24px] border border-white/10 bg-white/5 p-4 backdrop-blur-xl">
                <p className="text-[11px] uppercase tracking-[0.22em] text-white/40">
                  Instagram
                </p>
                <p className="mt-2 text-sm font-black text-white">
                  {store.instagram}
                </p>
                <p className="mt-1 text-xs text-white/55">
                  Rede social oficial da loja
                </p>
              </div>
            </section>
          )}

          <section className="px-4 pb-4">
            <div className="overflow-hidden rounded-[30px] border border-white/10 bg-white/5 p-5 backdrop-blur-xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-white/60">
                Sobre o restaurante
              </p>

              <h2 className="mt-2 text-2xl font-black leading-tight text-white">
                Mais do que vender comida:
                <span className="block text-white/78">
                  é vender vontade, confiança e praticidade
                </span>
              </h2>

              <p className="mt-4 text-sm leading-7 text-white/68">
                Essa página inicial foi pensada para apresentar o restaurante do
                jeito certo. Em vez de jogar um monte de produto logo de cara, ela
                cria desejo, mostra qualidade, reforça confiança e direciona o
                cliente para o cardápio completo no momento certo.
              </p>

              <p className="mt-4 text-sm leading-7 text-white/68">
                Assim, a home fica mais bonita, mais premium e com muito mais cara
                de marca forte. Já o{" "}
                <span className="font-semibold text-white">/cardapio</span> fica
                responsável pela parte de pedido e escolha dos itens.
              </p>
            </div>
          </section>

          <section className="px-4 pb-4">
            <div className="grid gap-3">
              {specialties.map((item) => (
                <div
                  key={item.title}
                  className="rounded-[26px] border border-white/10 bg-white/5 p-4 backdrop-blur-xl"
                >
                  <div className="flex items-start gap-4">
                    <div
                      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-xl shadow-[0_12px_30px_rgba(0,0,0,0.25)]"
                      style={{
                        background: `linear-gradient(135deg, ${theme.primary}, ${theme.secondary})`,
                      }}
                    >
                      {item.icon}
                    </div>

                    <div>
                      <h3 className="text-base font-bold text-white">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-sm leading-6 text-white/65">
                        {item.description}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {store.mostrarDestaques && (
            <>
              <section className="px-4 pb-4">
                <div className="overflow-hidden rounded-[30px] border border-white/10 bg-white/5 p-5 shadow-[0_20px_55px_rgba(0,0,0,0.18)]">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-white/60">
                    Destaque da casa
                  </p>

                  <h3 className="mt-2 text-2xl font-black leading-tight text-white">
                    Uma apresentação bonita faz o pedido acontecer mais fácil
                  </h3>

                  <p className="mt-3 text-sm leading-6 text-white/72">
                    Aqui você pode destacar campanha da semana, um combo especial,
                    uma pizza assinatura ou um aviso importante do restaurante sem
                    transformar a home em outro cardápio repetido.
                  </p>

                  <div className="mt-5 grid grid-cols-2 gap-3">
                    <Link
                      href="/cardapio"
                      className="rounded-[20px] px-4 py-4 text-center text-sm font-black text-white shadow-lg"
                      style={{
                        background: `linear-gradient(90deg, ${theme.primary}, ${theme.secondary})`,
                      }}
                    >
                      Ver cardápio completo
                    </Link>

                    <a
                      href={reserveWhatsAppLink}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-[20px] border border-white/10 bg-white/10 px-4 py-4 text-center text-sm font-bold text-white backdrop-blur-xl"
                    >
                      Falar no WhatsApp
                    </a>
                  </div>
                </div>
              </section>

              <section className="px-4 pb-4">
                <div className="mb-4 flex items-end justify-between">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-white/60">
                      Só uma amostra
                    </p>
                    <h2 className="mt-2 text-2xl font-black leading-tight text-white">
                      Sabores que fazem sucesso
                    </h2>
                  </div>

                  <Link
                    href="/cardapio"
                    className="text-xs font-semibold"
                    style={{ color: theme.accent }}
                  >
                    Ver tudo
                  </Link>
                </div>

                <div className="space-y-4">
                  {featuredProducts.length > 0 ? (
                    featuredProducts.map((item) => (
                      <article
                        key={item.id}
                        className="overflow-hidden rounded-[28px] border border-white/10 bg-white/5 shadow-[0_18px_50px_rgba(0,0,0,0.28)] backdrop-blur-xl"
                      >
                        <div className="relative">
                          <img
                            src={item.image}
                            alt={item.name}
                            className="h-48 w-full object-cover"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/65 to-transparent" />

                          <div className="absolute left-4 top-4 rounded-full border border-white/10 bg-black/35 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-xl">
                            {item.badge}
                          </div>
                        </div>

                        <div className="p-4">
                          <h3 className="text-lg font-bold text-white">
                            {item.name}
                          </h3>
                          <p className="mt-2 text-sm leading-6 text-white/62 line-clamp-2">
                            {item.description}
                          </p>

                          <div className="mt-4">
                            <Link
                              href="/cardapio"
                              className="block rounded-[18px] border border-white/10 bg-white/5 px-4 py-3 text-center text-sm font-semibold text-white/85"
                            >
                              Ver no cardápio
                            </Link>
                          </div>
                        </div>
                      </article>
                    ))
                  ) : (
                    <div className="rounded-[28px] border border-dashed border-white/10 bg-white/5 px-4 py-8 text-center">
                      <p className="text-sm font-semibold text-white/75">
                        Nenhum item ativo para destaque ainda.
                      </p>
                      <p className="mt-2 text-xs text-white/45">
                        Adicione produtos no painel para preencher essa parte.
                      </p>
                    </div>
                  )}
                </div>
              </section>
            </>
          )}

          <section className="px-4 pb-4">
            <div className="overflow-hidden rounded-[30px] border border-white/10 bg-white/5 p-5 backdrop-blur-xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-white/60">
                Por que esse formato funciona
              </p>

              <h3 className="mt-2 text-2xl font-black leading-tight text-white">
                A home vende o restaurante.
                <span className="block text-white/78">
                  O cardápio vende o pedido.
                </span>
              </h3>

              <div className="mt-4 space-y-3">
                {benefits.map((item) => (
                  <div
                    key={item.title}
                    className="rounded-[22px] border border-white/10 px-4 py-4"
                    style={{ backgroundColor: theme.card }}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className="mt-0.5 flex h-8 w-8 items-center justify-center rounded-full text-sm font-black text-white"
                        style={{
                          background: `linear-gradient(135deg, ${theme.primary}, ${theme.secondary})`,
                        }}
                      >
                        ✓
                      </div>

                      <div>
                        <h4 className="text-sm font-bold text-white">
                          {item.title}
                        </h4>
                        <p className="mt-1 text-sm leading-6 text-white/62">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {store.mostrarAvaliacoes && (
            <section className="px-4 pb-4">
              <div className="overflow-hidden rounded-[30px] border border-white/10 bg-white/5 p-5 backdrop-blur-xl">
                <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-white/60">
                  Avaliações
                </p>

                <h3 className="mt-2 text-2xl font-black leading-tight text-white">
                  Prova social que reforça confiança
                </h3>

                <div className="mt-4 space-y-3">
                  {testimonials.map((item) => (
                    <div
                      key={item.name}
                      className="rounded-[22px] border border-white/10 p-4"
                      style={{ backgroundColor: theme.card }}
                    >
                      <div style={{ color: theme.accent }} className="text-sm">
                        ★★★★★
                      </div>
                      <p className="mt-2 text-sm leading-6 text-white/72">
                        “{item.text}”
                      </p>
                      <p className="mt-3 text-xs font-semibold uppercase tracking-[0.18em] text-white/40">
                        {item.name}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {store.mostrarMapa && (
            <section className="px-4 pb-4">
              <div className="overflow-hidden rounded-[30px] border border-white/10 bg-white/5 p-5 backdrop-blur-xl">
                <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-white/60">
                  Localização e horário
                </p>

                <div
                  className="mt-3 rounded-[24px] border border-white/10 p-4"
                  style={{ backgroundColor: theme.card }}
                >
                  <div className="overflow-hidden rounded-[20px] border border-white/10 shadow-[0_14px_40px_rgba(0,0,0,0.35)]">
                    <iframe
                      title="Mapa do restaurante"
                      src={store.mapsEmbed}
                      className="h-[220px] w-full"
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                    />
                  </div>

                  <div className="mt-4">
                    <h4 className="text-base font-bold text-white">
                      {store.bairroCidade}
                    </h4>

                    <p className="mt-1 text-sm leading-6 text-white/62">
                      {activeHoursSummary.length > 0
                        ? activeHoursSummary
                            .map(
                              (item) =>
                                `${item.day}: ${item.open} às ${item.close}`
                            )
                            .join(" • ")
                        : "Horários não configurados"}
                    </p>

                    <p className="mt-2 text-xs text-white/40">
                      Endereço: {store.endereco}
                    </p>
                  </div>

                  <a
                    href={store.mapsLink}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-4 block w-full rounded-[18px] border border-white/10 bg-white/5 px-4 py-3 text-center text-sm font-semibold text-white/88 transition hover:bg-white/10"
                  >
                    Abrir no mapa
                  </a>
                </div>
              </div>
            </section>
          )}

          <section className="px-4 pb-32 pt-1">
            <div className="overflow-hidden rounded-[30px] border border-white/10 bg-white/5 p-5 shadow-[0_20px_55px_rgba(0,0,0,0.18)]">
              <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-white/60">
                Hora de converter
              </p>

              <h3 className="mt-2 text-2xl font-black leading-tight text-white">
                Bateu a fome?
                <span className="block text-white/82">
                  Agora sim o cliente vai para o cardápio ou chama no WhatsApp
                </span>
              </h3>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <Link
                  href="/cardapio"
                  className="rounded-[22px] px-4 py-4 text-center text-sm font-bold text-white shadow-[0_18px_45px_rgba(0,0,0,0.18)]"
                  style={{
                    background: `linear-gradient(90deg, ${theme.primary}, ${theme.secondary})`,
                  }}
                >
                  Ver cardápio
                </Link>

                <a
                  href={generalWhatsAppLink}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-[22px] px-4 py-4 text-center text-sm font-bold text-white shadow-[0_18px_45px_rgba(0,0,0,0.18)]"
                  style={{
                    backgroundColor: theme.whatsapp,
                  }}
                >
                  Pedir agora
                </a>
              </div>
            </div>
          </section>

          <div className="fixed bottom-4 left-1/2 z-30 w-[calc(100%-32px)] max-w-[398px] -translate-x-1/2 px-4 lg:max-w-[428px]">
            <div
              className="rounded-[26px] border border-white/10 p-3 shadow-[0_22px_55px_rgba(0,0,0,0.38)] backdrop-blur-2xl"
              style={{ backgroundColor: `${theme.card}ee` }}
            >
              <div
                className={`grid gap-3 ${
                  trackedOrder ? "grid-cols-3" : "grid-cols-2"
                }`}
              >
                <Link
                  href="/cardapio"
                  className="rounded-[20px] border border-white/10 bg-white/5 px-3 py-4 text-center text-sm font-black text-white"
                >
                  Cardápio
                </Link>

                {trackedOrder && (
                  <button
                    onClick={() => setIsOrdersModalOpen(true)}
                    className="relative rounded-[20px] border border-white/10 bg-white/5 px-3 py-4 text-center text-sm font-black text-white"
                  >
                    Pedidos
                    <span className="absolute right-2 top-2 flex h-2.5 w-2.5">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-orange-400 opacity-75" />
                      <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-orange-500" />
                    </span>
                  </button>
                )}

                <a
                  href={generalWhatsAppLink}
                  target="_blank"
                  rel="noreferrer"
                  className="block rounded-[20px] px-3 py-4 text-center text-sm font-black text-white shadow-[0_18px_45px_rgba(0,0,0,0.18)]"
                  style={{ backgroundColor: theme.whatsapp }}
                >
                  WhatsApp
                </a>
              </div>
            </div>
          </div>
        </div>
      </main>

      <OrderTrackerModal
        open={isOrdersModalOpen}
        order={trackedOrder}
        onClose={() => setIsOrdersModalOpen(false)}
        onClear={() => {
          clearDemoLastOrderId()
          setTrackedOrder(null)
        }}
      />
    </>
  )
}