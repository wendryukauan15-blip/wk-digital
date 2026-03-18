"use client"

import { useEffect, useMemo, useState } from "react"
import { getDemoProducts } from "@/lib/demo-products-storage"
import { getDemoStore } from "@/lib/demo-store-storage"
import {
  DEMO_ADMIN_ORDERS_UPDATED_EVENT,
  formatCurrency,
  formatDateTime,
  getDemoAdminOrders,
  getDemoVisits,
  type DemoAdminOrder,
} from "@/lib/demo-admin-storage"
import type { DemoProduct } from "@/lib/demo-products"

function formatNumber(value: number) {
  return value.toLocaleString("pt-BR")
}

function clampPercent(value: number) {
  return Math.max(0, Math.min(100, value))
}

function getCircleProgress(percent: number, radius = 54) {
  const normalized = clampPercent(percent)
  const circumference = 2 * Math.PI * radius
  const dashoffset = circumference - (normalized / 100) * circumference

  return {
    radius,
    circumference,
    dashoffset,
  }
}

function StatCard({
  label,
  value,
  helper,
  tone = "default",
  delay = 0,
}: {
  label: string
  value: string
  helper: string
  tone?: "default" | "orange" | "emerald" | "sky"
  delay?: number
}) {
  const toneMap = {
    default: {
      ring: "border-slate-200/80",
      bg: "from-white via-slate-50 to-slate-100/70",
      accent: "from-slate-700 to-slate-900",
      glow: "bg-slate-300/20",
      helper: "text-slate-500",
    },
    orange: {
      ring: "border-orange-200/80",
      bg: "from-orange-50 via-white to-red-50/70",
      accent: "from-orange-500 to-red-500",
      glow: "bg-orange-300/20",
      helper: "text-orange-700/80",
    },
    emerald: {
      ring: "border-emerald-200/80",
      bg: "from-emerald-50 via-white to-lime-50/70",
      accent: "from-emerald-500 to-green-500",
      glow: "bg-emerald-300/20",
      helper: "text-emerald-700/80",
    },
    sky: {
      ring: "border-sky-200/80",
      bg: "from-sky-50 via-white to-cyan-50/70",
      accent: "from-sky-500 to-cyan-500",
      glow: "bg-sky-300/20",
      helper: "text-sky-700/80",
    },
  }

  const current = toneMap[tone]

  return (
    <article
      className={`relative overflow-hidden rounded-[28px] border ${current.ring} bg-gradient-to-br ${current.bg} p-5 shadow-[0_16px_45px_rgba(15,23,42,0.06)] opacity-0 [animation:fadeUp_.55s_ease_forwards]`}
      style={{ animationDelay: `${delay}ms` }}
    >
      <div
        className={`absolute -right-8 -top-8 h-28 w-28 rounded-full blur-2xl ${current.glow}`}
      />
      <div className="relative">
        <div
          className={`inline-flex rounded-full bg-gradient-to-r px-3 py-1 text-[10px] font-black uppercase tracking-[0.2em] text-white ${current.accent}`}
        >
          Métrica
        </div>

        <p className="mt-4 text-sm font-semibold text-slate-500">{label}</p>

        <h3 className="mt-3 text-3xl font-black tracking-[-0.04em] text-slate-900">
          {value}
        </h3>

        <p className={`mt-2 text-sm ${current.helper}`}>{helper}</p>
      </div>
    </article>
  )
}

function RingCard({
  label,
  value,
  helper,
  percent,
  tone = "orange",
}: {
  label: string
  value: string
  helper: string
  percent: number
  tone?: "orange" | "emerald" | "sky"
}) {
  const safePercent = clampPercent(percent)
  const progress = getCircleProgress(safePercent)

  const tones = {
    orange: {
      stroke: "#f97316",
      glow: "from-orange-500 to-red-500",
      soft: "border-orange-200 bg-orange-50/70",
      helper: "text-orange-700/80",
    },
    emerald: {
      stroke: "#10b981",
      glow: "from-emerald-500 to-green-500",
      soft: "border-emerald-200 bg-emerald-50/70",
      helper: "text-emerald-700/80",
    },
    sky: {
      stroke: "#0ea5e9",
      glow: "from-sky-500 to-cyan-500",
      soft: "border-sky-200 bg-sky-50/70",
      helper: "text-sky-700/80",
    },
  }

  const current = tones[tone]

  return (
    <article
      className={`rounded-[28px] border ${current.soft} p-5 shadow-[0_16px_45px_rgba(15,23,42,0.06)]`}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-slate-500">{label}</p>
          <h3 className="mt-2 text-3xl font-black tracking-[-0.04em] text-slate-900">
            {value}
          </h3>
          <p className={`mt-2 text-sm ${current.helper}`}>{helper}</p>
        </div>

        <div className="relative flex h-[124px] w-[124px] items-center justify-center">
          <svg width="124" height="124" viewBox="0 0 124 124" className="-rotate-90">
            <circle
              cx="62"
              cy="62"
              r={progress.radius}
              stroke="rgba(148,163,184,0.18)"
              strokeWidth="10"
              fill="none"
            />
            <circle
              cx="62"
              cy="62"
              r={progress.radius}
              stroke={current.stroke}
              strokeWidth="10"
              strokeLinecap="round"
              fill="none"
              strokeDasharray={progress.circumference}
              strokeDashoffset={progress.dashoffset}
              className="transition-all duration-700"
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div
              className={`rounded-full bg-gradient-to-r px-3 py-1 text-[10px] font-black uppercase tracking-[0.18em] text-white ${current.glow}`}
            >
              indicador
            </div>
            <p className="mt-2 text-xl font-black text-slate-900">
              {safePercent.toFixed(0)}%
            </p>
          </div>
        </div>
      </div>
    </article>
  )
}

function StatusMiniCard({
  label,
  value,
  classes,
  delay = 0,
}: {
  label: string
  value: string
  classes: string
  delay?: number
}) {
  return (
    <div
      className={`rounded-[22px] border p-4 opacity-0 [animation:fadeUp_.55s_ease_forwards] ${classes}`}
      style={{ animationDelay: `${delay}ms` }}
    >
      <p className="text-xs font-semibold uppercase tracking-[0.22em]">{label}</p>
      <p className="mt-3 text-2xl font-black text-slate-900">{value}</p>
    </div>
  )
}

export default function DashboardRelatoriosPage() {
  const [orders, setOrders] = useState<DemoAdminOrder[]>([])
  const [products, setProducts] = useState<DemoProduct[]>([])
  const [todayVisits, setTodayVisits] = useState(0)
  const [weekVisits, setWeekVisits] = useState<number[]>([])
  const [storeName, setStoreName] = useState("")

  useEffect(() => {
    const loadAll = () => {
      const visits = getDemoVisits()
      setOrders(getDemoAdminOrders())
      setProducts(getDemoProducts())
      setTodayVisits(visits.today)
      setWeekVisits(visits.week)
      setStoreName(getDemoStore().nomeRestaurante)
    }

    loadAll()

    const sync = () => loadAll()

    window.addEventListener(DEMO_ADMIN_ORDERS_UPDATED_EVENT, sync)
    window.addEventListener("demo-products-updated", sync)
    window.addEventListener("demo-store-updated", sync)
    window.addEventListener("storage", sync)

    return () => {
      window.removeEventListener(DEMO_ADMIN_ORDERS_UPDATED_EVENT, sync)
      window.removeEventListener("demo-products-updated", sync)
      window.removeEventListener("demo-store-updated", sync)
      window.removeEventListener("storage", sync)
    }
  }, [])

  const stats = useMemo(() => {
    const completedOrders = orders.filter((item) => item.status === "Concluído")
    const newOrders = orders.filter((item) => item.status === "Novo")
    const preparingOrders = orders.filter((item) => item.status === "Em preparo")
    const onRouteOrders = orders.filter(
      (item) => item.status === "Saiu para entrega"
    )
    const cancelledOrders = orders.filter((item) => item.status === "Cancelado")

    const revenue = completedOrders.reduce(
      (acc, item) => acc + item.subtotal,
      0
    )

    const averageTicket =
      completedOrders.length > 0 ? revenue / completedOrders.length : 0

    const conversionRate =
      todayVisits > 0 ? (orders.length / todayVisits) * 100 : 0

    const completedRate =
      orders.length > 0 ? (completedOrders.length / orders.length) * 100 : 0

    const peakVisits = weekVisits.length ? Math.max(...weekVisits) : 0
    const weekTotalVisits = weekVisits.reduce((acc, item) => acc + item, 0)
    const weekAverageVisits =
      weekVisits.length > 0 ? Math.round(weekTotalVisits / weekVisits.length) : 0

    return {
      totalOrders: orders.length,
      completedOrders: completedOrders.length,
      newOrders: newOrders.length,
      preparingOrders: preparingOrders.length,
      onRouteOrders: onRouteOrders.length,
      cancelledOrders: cancelledOrders.length,
      revenue,
      averageTicket,
      conversionRate,
      completedRate,
      peakVisits,
      weekTotalVisits,
      weekAverageVisits,
    }
  }, [orders, todayVisits, weekVisits])

  const topProducts = useMemo(() => {
    return [...products]
      .sort((a, b) => (b.sales || 0) - (a.sales || 0))
      .slice(0, 6)
  }, [products])

  const recentCompletedOrders = useMemo(() => {
    return [...orders]
      .filter((item) => item.status === "Concluído")
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
      .slice(0, 6)
  }, [orders])

  const visitBars = useMemo(() => {
    const labels = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"]
    const safePeak = stats.peakVisits || 1

    return weekVisits.map((value, index) => ({
      label: labels[index] || `D${index + 1}`,
      value,
      height: Math.max(20, Math.round((value / safePeak) * 180)),
    }))
  }, [weekVisits, stats.peakVisits])

  const lineChart = useMemo(() => {
    const labels = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"]
    const safeData = weekVisits.length ? weekVisits : [0, 0, 0, 0, 0, 0, 0]
    const max = Math.max(...safeData, 1)
    const width = 640
    const height = 220
    const left = 18
    const right = 18
    const top = 18
    const bottom = 28

    const usableWidth = width - left - right
    const usableHeight = height - top - bottom

    const points = safeData.map((value, index) => {
      const x =
        left + (safeData.length === 1 ? usableWidth / 2 : (index * usableWidth) / (safeData.length - 1))
      const y = top + usableHeight - (value / max) * usableHeight
      return {
        x,
        y,
        value,
        label: labels[index] || `D${index + 1}`,
      }
    })

    const polyline = points.map((point) => `${point.x},${point.y}`).join(" ")
    const area = `${left},${height - bottom} ${polyline} ${width - right},${height - bottom}`

    return {
      width,
      height,
      points,
      polyline,
      area,
    }
  }, [weekVisits])

  return (
    <div className="space-y-6 xl:space-y-8">
      <style jsx global>{`
        @keyframes fadeUp {
          from {
            opacity: 0;
            transform: translateY(16px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>

      <section className="relative overflow-hidden rounded-[32px] bg-gradient-to-r from-slate-950 via-slate-900 to-slate-800 p-6 text-white shadow-[0_24px_80px_rgba(15,23,42,0.22)] xl:p-8">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(249,115,22,0.22),transparent_28%),radial-gradient(circle_at_bottom_left,rgba(14,165,233,0.18),transparent_24%)]" />
        <div className="relative flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-orange-300">
              Relatórios premium
            </p>

            <h1 className="mt-3 text-3xl font-black tracking-[-0.04em] xl:text-5xl">
              Números e desempenho da operação
            </h1>

            <p className="mt-3 max-w-3xl text-sm leading-7 text-white/70 xl:text-base">
              Um painel visual para acompanhar tráfego, pedidos, conversão,
              fechamento e os produtos que mais puxam resultado na demo.
            </p>

            <div className="mt-5 flex flex-wrap gap-3">
              <span className="inline-flex rounded-full border border-white/10 bg-white/10 px-4 py-2 text-sm font-semibold text-white/90">
                Loja atual: {storeName || "Restaurante demo"}
              </span>
              <span className="inline-flex rounded-full border border-orange-400/20 bg-orange-500/10 px-4 py-2 text-sm font-semibold text-orange-200">
                Conversão: {stats.conversionRate.toFixed(1)}%
              </span>
              <span className="inline-flex rounded-full border border-emerald-400/20 bg-emerald-500/10 px-4 py-2 text-sm font-semibold text-emerald-200">
                Concluídos: {stats.completedOrders}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 xl:min-w-[340px]">
            <div className="rounded-[24px] border border-white/10 bg-white/10 p-4 backdrop-blur-xl">
              <p className="text-xs uppercase tracking-[0.2em] text-white/50">
                pedidos
              </p>
              <p className="mt-2 text-3xl font-black">{stats.totalOrders}</p>
            </div>
            <div className="rounded-[24px] border border-white/10 bg-white/10 p-4 backdrop-blur-xl">
              <p className="text-xs uppercase tracking-[0.2em] text-white/50">
                faturamento
              </p>
              <p className="mt-2 text-3xl font-black">
                {formatCurrency(stats.revenue)}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Visitas hoje"
          value={formatNumber(todayVisits)}
          helper="Tráfego atual da página"
          tone="sky"
          delay={0}
        />
        <StatCard
          label="Pedidos totais"
          value={String(stats.totalOrders)}
          helper="Todos os pedidos registrados"
          tone="orange"
          delay={80}
        />
        <StatCard
          label="Faturamento"
          value={formatCurrency(stats.revenue)}
          helper="Somente concluídos"
          tone="emerald"
          delay={160}
        />
        <StatCard
          label="Ticket médio"
          value={formatCurrency(stats.averageTicket)}
          helper="Média por pedido concluído"
          tone="default"
          delay={240}
        />
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr_0.9fr]">
        <article className="rounded-[30px] border border-slate-200 bg-white p-6 shadow-[0_16px_45px_rgba(15,23,42,0.06)]">
          <p className="text-sm font-semibold text-slate-500">
            Status dos pedidos
          </p>
          <h2 className="mt-1 text-2xl font-black text-slate-900">
            Fluxo operacional
          </h2>

          <div className="mt-5 grid grid-cols-2 gap-3">
            <StatusMiniCard
              label="Novos"
              value={String(stats.newOrders)}
              classes="border-orange-200 bg-orange-50 text-orange-600"
              delay={0}
            />
            <StatusMiniCard
              label="Preparo"
              value={String(stats.preparingOrders)}
              classes="border-amber-200 bg-amber-50 text-amber-600"
              delay={70}
            />
            <StatusMiniCard
              label="Entrega"
              value={String(stats.onRouteOrders)}
              classes="border-sky-200 bg-sky-50 text-sky-600"
              delay={140}
            />
            <StatusMiniCard
              label="Cancelados"
              value={String(stats.cancelledOrders)}
              classes="border-red-200 bg-red-50 text-red-600"
              delay={210}
            />
          </div>
        </article>

        <RingCard
          label="Conversão estimada"
          value={`${stats.conversionRate.toFixed(1)}%`}
          helper="Pedidos em relação às visitas de hoje"
          percent={stats.conversionRate}
          tone="orange"
        />

        <RingCard
          label="Pedidos concluídos"
          value={String(stats.completedOrders)}
          helper="Percentual concluído sobre o total"
          percent={stats.completedRate}
          tone="emerald"
        />
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
        <article className="rounded-[30px] border border-slate-200 bg-white p-6 shadow-[0_16px_45px_rgba(15,23,42,0.06)]">
          <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-sm font-semibold text-slate-500">
                Visitas da semana
              </p>
              <h2 className="mt-1 text-2xl font-black text-slate-900">
                Gráfico de barras semanal
              </h2>
            </div>

            <div className="flex gap-2">
              <div className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-600">
                Total: {formatNumber(stats.weekTotalVisits)}
              </div>
              <div className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-600">
                Média: {formatNumber(stats.weekAverageVisits)}
              </div>
            </div>
          </div>

          <div className="mt-8">
            <div className="flex h-[230px] items-end justify-between gap-3">
              {visitBars.map((item, index) => (
                <div
                  key={item.label}
                  className="flex flex-1 flex-col items-center justify-end opacity-0 [animation:fadeUp_.55s_ease_forwards]"
                  style={{ animationDelay: `${index * 60}ms` }}
                >
                  <div className="mb-2 text-[11px] font-semibold text-slate-400">
                    {formatNumber(item.value)}
                  </div>
                  <div
                    className="w-full max-w-[72px] rounded-t-[20px] bg-gradient-to-t from-orange-500 via-orange-400 to-red-500 shadow-[0_10px_30px_rgba(249,115,22,0.22)] transition-all duration-500 hover:scale-y-[1.03]"
                    style={{ height: `${item.height}px` }}
                  />
                  <p className="mt-3 text-xs font-bold text-slate-700">
                    {item.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </article>

        <article className="rounded-[30px] border border-slate-200 bg-white p-6 shadow-[0_16px_45px_rgba(15,23,42,0.06)]">
          <div>
            <p className="text-sm font-semibold text-slate-500">
              Tendência semanal
            </p>
            <h2 className="mt-1 text-2xl font-black text-slate-900">
              Linha de tendência
            </h2>
          </div>

          <div className="mt-6 rounded-[24px] border border-slate-200 bg-slate-50 p-4">
            <svg
              viewBox={`0 0 ${lineChart.width} ${lineChart.height}`}
              className="h-[230px] w-full"
              preserveAspectRatio="none"
            >
              <defs>
                <linearGradient id="lineFillOrange" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="rgba(249,115,22,0.28)" />
                  <stop offset="100%" stopColor="rgba(249,115,22,0.02)" />
                </linearGradient>
                <linearGradient id="lineStrokeOrange" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#fb923c" />
                  <stop offset="100%" stopColor="#ef4444" />
                </linearGradient>
              </defs>

              {[0, 1, 2, 3].map((row) => {
                const y = 18 + ((220 - 18 - 28) / 3) * row
                return (
                  <line
                    key={row}
                    x1="18"
                    x2="622"
                    y1={y}
                    y2={y}
                    stroke="rgba(148,163,184,0.18)"
                    strokeDasharray="4 6"
                  />
                )
              })}

              <polygon points={lineChart.area} fill="url(#lineFillOrange)" />
              <polyline
                points={lineChart.polyline}
                fill="none"
                stroke="url(#lineStrokeOrange)"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {lineChart.points.map((point) => (
                <g key={point.label}>
                  <circle
                    cx={point.x}
                    cy={point.y}
                    r="6"
                    fill="#ffffff"
                    stroke="#f97316"
                    strokeWidth="3"
                  />
                </g>
              ))}
            </svg>

            <div className="mt-3 flex justify-between gap-2">
              {lineChart.points.map((point) => (
                <div key={point.label} className="flex-1 text-center">
                  <p className="text-[11px] font-bold text-slate-700">
                    {point.label}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500">
                    {formatNumber(point.value)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </article>
      </section>

      <section className="grid gap-4 xl:grid-cols-[0.95fr_1.05fr]">
        <article className="rounded-[30px] border border-slate-200 bg-white p-6 shadow-[0_16px_45px_rgba(15,23,42,0.06)]">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-slate-500">
                Produtos mais vendidos
              </p>
              <h2 className="mt-1 text-2xl font-black text-slate-900">
                Ranking visual dos produtos
              </h2>
            </div>

            <div className="rounded-full border border-orange-200 bg-orange-50 px-3 py-1.5 text-xs font-bold text-orange-700">
              Top 6
            </div>
          </div>

          <div className="mt-5 space-y-3">
            {topProducts.length > 0 ? (
              topProducts.map((product, index) => {
                const sales = product.sales || 0
                const maxSales = topProducts[0]?.sales || 1
                const fill = maxSales > 0 ? (sales / maxSales) * 100 : 0

                return (
                  <div
                    key={product.id}
                    className="rounded-[24px] border border-slate-200 bg-slate-50 p-3"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-r from-orange-500 to-red-500 text-sm font-black text-white shadow-[0_10px_28px_rgba(249,115,22,0.24)]">
                        {index + 1}
                      </div>

                      <img
                        src={product.image}
                        alt={product.name}
                        className="h-14 w-14 rounded-2xl object-cover"
                      />

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="truncate text-sm font-bold text-slate-900">
                              {product.name}
                            </p>
                            <p className="mt-1 text-xs text-slate-500">
                              {product.category} • {sales} vendas
                            </p>
                          </div>

                          <div className="shrink-0 text-right">
                            <p className="text-sm font-black text-slate-900">
                              {formatCurrency(product.price)}
                            </p>
                          </div>
                        </div>

                        <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-slate-200">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-orange-500 to-red-500 transition-all duration-500"
                            style={{ width: `${Math.max(fill, 6)}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })
            ) : (
              <div className="rounded-[22px] border border-dashed border-slate-300 px-4 py-8 text-center text-slate-500">
                Nenhum produto encontrado.
              </div>
            )}
          </div>
        </article>

        <article className="rounded-[30px] border border-slate-200 bg-white p-6 shadow-[0_16px_45px_rgba(15,23,42,0.06)]">
          <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-sm font-semibold text-slate-500">
                Conversão e volume
              </p>
              <h2 className="mt-1 text-2xl font-black text-slate-900">
                Leitura comercial
              </h2>
            </div>

            <div className="rounded-full border border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-bold text-sky-700">
              Pico: {formatNumber(stats.peakVisits)}
            </div>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <div className="rounded-[24px] bg-slate-50 p-4">
              <p className="text-xs uppercase tracking-[0.22em] text-slate-400">
                Conversão
              </p>
              <p className="mt-2 text-3xl font-black text-slate-900">
                {stats.conversionRate.toFixed(1)}%
              </p>
            </div>

            <div className="rounded-[24px] bg-slate-50 p-4">
              <p className="text-xs uppercase tracking-[0.22em] text-slate-400">
                Visitas semanais
              </p>
              <p className="mt-2 text-3xl font-black text-slate-900">
                {formatNumber(stats.weekTotalVisits)}
              </p>
            </div>

            <div className="rounded-[24px] bg-slate-50 p-4">
              <p className="text-xs uppercase tracking-[0.22em] text-slate-400">
                Média diária
              </p>
              <p className="mt-2 text-3xl font-black text-slate-900">
                {formatNumber(stats.weekAverageVisits)}
              </p>
            </div>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-[24px] border border-emerald-200 bg-emerald-50 p-4">
              <p className="text-xs uppercase tracking-[0.22em] text-emerald-600">
                Pedidos concluídos
              </p>
              <p className="mt-2 text-3xl font-black text-slate-900">
                {stats.completedOrders}
              </p>
            </div>

            <div className="rounded-[24px] border border-orange-200 bg-orange-50 p-4">
              <p className="text-xs uppercase tracking-[0.22em] text-orange-600">
                Receita gerada
              </p>
              <p className="mt-2 text-3xl font-black text-slate-900">
                {formatCurrency(stats.revenue)}
              </p>
            </div>
          </div>
        </article>
      </section>

      <section className="rounded-[30px] border border-slate-200 bg-white p-6 shadow-[0_16px_45px_rgba(15,23,42,0.06)]">
        <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-semibold text-slate-500">
              Pedidos concluídos recentes
            </p>
            <h2 className="mt-1 text-2xl font-black text-slate-900">
              Histórico de fechamento
            </h2>
          </div>

          <div className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
            {stats.completedOrders} concluídos
          </div>
        </div>

        <div className="mt-5 space-y-3">
          {recentCompletedOrders.length > 0 ? (
            recentCompletedOrders.map((order, index) => (
              <div
                key={order.id}
                className="rounded-[24px] border border-slate-200 bg-gradient-to-r from-white to-slate-50 px-4 py-4 opacity-0 shadow-[0_10px_30px_rgba(15,23,42,0.04)] [animation:fadeUp_.55s_ease_forwards]"
                style={{ animationDelay: `${index * 70}ms` }}
              >
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-r from-emerald-500 to-green-500 text-sm font-black text-white shadow-[0_10px_28px_rgba(16,185,129,0.24)]">
                      ✓
                    </div>

                    <div>
                      <p className="text-sm font-black text-slate-900">
                        {order.id} • {order.customerName}
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        {order.customerAddress}
                      </p>
                      <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                        {order.items.length} item(ns) • {order.paymentMethod} •{" "}
                        {order.source}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        {formatDateTime(order.createdAt)}
                      </p>
                    </div>
                  </div>

                  <div className="text-left md:text-right">
                    <span className="inline-flex rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                      Concluído
                    </span>
                    <p className="mt-2 text-lg font-black text-slate-900">
                      {formatCurrency(order.subtotal)}
                    </p>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="rounded-[22px] border border-dashed border-slate-300 px-4 py-8 text-center text-slate-500">
              Nenhum pedido concluído ainda.
            </div>
          )}
        </div>
      </section>
    </div>
  )
}