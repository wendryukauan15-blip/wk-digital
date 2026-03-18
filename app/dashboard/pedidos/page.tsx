"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import {
  DEMO_ADMIN_ORDERS_UPDATED_EVENT,
  formatCurrency,
  formatDateTime,
  getDemoAdminOrders,
  seedOneNewDemoOrder,
  updateDemoOrderStatus,
  type DemoAdminOrder,
  type DemoOrderStatus,
} from "@/lib/demo-admin-storage"

const statusOptions: DemoOrderStatus[] = [
  "Novo",
  "Em preparo",
  "Saiu para entrega",
  "Concluído",
  "Cancelado",
]

function StatusBadge({ status }: { status: DemoOrderStatus }) {
  const styles: Record<DemoOrderStatus, string> = {
    Novo: "bg-orange-100 text-orange-700 border-orange-200",
    "Em preparo": "bg-amber-100 text-amber-700 border-amber-200",
    "Saiu para entrega": "bg-sky-100 text-sky-700 border-sky-200",
    Concluído: "bg-emerald-100 text-emerald-700 border-emerald-200",
    Cancelado: "bg-red-100 text-red-700 border-red-200",
  }

  return (
    <span
      className={`inline-flex rounded-full border px-3 py-1 text-xs font-bold ${styles[status]}`}
    >
      {status}
    </span>
  )
}

function AnimatedNumber({
  value,
  prefix = "",
  currency = false,
}: {
  value: number
  prefix?: string
  currency?: boolean
}) {
  const [displayValue, setDisplayValue] = useState(value)

  useEffect(() => {
    const start = displayValue
    const end = value
    if (start === end) return

    const duration = 450
    const startTime = performance.now()
    let frame = 0

    const tick = (now: number) => {
      const progress = Math.min((now - startTime) / duration, 1)
      const next = Math.round(start + (end - start) * progress)
      setDisplayValue(next)

      if (progress < 1) {
        frame = requestAnimationFrame(tick)
      }
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [value, displayValue])

  if (currency) {
    return <span>{formatCurrency(displayValue)}</span>
  }

  return (
    <span>
      {prefix}
      {displayValue}
    </span>
  )
}

function StatCard({
  label,
  value,
  helper,
  currency = false,
}: {
  label: string
  value: number
  helper: string
  currency?: boolean
}) {
  return (
    <article className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-[0_14px_40px_rgba(15,23,42,0.06)]">
      <p className="text-sm font-semibold text-slate-500">{label}</p>
      <h3 className="mt-3 text-3xl font-black tracking-[-0.03em] text-slate-900">
        <AnimatedNumber value={value} currency={currency} />
      </h3>
      <p className="mt-2 text-sm text-slate-500">{helper}</p>
    </article>
  )
}

function QuickFilterChip({
  label,
  active,
  count,
  onClick,
}: {
  label: string
  active: boolean
  count: number
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold transition ${
        active
          ? "border-orange-300 bg-orange-50 text-orange-700 shadow-sm"
          : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
      }`}
    >
      <span>{label}</span>
      <span
        className={`rounded-full px-2 py-0.5 text-[10px] ${
          active ? "bg-orange-100 text-orange-700" : "bg-slate-100 text-slate-600"
        }`}
      >
        {count}
      </span>
    </button>
  )
}

function NewOrderToast({
  order,
  onClose,
  onOpenOrder,
}: {
  order: DemoAdminOrder | null
  onClose: () => void
  onOpenOrder: (orderId: string) => void
}) {
  if (!order) return null

  return (
    <div className="fixed right-4 top-4 z-[80] w-[calc(100%-32px)] max-w-[400px]">
      <div className="rounded-[24px] border border-orange-200 bg-white p-4 shadow-[0_24px_70px_rgba(15,23,42,0.18)]">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-orange-500">
              Novo pedido
            </p>
            <h3 className="mt-1 text-lg font-black text-slate-900">
              {order.id} chegou agora
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              {order.customerName} • {formatCurrency(order.subtotal)}
            </p>
            <p className="mt-2 text-xs text-slate-500">
              {order.items.length} item(ns) • {formatDateTime(order.createdAt)}
            </p>

            <button
              onClick={() => onOpenOrder(order.id)}
              className="mt-3 rounded-full bg-gradient-to-r from-orange-500 to-red-500 px-4 py-2 text-xs font-bold text-white"
            >
              Ver pedido
            </button>
          </div>

          <button
            onClick={onClose}
            className="shrink-0 rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-semibold text-slate-600"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  )
}

export default function DashboardPedidosPage() {
  const [orders, setOrders] = useState<DemoAdminOrder[]>([])
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState<"Todos" | DemoOrderStatus>(
    "Todos"
  )
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [feedback, setFeedback] = useState("")
  const [newOrderToast, setNewOrderToast] = useState<DemoAdminOrder | null>(null)
  const [highlightedOrderId, setHighlightedOrderId] = useState<string | null>(
    null
  )
  const [lastSyncAt, setLastSyncAt] = useState<Date | null>(null)

  const previousNewestOrderIdRef = useRef<string | null>(null)
  const didInitRef = useRef(false)

  function playNewOrderSound() {
    try {
      const AudioContextClass =
        window.AudioContext ||
        // @ts-expect-error webkit fallback
        window.webkitAudioContext

      if (!AudioContextClass) return

      const context = new AudioContextClass()
      const oscillator = context.createOscillator()
      const gainNode = context.createGain()

      oscillator.type = "sine"
      oscillator.frequency.setValueAtTime(880, context.currentTime)
      oscillator.frequency.setValueAtTime(1174, context.currentTime + 0.08)

      gainNode.gain.setValueAtTime(0.001, context.currentTime)
      gainNode.gain.exponentialRampToValueAtTime(0.08, context.currentTime + 0.02)
      gainNode.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.22)

      oscillator.connect(gainNode)
      gainNode.connect(context.destination)

      oscillator.start()
      oscillator.stop(context.currentTime + 0.24)
    } catch {
      // silencioso de propósito
    }
  }

  useEffect(() => {
    const loadOrders = () => {
      const nextOrders = getDemoAdminOrders()
      setOrders(nextOrders)
      setLastSyncAt(new Date())

      const newestOrder = [...nextOrders].sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )[0]

      if (!newestOrder) return

      if (!didInitRef.current) {
        previousNewestOrderIdRef.current = newestOrder.id
        didInitRef.current = true
        return
      }

      if (previousNewestOrderIdRef.current !== newestOrder.id) {
        previousNewestOrderIdRef.current = newestOrder.id
        setNewOrderToast(newestOrder)
        setHighlightedOrderId(newestOrder.id)
        setSelectedId(newestOrder.id)
        playNewOrderSound()
      }
    }

    loadOrders()

    const sync = () => loadOrders()

    window.addEventListener(DEMO_ADMIN_ORDERS_UPDATED_EVENT, sync)
    window.addEventListener("storage", sync)

    const interval = setInterval(() => {
      loadOrders()
    }, 2000)

    return () => {
      window.removeEventListener(DEMO_ADMIN_ORDERS_UPDATED_EVENT, sync)
      window.removeEventListener("storage", sync)
      clearInterval(interval)
    }
  }, [])

  useEffect(() => {
    if (!feedback) return
    const timer = setTimeout(() => setFeedback(""), 2500)
    return () => clearTimeout(timer)
  }, [feedback])

  useEffect(() => {
    if (!newOrderToast) return
    const timer = setTimeout(() => setNewOrderToast(null), 5000)
    return () => clearTimeout(timer)
  }, [newOrderToast])

  useEffect(() => {
    if (!highlightedOrderId) return
    const timer = setTimeout(() => setHighlightedOrderId(null), 7000)
    return () => clearTimeout(timer)
  }, [highlightedOrderId])

  const sortedOrders = useMemo(() => {
    const baseSorted = [...orders].sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )

    return baseSorted.sort((a, b) => {
      const aIsHighlighted = a.id === highlightedOrderId ? 1 : 0
      const bIsHighlighted = b.id === highlightedOrderId ? 1 : 0
      return bIsHighlighted - aIsHighlighted
    })
  }, [orders, highlightedOrderId])

  const statusCounts = useMemo(() => {
    return {
      Todos: orders.length,
      Novo: orders.filter((item) => item.status === "Novo").length,
      "Em preparo": orders.filter((item) => item.status === "Em preparo").length,
      "Saiu para entrega": orders.filter(
        (item) => item.status === "Saiu para entrega"
      ).length,
      Concluído: orders.filter((item) => item.status === "Concluído").length,
      Cancelado: orders.filter((item) => item.status === "Cancelado").length,
    }
  }, [orders])

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase()

    return sortedOrders.filter((order) => {
      const matchesSearch =
        !q ||
        order.id.toLowerCase().includes(q) ||
        order.customerName.toLowerCase().includes(q) ||
        order.customerAddress.toLowerCase().includes(q) ||
        order.paymentMethod.toLowerCase().includes(q) ||
        order.source.toLowerCase().includes(q) ||
        order.items.some((item) => item.name.toLowerCase().includes(q))

      const matchesStatus =
        statusFilter === "Todos" || order.status === statusFilter

      return matchesSearch && matchesStatus
    })
  }, [sortedOrders, search, statusFilter])

  const stats = useMemo(() => {
    const total = orders.length
    const novos = orders.filter((item) => item.status === "Novo").length
    const preparo = orders.filter(
      (item) => item.status === "Em preparo"
    ).length
    const entrega = orders.filter(
      (item) => item.status === "Saiu para entrega"
    ).length
    const concluidos = orders.filter(
      (item) => item.status === "Concluído"
    ).length
    const cancelados = orders.filter(
      (item) => item.status === "Cancelado"
    ).length

    const revenue = orders
      .filter((item) => item.status === "Concluído")
      .reduce((acc, item) => acc + item.subtotal, 0)

    return {
      total,
      novos,
      preparo,
      entrega,
      concluidos,
      cancelados,
      revenue,
    }
  }, [orders])

  const selectedOrder = useMemo(() => {
    if (!selectedId) return null
    return orders.find((item) => item.id === selectedId) || null
  }, [orders, selectedId])

  function handleSelectOrder(orderId: string) {
    setSelectedId(orderId === selectedId ? null : orderId)
  }

  function handleStatusChange(orderId: string, status: DemoOrderStatus) {
    updateDemoOrderStatus(orderId, status)
    setFeedback(`Pedido ${orderId} atualizado para "${status}".`)
  }

  function handleQuickAdvance(order: DemoAdminOrder) {
    if (order.status === "Novo") {
      handleStatusChange(order.id, "Em preparo")
      return
    }

    if (order.status === "Em preparo") {
      handleStatusChange(order.id, "Saiu para entrega")
      return
    }

    if (order.status === "Saiu para entrega") {
      handleStatusChange(order.id, "Concluído")
      return
    }
  }

  function handleOpenFromToast(orderId: string) {
    setSelectedId(orderId)
    setHighlightedOrderId(orderId)
    setNewOrderToast(null)
  }

  return (
    <div className="space-y-6 xl:space-y-8">
      <NewOrderToast
        order={newOrderToast}
        onClose={() => setNewOrderToast(null)}
        onOpenOrder={handleOpenFromToast}
      />

      <section className="rounded-[30px] bg-gradient-to-r from-slate-950 via-slate-900 to-slate-800 p-6 text-white shadow-[0_24px_80px_rgba(15,23,42,0.22)] xl:p-8">
        <div className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-orange-300">
              Pedidos
            </p>
            <h1 className="mt-3 text-3xl font-black tracking-[-0.04em] xl:text-5xl">
              Operação real do restaurante
            </h1>
            <p className="mt-3 max-w-3xl text-sm leading-7 text-white/70 xl:text-base">
              Todo pedido feito no cardápio pode cair aqui automaticamente.
              O restaurante acompanha, aceita, muda o status e gerencia o fluxo
              sem depender de anotar pedido manualmente.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-xs font-semibold text-white/70">
              Última sync{" "}
              <span className="font-bold text-white">
                {lastSyncAt
                  ? lastSyncAt.toLocaleTimeString("pt-BR", {
                      hour: "2-digit",
                      minute: "2-digit",
                      second: "2-digit",
                    })
                  : "--:--:--"}
              </span>
            </div>

            <button
              onClick={() => seedOneNewDemoOrder()}
              className="rounded-2xl bg-white px-4 py-3 text-sm font-bold text-slate-900 shadow-lg"
            >
              Gerar pedido teste
            </button>
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-6">
        <StatCard
          label="Total"
          value={stats.total}
          helper="Todos os pedidos"
        />
        <StatCard
          label="Novos"
          value={stats.novos}
          helper="Aguardando ação"
        />
        <StatCard
          label="Em preparo"
          value={stats.preparo}
          helper="Pedidos aceitos"
        />
        <StatCard
          label="Entrega"
          value={stats.entrega}
          helper="Saiu para entrega"
        />
        <StatCard
          label="Concluídos"
          value={stats.concluidos}
          helper="Finalizados"
        />
        <StatCard
          label="Faturamento"
          value={stats.revenue}
          helper="Somente concluídos"
          currency
        />
      </section>

      {feedback && (
        <section>
          <div className="rounded-[22px] border border-emerald-200 bg-emerald-50 px-4 py-4 text-sm font-semibold text-emerald-700">
            {feedback}
          </div>
        </section>
      )}

      <section className="grid gap-6 xl:grid-cols-[1.25fr_0.75fr]">
        <article className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-[0_14px_40px_rgba(15,23,42,0.06)] xl:p-6">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
            <div>
              <p className="text-sm font-semibold text-slate-500">
                Fila de pedidos
              </p>
              <h2 className="mt-1 text-2xl font-black text-slate-900">
                Acompanhar e atualizar status
              </h2>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar pedido, cliente ou item..."
                className="rounded-[18px] border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-orange-400"
              />

              <select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value as "Todos" | DemoOrderStatus)
                }
                className="rounded-[18px] border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-orange-400"
              >
                <option value="Todos">Todos os status</option>
                {statusOptions.map((status) => (
                  <option key={status}>{status}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <QuickFilterChip
              label="Todos"
              count={statusCounts.Todos}
              active={statusFilter === "Todos"}
              onClick={() => setStatusFilter("Todos")}
            />
            <QuickFilterChip
              label="Novo"
              count={statusCounts.Novo}
              active={statusFilter === "Novo"}
              onClick={() => setStatusFilter("Novo")}
            />
            <QuickFilterChip
              label="Em preparo"
              count={statusCounts["Em preparo"]}
              active={statusFilter === "Em preparo"}
              onClick={() => setStatusFilter("Em preparo")}
            />
            <QuickFilterChip
              label="Entrega"
              count={statusCounts["Saiu para entrega"]}
              active={statusFilter === "Saiu para entrega"}
              onClick={() => setStatusFilter("Saiu para entrega")}
            />
            <QuickFilterChip
              label="Concluído"
              count={statusCounts.Concluído}
              active={statusFilter === "Concluído"}
              onClick={() => setStatusFilter("Concluído")}
            />
            <QuickFilterChip
              label="Cancelado"
              count={statusCounts.Cancelado}
              active={statusFilter === "Cancelado"}
              onClick={() => setStatusFilter("Cancelado")}
            />
          </div>

          <div className="mt-5 space-y-4">
            {filteredOrders.length === 0 ? (
              <div className="rounded-[24px] border border-dashed border-slate-300 px-4 py-10 text-center">
                <p className="text-base font-bold text-slate-700">
                  Nenhum pedido encontrado
                </p>
                <p className="mt-2 text-sm text-slate-500">
                  Tente mudar a busca ou o filtro.
                </p>
              </div>
            ) : (
              filteredOrders.map((order) => {
                const isOpen = selectedOrder?.id === order.id
                const isHighlighted = highlightedOrderId === order.id

                return (
                  <div
                    key={order.id}
                    className={`rounded-[26px] border bg-white transition ${
                      isHighlighted
                        ? "border-orange-400 shadow-[0_20px_60px_rgba(249,115,22,0.22)] ring-2 ring-orange-200 animate-pulse"
                        : isOpen
                          ? "border-orange-300 shadow-[0_20px_50px_rgba(249,115,22,0.12)]"
                          : "border-slate-200 shadow-[0_10px_28px_rgba(15,23,42,0.05)]"
                    }`}
                  >
                    <div className="p-5">
                      {isHighlighted && (
                        <div className="mb-4 flex flex-wrap items-center gap-2">
                          <div className="inline-flex rounded-full border border-orange-200 bg-orange-50 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-orange-700">
                            Novo pedido recebido
                          </div>
                          <div className="inline-flex rounded-full border border-red-200 bg-red-50 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-red-700">
                            Prioridade
                          </div>
                        </div>
                      )}

                      <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-xl font-black text-slate-900">
                              {order.id}
                            </h3>
                            <StatusBadge status={order.status} />
                          </div>

                          <p className="mt-2 text-sm font-bold text-slate-800">
                            {order.customerName}
                          </p>
                          <p className="mt-1 text-sm leading-6 text-slate-500">
                            {order.customerAddress}
                          </p>

                          <div className="mt-3 flex flex-wrap gap-2">
                            <span className="rounded-full bg-slate-100 px-3 py-1 text-[11px] font-bold text-slate-600">
                              {order.paymentMethod}
                            </span>
                            <span className="rounded-full bg-slate-100 px-3 py-1 text-[11px] font-bold text-slate-600">
                              {order.source}
                            </span>
                            <span className="rounded-full bg-slate-100 px-3 py-1 text-[11px] font-bold text-slate-600">
                              {formatDateTime(order.createdAt)}
                            </span>
                          </div>
                        </div>

                        <div className="text-left xl:text-right">
                          <p className="text-2xl font-black text-slate-900">
                            {formatCurrency(order.subtotal)}
                          </p>
                          <p className="mt-1 text-sm text-slate-500">
                            {order.items.length} item(ns)
                          </p>
                        </div>
                      </div>

                      <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
                        <button
                          onClick={() => handleSelectOrder(order.id)}
                          className="rounded-[18px] border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700"
                        >
                          {isOpen ? "Fechar detalhes" : "Ver detalhes"}
                        </button>

                        {order.status !== "Concluído" &&
                          order.status !== "Cancelado" && (
                            <button
                              onClick={() => handleQuickAdvance(order)}
                              className="rounded-[18px] bg-gradient-to-r from-orange-500 to-red-500 px-4 py-3 text-sm font-bold text-white"
                            >
                              {order.status === "Novo" && "Aceitar pedido"}
                              {order.status === "Em preparo" && "Marcar entrega"}
                              {order.status === "Saiu para entrega" &&
                                "Concluir pedido"}
                            </button>
                          )}

                        {order.status !== "Cancelado" &&
                          order.status !== "Concluído" && (
                            <button
                              onClick={() =>
                                handleStatusChange(order.id, "Cancelado")
                              }
                              className="rounded-[18px] border border-red-200 bg-red-50 px-4 py-3 text-sm font-bold text-red-700"
                            >
                              Cancelar
                            </button>
                          )}

                        {(order.status === "Concluído" ||
                          order.status === "Cancelado") && (
                          <div className="rounded-[18px] border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-500">
                            Pedido encerrado
                          </div>
                        )}
                      </div>

                      {isOpen && (
                        <div className="mt-5 grid gap-4 xl:grid-cols-[1fr_280px]">
                          <div className="rounded-[22px] border border-slate-200 bg-slate-50 p-4">
                            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">
                              Itens do pedido
                            </p>

                            <div className="mt-4 space-y-3">
                              {order.items.map((item) => (
                                <div
                                  key={`${order.id}-${item.productId}`}
                                  className="flex items-center justify-between rounded-[18px] border border-slate-200 bg-white px-4 py-3"
                                >
                                  <div>
                                    <p className="text-sm font-bold text-slate-900">
                                      {item.quantity}x {item.name}
                                    </p>
                                    <p className="mt-1 text-xs text-slate-500">
                                      {formatCurrency(item.price)} por unidade
                                    </p>
                                  </div>

                                  <div className="text-right">
                                    <p className="text-sm font-black text-slate-900">
                                      {formatCurrency(item.price * item.quantity)}
                                    </p>
                                  </div>
                                </div>
                              ))}
                            </div>

                            <div className="mt-4 rounded-[18px] border border-slate-200 bg-white px-4 py-3">
                              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">
                                Observações
                              </p>
                              <p className="mt-2 text-sm text-slate-600">
                                {order.notes || "Sem observações"}
                              </p>
                            </div>
                          </div>

                          <div className="rounded-[22px] border border-slate-200 bg-slate-50 p-4">
                            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">
                              Atualizar status
                            </p>

                            <div className="mt-4 space-y-3">
                              {statusOptions.map((status) => (
                                <button
                                  key={status}
                                  onClick={() =>
                                    handleStatusChange(order.id, status)
                                  }
                                  className={`w-full rounded-[18px] px-4 py-3 text-left text-sm font-bold transition ${
                                    order.status === status
                                      ? "bg-slate-900 text-white"
                                      : "border border-slate-200 bg-white text-slate-700"
                                  }`}
                                >
                                  {status}
                                </button>
                              ))}
                            </div>

                            <div className="mt-4 rounded-[18px] border border-slate-200 bg-white px-4 py-3">
                              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">
                                Cliente
                              </p>
                              <p className="mt-2 text-sm font-bold text-slate-900">
                                {order.customerName}
                              </p>
                              <p className="mt-1 text-sm text-slate-500">
                                {order.customerPhone || "Telefone não informado"}
                              </p>
                              <p className="mt-2 text-sm text-slate-500">
                                {order.customerAddress}
                              </p>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </article>

        <article className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-[0_14px_40px_rgba(15,23,42,0.06)] xl:p-6">
          <p className="text-sm font-semibold text-slate-500">
            Resumo operacional
          </p>
          <h2 className="mt-1 text-2xl font-black text-slate-900">
            Fluxo do restaurante
          </h2>

          <div className="mt-5 space-y-4">
            <div className="rounded-[22px] border border-orange-200 bg-orange-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-orange-600">
                1. Novo
              </p>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                O pedido entrou pelo cardápio e já caiu no painel aguardando
                ação do restaurante.
              </p>
            </div>

            <div className="rounded-[22px] border border-amber-200 bg-amber-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-amber-600">
                2. Em preparo
              </p>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                O restaurante aceitou o pedido e começou a preparar.
              </p>
            </div>

            <div className="rounded-[22px] border border-sky-200 bg-sky-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-sky-600">
                3. Saiu para entrega
              </p>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                O pedido já saiu e está no fluxo final da entrega.
              </p>
            </div>

            <div className="rounded-[22px] border border-emerald-200 bg-emerald-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-600">
                4. Concluído
              </p>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Pedido finalizado e contabilizado no faturamento demo.
              </p>
            </div>

            <div className="rounded-[22px] border border-red-200 bg-red-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-red-600">
                5. Cancelado
              </p>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Pedido encerrado sem conclusão, sem entrar no faturamento.
              </p>
            </div>
          </div>

          <div className="mt-5 rounded-[22px] border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">
              Dica
            </p>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              O ideal é que o pedido nasça como <strong>Novo</strong> e o
              restaurante confirme manualmente no painel. Isso deixa o fluxo mais
              realista e profissional.
            </p>
          </div>
        </article>
      </section>
    </div>
  )
}