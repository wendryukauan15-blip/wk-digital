"use client"

import Link from "next/link"
import { useEffect, useMemo, useState } from "react"
import {
  DEMO_PRODUCTS_UPDATED_EVENT,
  getDemoProducts,
} from "@/lib/demo-products-storage"
import {
  DEMO_STORE_UPDATED_EVENT,
  getDemoStore,
} from "@/lib/demo-store-storage"
import {
  DEMO_ADMIN_ORDERS_UPDATED_EVENT,
  formatCurrency,
  formatDateTime,
  getDemoAdminOrders,
  getDemoVisits,
  seedOneNewDemoOrder,
  type DemoAdminOrder,
} from "@/lib/demo-admin-storage"
import type { DemoProduct } from "@/lib/demo-products"

function formatNumber(value: number) {
  return value.toLocaleString("pt-BR")
}

function StatCard({
  label,
  value,
  helper,
  tone = "default",
}: {
  label: string
  value: string
  helper: string
  tone?: "default" | "orange" | "emerald" | "sky"
}) {
  const toneMap = {
    default: "from-white to-slate-50 border-slate-200",
    orange: "from-orange-50 to-white border-orange-200",
    emerald: "from-emerald-50 to-white border-emerald-200",
    sky: "from-sky-50 to-white border-sky-200",
  }

  return (
    <article
      className={`rounded-[24px] border bg-gradient-to-br p-5 shadow-[0_14px_40px_rgba(15,23,42,0.06)] ${toneMap[tone]}`}
    >
      <p className="text-sm font-semibold text-slate-500">{label}</p>
      <h3 className="mt-3 text-3xl font-black tracking-[-0.03em] text-slate-900">
        {value}
      </h3>
      <p className="mt-2 text-sm text-slate-500">{helper}</p>
    </article>
  )
}

function OrderStatusBadge({ status }: { status: DemoAdminOrder["status"] }) {
  const styles: Record<DemoAdminOrder["status"], string> = {
    Novo: "border-orange-200 bg-orange-50 text-orange-700",
    "Em preparo": "border-amber-200 bg-amber-50 text-amber-700",
    "Saiu para entrega": "border-sky-200 bg-sky-50 text-sky-700",
    Concluído: "border-emerald-200 bg-emerald-50 text-emerald-700",
    Cancelado: "border-red-200 bg-red-50 text-red-700",
  }

  return (
    <span
      className={`inline-flex rounded-full border px-3 py-1 text-xs font-bold ${styles[status]}`}
    >
      {status}
    </span>
  )
}

export default function DashboardPage() {
  const [products, setProducts] = useState<DemoProduct[]>([])
  const [orders, setOrders] = useState<DemoAdminOrder[]>([])
  const [todayVisits, setTodayVisits] = useState(0)
  const [weekVisits, setWeekVisits] = useState<number[]>([])
  const [storeName, setStoreName] = useState("")
  const [storeMode, setStoreMode] = useState("")
  const [feedback, setFeedback] = useState("")

  useEffect(() => {
    const loadAll = () => {
      const visits = getDemoVisits()
      const store = getDemoStore()

      setProducts(getDemoProducts())
      setOrders(getDemoAdminOrders())
      setTodayVisits(visits.today)
      setWeekVisits(visits.week)
      setStoreName(store.nomeRestaurante)
      setStoreMode(store.modoLoja)
    }

    loadAll()

    const onProducts = () => setProducts(getDemoProducts())
    const onOrders = () => setOrders(getDemoAdminOrders())
    const onStore = () => {
      const store = getDemoStore()
      setStoreName(store.nomeRestaurante)
      setStoreMode(store.modoLoja)
    }
    const onStorage = () => loadAll()

    window.addEventListener(DEMO_PRODUCTS_UPDATED_EVENT, onProducts)
    window.addEventListener(DEMO_ADMIN_ORDERS_UPDATED_EVENT, onOrders)
    window.addEventListener(DEMO_STORE_UPDATED_EVENT, onStore)
    window.addEventListener("storage", onStorage)

    return () => {
      window.removeEventListener(DEMO_PRODUCTS_UPDATED_EVENT, onProducts)
      window.removeEventListener(DEMO_ADMIN_ORDERS_UPDATED_EVENT, onOrders)
      window.removeEventListener(DEMO_STORE_UPDATED_EVENT, onStore)
      window.removeEventListener("storage", onStorage)
    }
  }, [])

  useEffect(() => {
    if (!feedback) return
    const timer = setTimeout(() => setFeedback(""), 2600)
    return () => clearTimeout(timer)
  }, [feedback])

  const stats = useMemo(() => {
    const activeProducts = products.filter(
      (item) => item.status === "Ativo no cardápio"
    )

    const hiddenProducts = products.filter(
      (item) => item.status !== "Ativo no cardápio"
    )

    const featuredProducts = products.filter((item) => item.featured)

    const newOrders = orders.filter((item) => item.status === "Novo")
    const preparingOrders = orders.filter((item) => item.status === "Em preparo")
    const onRouteOrders = orders.filter(
      (item) => item.status === "Saiu para entrega"
    )
    const completedOrders = orders.filter((item) => item.status === "Concluído")
    const cancelledOrders = orders.filter((item) => item.status === "Cancelado")

    const totalRevenue = completedOrders.reduce(
      (acc, item) => acc + item.subtotal,
      0
    )

    const averageTicket =
      completedOrders.length > 0 ? totalRevenue / completedOrders.length : 0

    const conversionRate =
      todayVisits > 0 ? ((orders.length / todayVisits) * 100).toFixed(1) : "0.0"

    return {
      activeProducts: activeProducts.length,
      hiddenProducts: hiddenProducts.length,
      featuredProducts: featuredProducts.length,
      newOrders: newOrders.length,
      preparingOrders: preparingOrders.length,
      onRouteOrders: onRouteOrders.length,
      completedOrders: completedOrders.length,
      cancelledOrders: cancelledOrders.length,
      totalRevenue,
      averageTicket,
      conversionRate,
    }
  }, [products, orders, todayVisits])

  const recentOrders = useMemo(() => {
    return [...orders]
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
      .slice(0, 6)
  }, [orders])

  const bestProducts = useMemo(() => {
    return [...products]
      .sort((a, b) => (b.sales || 0) - (a.sales || 0))
      .slice(0, 5)
  }, [products])

  const peakVisits = useMemo(() => {
    if (!weekVisits.length) return 0
    return Math.max(...weekVisits)
  }, [weekVisits])

  const alerts = useMemo(() => {
    const items: { title: string; tone: string; description: string }[] = []

    if (stats.newOrders > 0) {
      items.push({
        title: `${stats.newOrders} pedido(s) novo(s)`,
        tone: "orange",
        description: "Existe pedido aguardando ação do restaurante.",
      })
    }

    if (stats.hiddenProducts > 0) {
      items.push({
        title: `${stats.hiddenProducts} produto(s) oculto(s)`,
        tone: "slate",
        description: "Itens fora do cardápio podem estar reduzindo a vitrine.",
      })
    }

    if (stats.featuredProducts === 0) {
      items.push({
        title: "Nenhum destaque ativo",
        tone: "amber",
        description: "Vale ativar itens estratégicos para aumentar conversão.",
      })
    }

    if (items.length === 0) {
      items.push({
        title: "Operação estável",
        tone: "emerald",
        description: "Tudo parece organizado no momento.",
      })
    }

    return items.slice(0, 3)
  }, [stats])

  function handleSeedOrder() {
    seedOneNewDemoOrder()
    setOrders(getDemoAdminOrders())
    setFeedback("Pedido teste gerado com sucesso.")
  }

  return (
    <div className="space-y-6 xl:space-y-8">
      <section className="rounded-[28px] bg-gradient-to-r from-slate-950 via-slate-900 to-slate-800 p-6 text-white shadow-[0_24px_80px_rgba(15,23,42,0.22)] xl:p-8">
        <div className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-orange-300">
              Visão geral
            </p>
            <h1 className="mt-3 text-3xl font-black tracking-[-0.04em] xl:text-5xl">
              Painel profissional do restaurante
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-white/70 xl:text-base">
              Tudo que for alterado aqui deve refletir na home, no cardápio e no
              fluxo de pedidos. Esse é o centro de controle da sua demonstração.
            </p>

            <div className="mt-4 flex flex-wrap gap-3">
              <p className="inline-flex rounded-full border border-white/10 bg-white/10 px-4 py-2 text-sm font-semibold text-white/90">
                Loja atual: {storeName || "Restaurante demo"}
              </p>

              <p className="inline-flex rounded-full border border-white/10 bg-white/10 px-4 py-2 text-sm font-semibold text-white/80">
                Modo da loja: {storeMode || "automatico"}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={handleSeedOrder}
              className="rounded-2xl bg-white px-4 py-3 text-sm font-bold text-slate-900 shadow-lg"
            >
              Gerar pedido teste
            </button>

            <Link
              href="/dashboard/pedidos"
              className="rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-sm font-semibold text-white"
            >
              Abrir pedidos
            </Link>
          </div>
        </div>
      </section>

      {feedback && (
        <div className="rounded-[22px] border border-emerald-200 bg-emerald-50 px-4 py-4 text-sm font-bold text-emerald-700">
          {feedback}
        </div>
      )}

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Produtos ativos"
          value={String(stats.activeProducts)}
          helper="Itens liberados no cardápio"
        />
        <StatCard
          label="Pedidos novos"
          value={String(stats.newOrders)}
          helper="Aguardando ação"
          tone="orange"
        />
        <StatCard
          label="Visitas hoje"
          value={formatNumber(todayVisits)}
          helper="Tráfego atual da página"
          tone="sky"
        />
        <StatCard
          label="Faturamento"
          value={formatCurrency(stats.totalRevenue)}
          helper="Somente pedidos concluídos"
          tone="emerald"
        />
      </section>

      <section className="grid gap-4 xl:grid-cols-3">
        <article className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-[0_14px_40px_rgba(15,23,42,0.06)]">
          <p className="text-sm font-semibold text-slate-500">
            Pedidos em andamento
          </p>

          <div className="mt-5 grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-orange-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-orange-600">
                Novos
              </p>
              <p className="mt-2 text-2xl font-black text-slate-900">
                {stats.newOrders}
              </p>
            </div>

            <div className="rounded-2xl bg-amber-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-amber-600">
                Preparo
              </p>
              <p className="mt-2 text-2xl font-black text-slate-900">
                {stats.preparingOrders}
              </p>
            </div>

            <div className="rounded-2xl bg-sky-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-sky-600">
                Entrega
              </p>
              <p className="mt-2 text-2xl font-black text-slate-900">
                {stats.onRouteOrders}
              </p>
            </div>

            <div className="rounded-2xl bg-emerald-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-emerald-600">
                Concluídos
              </p>
              <p className="mt-2 text-2xl font-black text-slate-900">
                {stats.completedOrders}
              </p>
            </div>
          </div>
        </article>

        <article className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-[0_14px_40px_rgba(15,23,42,0.06)]">
          <p className="text-sm font-semibold text-slate-500">Performance demo</p>
          <div className="mt-5 space-y-4">
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-400">
                Ticket médio
              </p>
              <h3 className="mt-2 text-3xl font-black tracking-[-0.03em] text-slate-900">
                {formatCurrency(stats.averageTicket)}
              </h3>
            </div>

            <div>
              <p className="text-xs uppercase tracking-wide text-slate-400">
                Conversão estimada
              </p>
              <h4 className="mt-2 text-2xl font-black text-slate-900">
                {stats.conversionRate}%
              </h4>
            </div>

            <div>
              <p className="text-xs uppercase tracking-wide text-slate-400">
                Pico semanal de visitas
              </p>
              <h4 className="mt-2 text-2xl font-black text-slate-900">
                {formatNumber(peakVisits)}
              </h4>
            </div>
          </div>
        </article>

        <article className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-[0_14px_40px_rgba(15,23,42,0.06)]">
          <p className="text-sm font-semibold text-slate-500">
            Produtos estratégicos
          </p>

          <div className="mt-5 space-y-3">
            <div className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3">
              <span className="text-sm font-semibold text-slate-600">
                Destaques ativos
              </span>
              <span className="text-lg font-black text-slate-900">
                {stats.featuredProducts}
              </span>
            </div>

            <div className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3">
              <span className="text-sm font-semibold text-slate-600">
                Produtos ocultos
              </span>
              <span className="text-lg font-black text-slate-900">
                {stats.hiddenProducts}
              </span>
            </div>

            <Link
              href="/dashboard/produtos"
              className="block rounded-2xl bg-gradient-to-r from-orange-500 to-red-500 px-4 py-3 text-center text-sm font-bold text-white"
            >
              Gerenciar produtos
            </Link>
          </div>
        </article>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
        <article className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-[0_14px_40px_rgba(15,23,42,0.06)]">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-slate-500">
                Pedidos recentes
              </p>
              <h3 className="mt-1 text-2xl font-black text-slate-900">
                Movimentação do painel
              </h3>
            </div>

            <Link
              href="/dashboard/pedidos"
              className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700"
            >
              Ver todos
            </Link>
          </div>

          <div className="mt-5 space-y-3">
            {recentOrders.length > 0 ? (
              recentOrders.map((order) => (
                <div
                  key={order.id}
                  className="rounded-[22px] border border-slate-200 bg-slate-50 px-4 py-4"
                >
                  <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-black text-slate-900">
                          {order.id}
                        </p>
                        <OrderStatusBadge status={order.status} />
                      </div>

                      <p className="mt-2 text-sm font-bold text-slate-800">
                        {order.customerName}
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        {order.customerAddress}
                      </p>
                      <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                        {order.items.length} item(ns) • {order.paymentMethod} •{" "}
                        {order.source} • {formatDateTime(order.createdAt)}
                      </p>
                    </div>

                    <div className="text-left md:text-right">
                      <p className="text-sm font-black text-slate-900">
                        {formatCurrency(order.subtotal)}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="rounded-[22px] border border-dashed border-slate-300 px-4 py-8 text-center text-slate-500">
                Nenhum pedido encontrado ainda.
              </div>
            )}
          </div>
        </article>

        <article className="space-y-4">
          <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-[0_14px_40px_rgba(15,23,42,0.06)]">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-slate-500">
                  Mais vendidos
                </p>
                <h3 className="mt-1 text-2xl font-black text-slate-900">
                  Produtos com força
                </h3>
              </div>

              <Link
                href="/dashboard/produtos"
                className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700"
              >
                Editar
              </Link>
            </div>

            <div className="mt-5 space-y-3">
              {bestProducts.length > 0 ? (
                bestProducts.map((product, index) => (
                  <div
                    key={product.id}
                    className="flex items-center gap-3 rounded-[22px] border border-slate-200 bg-slate-50 p-3"
                  >
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-r from-orange-500 to-red-500 text-sm font-black text-white">
                      {index + 1}
                    </div>

                    <img
                      src={product.image}
                      alt={product.name}
                      className="h-14 w-14 rounded-2xl object-cover"
                    />

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-slate-900">
                        {product.name}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {product.category} • {product.sales || 0} vendas
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="text-sm font-black text-slate-900">
                        {formatCurrency(product.price)}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="rounded-[22px] border border-dashed border-slate-300 px-4 py-8 text-center text-slate-500">
                  Nenhum produto encontrado.
                </div>
              )}
            </div>
          </div>

          <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-[0_14px_40px_rgba(15,23,42,0.06)]">
            <p className="text-sm font-semibold text-slate-500">Alertas rápidos</p>
            <h3 className="mt-1 text-2xl font-black text-slate-900">
              O que merece atenção
            </h3>

            <div className="mt-5 space-y-3">
              {alerts.map((alert) => (
                <div
                  key={alert.title}
                  className={`rounded-[20px] border px-4 py-4 ${
                    alert.tone === "orange"
                      ? "border-orange-200 bg-orange-50"
                      : alert.tone === "amber"
                        ? "border-amber-200 bg-amber-50"
                        : alert.tone === "emerald"
                          ? "border-emerald-200 bg-emerald-50"
                          : "border-slate-200 bg-slate-50"
                  }`}
                >
                  <p className="text-sm font-bold text-slate-900">
                    {alert.title}
                  </p>
                  <p className="mt-1 text-sm text-slate-600">
                    {alert.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </article>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Link
          href="/dashboard/configuracoes"
          className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-[0_14px_40px_rgba(15,23,42,0.06)] transition hover:-translate-y-0.5"
        >
          <p className="text-sm font-semibold text-slate-500">Configurações</p>
          <h3 className="mt-2 text-xl font-black text-slate-900">
            Ajustar identidade da loja
          </h3>
        </Link>

        <Link
          href="/dashboard/produtos"
          className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-[0_14px_40px_rgba(15,23,42,0.06)] transition hover:-translate-y-0.5"
        >
          <p className="text-sm font-semibold text-slate-500">Produtos</p>
          <h3 className="mt-2 text-xl font-black text-slate-900">
            Gerenciar vitrine do cardápio
          </h3>
        </Link>

        <Link
          href="/dashboard/pedidos"
          className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-[0_14px_40px_rgba(15,23,42,0.06)] transition hover:-translate-y-0.5"
        >
          <p className="text-sm font-semibold text-slate-500">Pedidos</p>
          <h3 className="mt-2 text-xl font-black text-slate-900">
            Acompanhar pedidos em andamento
          </h3>
        </Link>

        <Link
          href="/dashboard/relatorios"
          className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-[0_14px_40px_rgba(15,23,42,0.06)] transition hover:-translate-y-0.5"
        >
          <p className="text-sm font-semibold text-slate-500">Relatórios</p>
          <h3 className="mt-2 text-xl font-black text-slate-900">
            Ver visitas e desempenho
          </h3>
        </Link>
      </section>
    </div>
  )
}