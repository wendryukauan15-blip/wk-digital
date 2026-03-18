"use client"

import { useEffect, useMemo, useState } from "react"
import type {
  DemoStoreHour,
  DemoStoreSettings,
  DemoThemePreset,
} from "@/lib/demo-store"
import { DEMO_THEME_PRESETS } from "@/lib/demo-store"
import {
  DEMO_STORE_UPDATED_EVENT,
  applyThemePresetToStore,
  getDemoStore,
  resetDemoStore,
  saveDemoStore,
} from "@/lib/demo-store-storage"

type ToastType = "success" | "error"

const modeOptions: DemoStoreSettings["modoLoja"][] = [
  "automatico",
  "aberto",
  "fechado",
]

const dayOrder = [
  "Domingo",
  "Segunda",
  "Terça",
  "Quarta",
  "Quinta",
  "Sexta",
  "Sábado",
]

const themeLabels: Record<DemoThemePreset, string> = {
  delivery: "Delivery Laranja",
  pizzaria: "Pizzaria Vermelha",
  natural: "Natural Verde",
  premium: "Premium Black",
  moderno: "Modern Blue",
}

function StatCard({
  label,
  value,
  helper,
}: {
  label: string
  value: string
  helper: string
}) {
  return (
    <article className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-[0_14px_40px_rgba(15,23,42,0.06)]">
      <p className="text-sm font-semibold text-slate-500">{label}</p>
      <h3 className="mt-3 text-3xl font-black tracking-[-0.03em] text-slate-900">
        {value}
      </h3>
      <p className="mt-2 text-sm text-slate-500">{helper}</p>
    </article>
  )
}

function ToggleCard({
  title,
  description,
  checked,
  onChange,
}: {
  title: string
  description: string
  checked: boolean
  onChange: (checked: boolean) => void
}) {
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-[20px] border border-slate-200 bg-slate-50 px-4 py-4">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-1"
      />
      <div>
        <p className="text-sm font-bold text-slate-900">{title}</p>
        <p className="mt-1 text-sm leading-6 text-slate-500">{description}</p>
      </div>
    </label>
  )
}

function ThemePresetCard({
  preset,
  active,
  onClick,
}: {
  preset: DemoThemePreset
  active: boolean
  onClick: () => void
}) {
  const colors = DEMO_THEME_PRESETS[preset]

  return (
    <button
      onClick={onClick}
      type="button"
      className={`overflow-hidden rounded-[22px] border text-left transition ${
        active
          ? "border-orange-300 ring-2 ring-orange-200"
          : "border-slate-200 hover:border-slate-300"
      }`}
    >
      <div
        className="h-24 w-full"
        style={{
          background: `linear-gradient(135deg, ${colors.primary}, ${colors.secondary})`,
        }}
      />

      <div className="bg-white p-4">
        <p className="text-sm font-black text-slate-900">
          {themeLabels[preset]}
        </p>

        <div className="mt-3 flex gap-2">
          {Object.values(colors)
            .slice(0, 5)
            .map((color, index) => (
              <span
                key={`${preset}-${index}`}
                className="h-6 w-6 rounded-full border border-slate-200"
                style={{ backgroundColor: color }}
              />
            ))}
        </div>
      </div>
    </button>
  )
}

function normalizePhone(value: string) {
  return value.replace(/\D/g, "")
}

function buildWhatsAppLink(phone: string, message: string) {
  return `https://wa.me/${normalizePhone(phone)}?text=${encodeURIComponent(
    message || "Olá! Vim pelo site e quero fazer um pedido."
  )}`
}

function formatMoney(value: number) {
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  })
}

export default function DashboardConfiguracoesPage() {
  const [store, setStore] = useState<DemoStoreSettings | null>(null)
  const [toast, setToast] = useState<{
    type: ToastType
    message: string
  } | null>(null)

  useEffect(() => {
    const load = () => setStore(getDemoStore())
    load()

    const sync = () => load()
    window.addEventListener(DEMO_STORE_UPDATED_EVENT, sync)

    return () => {
      window.removeEventListener(DEMO_STORE_UPDATED_EVENT, sync)
    }
  }, [])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), 2600)
    return () => clearTimeout(timer)
  }, [toast])

  const stats = useMemo(() => {
    if (!store) {
      return {
        diasAtivos: 0,
        blocosAtivos: 0,
        canaisAtivos: 0,
        modo: "automatico",
      }
    }

    const diasAtivos = store.horarios.filter((item) => item.enabled).length
    const blocosAtivos =
      Number(store.mostrarMapa) +
      Number(store.mostrarAvaliacoes) +
      Number(store.mostrarDestaques)

    const canaisAtivos =
      Number(store.deliveryAtivo) + Number(store.retiradaAtiva)

    return {
      diasAtivos,
      blocosAtivos,
      canaisAtivos,
      modo: store.modoLoja,
    }
  }, [store])

  function showToast(message: string, type: ToastType = "success") {
    setToast({ message, type })
  }

  function setStoreValue<K extends keyof DemoStoreSettings>(
    key: K,
    value: DemoStoreSettings[K]
  ) {
    setStore((prev) => (prev ? { ...prev, [key]: value } : prev))
  }

  function setThemeColor(key: string, value: string) {
    setStore((prev) => {
      if (!prev) return prev

      return {
        ...prev,
        themeColors: {
          ...(prev.themeColors || {}),
          [key]: value,
        },
        corPrimaria: key === "primary" ? value : prev.corPrimaria,
      }
    })
  }

  function updateHour(index: number, updates: Partial<DemoStoreHour>) {
    setStore((prev) => {
      if (!prev) return prev

      const nextHours = prev.horarios.map((item, currentIndex) =>
        currentIndex === index ? { ...item, ...updates } : item
      )

      return {
        ...prev,
        horarios: nextHours,
      }
    })
  }

  function handleApplyPreset(preset: DemoThemePreset) {
    if (!store) return
    const next = applyThemePresetToStore(store, preset)
    setStore(next)
    saveDemoStore(next)
    showToast(`Tema "${themeLabels[preset]}" aplicado.`)
  }

  function handleSave() {
    if (!store) return

    if (!store.nomeRestaurante.trim()) {
      showToast("Informe o nome do restaurante.", "error")
      return
    }

    if (!store.subtitulo.trim()) {
      showToast("Informe o subtítulo da loja.", "error")
      return
    }

    if (!store.whatsapp.trim()) {
      showToast("Informe o WhatsApp.", "error")
      return
    }

    if (!store.logo.trim()) {
      showToast("Informe a logo.", "error")
      return
    }

    if (!store.bannerPrincipal.trim()) {
      showToast("Informe a imagem do banner principal.", "error")
      return
    }

    saveDemoStore(store)
    showToast("Configurações salvas com sucesso.")
  }

  function handleReset() {
    const confirmed = window.confirm(
      "Deseja restaurar as configurações demo originais?"
    )

    if (!confirmed) return

    const next = resetDemoStore()
    setStore(next)
    showToast("Configurações demo restauradas.")
  }

  if (!store) {
    return (
      <div className="rounded-[28px] border border-slate-200 bg-white p-8">
        <p className="text-sm font-semibold text-slate-500">
          Carregando configurações...
        </p>
      </div>
    )
  }

  const safeThemeColors = store.themeColors || {
    primary: "#f97316",
    secondary: "#ef4444",
    accent: "#fb923c",
    background: "#050816",
    surface: "#0c1020",
    card: "#0b1220",
    textPrimary: "#ffffff",
    textSecondary: "rgba(255,255,255,0.72)",
    badge: "#f97316",
    whatsapp: "#22c55e",
  }

  const sortedHours = [...store.horarios].sort(
    (a, b) => dayOrder.indexOf(a.day) - dayOrder.indexOf(b.day)
  )

  return (
    <div className="space-y-6 xl:space-y-8">
      {toast && (
        <div className="fixed right-4 top-4 z-[100]">
          <div
            className={`rounded-2xl border px-4 py-3 text-sm font-bold shadow-[0_20px_50px_rgba(15,23,42,0.15)] ${
              toast.type === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                : "border-red-200 bg-red-50 text-red-700"
            }`}
          >
            {toast.message}
          </div>
        </div>
      )}

      <section className="rounded-[30px] bg-gradient-to-r from-slate-950 via-slate-900 to-slate-800 p-6 text-white shadow-[0_24px_80px_rgba(15,23,42,0.22)] xl:p-8">
        <div className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-orange-300">
              Configurações
            </p>
            <h1 className="mt-3 text-3xl font-black tracking-[-0.04em] xl:text-5xl">
              Controle total da loja
            </h1>
            <p className="mt-3 max-w-3xl text-sm leading-7 text-white/70 xl:text-base">
              Temas prontos + personalização avançada para o dono deixar o site
              com a cara da marca.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={handleSave}
              className="rounded-2xl bg-white px-4 py-3 text-sm font-bold text-slate-900 shadow-lg"
            >
              Salvar configurações
            </button>

            <button
              onClick={handleReset}
              className="rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-sm font-semibold text-white"
            >
              Restaurar demo
            </button>
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Dias ativos"
          value={String(stats.diasAtivos)}
          helper="Dias com atendimento ligado"
        />
        <StatCard
          label="Blocos ativos"
          value={String(stats.blocosAtivos)}
          helper="Mapa, avaliações e destaques"
        />
        <StatCard
          label="Canais ativos"
          value={String(stats.canaisAtivos)}
          helper="Delivery e retirada"
        />
        <StatCard
          label="Modo da loja"
          value={stats.modo}
          helper="Automático, aberto ou fechado"
        />
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.1fr_1.3fr]">
        <article className="space-y-6">
          <div className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-[0_14px_40px_rgba(15,23,42,0.06)] xl:p-6">
            <p className="text-sm font-semibold text-slate-500">Temas prontos</p>
            <h2 className="mt-1 text-2xl font-black text-slate-900">
              Aplicar com um clique
            </h2>

            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {(Object.keys(DEMO_THEME_PRESETS) as DemoThemePreset[]).map(
                (preset) => (
                  <ThemePresetCard
                    key={preset}
                    preset={preset}
                    active={store.themePreset === preset}
                    onClick={() => handleApplyPreset(preset)}
                  />
                )
              )}
            </div>
          </div>

          <div className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-[0_14px_40px_rgba(15,23,42,0.06)] xl:p-6">
            <p className="text-sm font-semibold text-slate-500">
              Identidade visual
            </p>
            <h2 className="mt-1 text-2xl font-black text-slate-900">
              Nome, banner e textos
            </h2>

            <div className="mt-5 space-y-4">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Nome do restaurante
                </label>
                <input
                  value={store.nomeRestaurante}
                  onChange={(e) =>
                    setStoreValue("nomeRestaurante", e.target.value)
                  }
                  className="w-full rounded-[18px] border border-slate-200 px-4 py-3 text-sm outline-none focus:border-orange-400"
                  placeholder="Ex: Sabor Premium"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Subtítulo
                </label>
                <input
                  value={store.subtitulo}
                  onChange={(e) => setStoreValue("subtitulo", e.target.value)}
                  className="w-full rounded-[18px] border border-slate-200 px-4 py-3 text-sm outline-none focus:border-orange-400"
                  placeholder="Ex: Cardápio digital premium"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  URL da logo
                </label>
                <input
                  value={store.logo}
                  onChange={(e) => setStoreValue("logo", e.target.value)}
                  className="w-full rounded-[18px] border border-slate-200 px-4 py-3 text-sm outline-none focus:border-orange-400"
                  placeholder="/logo-wk.png"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  URL do banner principal
                </label>
                <input
                  value={store.bannerPrincipal}
                  onChange={(e) =>
                    setStoreValue("bannerPrincipal", e.target.value)
                  }
                  className="w-full rounded-[18px] border border-slate-200 px-4 py-3 text-sm outline-none focus:border-orange-400"
                  placeholder="https://..."
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Texto principal da home
                </label>
                <textarea
                  value={store.textoPrincipalHome}
                  onChange={(e) =>
                    setStoreValue("textoPrincipalHome", e.target.value)
                  }
                  rows={4}
                  className="w-full resize-none rounded-[18px] border border-slate-200 px-4 py-3 text-sm outline-none focus:border-orange-400"
                  placeholder="Texto principal da home"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Aviso da loja
                </label>
                <textarea
                  value={store.avisoLoja}
                  onChange={(e) => setStoreValue("avisoLoja", e.target.value)}
                  rows={3}
                  className="w-full resize-none rounded-[18px] border border-slate-200 px-4 py-3 text-sm outline-none focus:border-orange-400"
                  placeholder="Ex: Hoje com combos especiais e entrega rápida."
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Cor primária
                </label>

                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={store.corPrimaria}
                    onChange={(e) => setStoreValue("corPrimaria", e.target.value)}
                    className="h-12 w-16 rounded-xl border border-slate-200 bg-white"
                  />
                  <input
                    value={store.corPrimaria}
                    onChange={(e) => setStoreValue("corPrimaria", e.target.value)}
                    className="flex-1 rounded-[18px] border border-slate-200 px-4 py-3 text-sm outline-none focus:border-orange-400"
                    placeholder="#f97316"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-[0_14px_40px_rgba(15,23,42,0.06)] xl:p-6">
            <p className="text-sm font-semibold text-slate-500">Cores manuais</p>
            <h2 className="mt-1 text-2xl font-black text-slate-900">
              Personalização avançada
            </h2>

            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {(Object.keys(safeThemeColors) as Array<
                keyof typeof safeThemeColors
              >).map((key) => (
                <div key={key}>
                  <label className="mb-2 block text-sm font-semibold text-slate-700 capitalize">
                    {key}
                  </label>

                  <div className="flex items-center gap-3">
                    <input
                      type="color"
                      value={
                        typeof safeThemeColors[key] === "string" &&
                        String(safeThemeColors[key]).startsWith("#")
                          ? String(safeThemeColors[key])
                          : "#ffffff"
                      }
                      onChange={(e) => setThemeColor(key, e.target.value)}
                      className="h-12 w-16 rounded-xl border border-slate-200 bg-white"
                    />

                    <input
                      value={String(safeThemeColors[key] ?? "")}
                      onChange={(e) => setThemeColor(key, e.target.value)}
                      className="flex-1 rounded-[18px] border border-slate-200 px-4 py-3 text-sm text-slate-900 outline-none focus:border-orange-400"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </article>

        <article className="space-y-6">
          <div className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-[0_14px_40px_rgba(15,23,42,0.06)] xl:p-6">
            <p className="text-sm font-semibold text-slate-500">
              Contato e operação
            </p>
            <h2 className="mt-1 text-2xl font-black text-slate-900">
              WhatsApp, entrega e mapa
            </h2>

            <div className="mt-5 space-y-4">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  WhatsApp
                </label>
                <input
                  value={store.whatsapp}
                  onChange={(e) => setStoreValue("whatsapp", e.target.value)}
                  className="w-full rounded-[18px] border border-slate-200 px-4 py-3 text-sm outline-none focus:border-orange-400"
                  placeholder="5545999999999"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Instagram
                </label>
                <input
                  value={store.instagram}
                  onChange={(e) => setStoreValue("instagram", e.target.value)}
                  className="w-full rounded-[18px] border border-slate-200 px-4 py-3 text-sm outline-none focus:border-orange-400"
                  placeholder="@sualoja"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Endereço
                </label>
                <input
                  value={store.endereco}
                  onChange={(e) => setStoreValue("endereco", e.target.value)}
                  className="w-full rounded-[18px] border border-slate-200 px-4 py-3 text-sm outline-none focus:border-orange-400"
                  placeholder="Rua Principal, 123 - Centro"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Bairro / Cidade
                </label>
                <input
                  value={store.bairroCidade}
                  onChange={(e) =>
                    setStoreValue("bairroCidade", e.target.value)
                  }
                  className="w-full rounded-[18px] border border-slate-200 px-4 py-3 text-sm outline-none focus:border-orange-400"
                  placeholder="Paranaguá - PR"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Mensagem padrão do WhatsApp
                </label>
                <textarea
                  value={store.mensagemPadraoWhatsapp}
                  onChange={(e) =>
                    setStoreValue("mensagemPadraoWhatsapp", e.target.value)
                  }
                  rows={3}
                  className="w-full resize-none rounded-[18px] border border-slate-200 px-4 py-3 text-sm outline-none focus:border-orange-400"
                  placeholder="Olá! Vim pelo site e quero fazer um pedido."
                />
              </div>

              <div className="rounded-[22px] border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">
                  Prévia do botão
                </p>

                <a
                  href={buildWhatsAppLink(
                    store.whatsapp,
                    store.mensagemPadraoWhatsapp
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-flex rounded-[18px] bg-gradient-to-r from-green-500 to-emerald-500 px-4 py-3 text-sm font-bold text-white"
                >
                  Abrir WhatsApp
                </a>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Taxa de entrega
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={store.taxaEntrega}
                    onChange={(e) =>
                      setStoreValue("taxaEntrega", Number(e.target.value))
                    }
                    className="w-full rounded-[18px] border border-slate-200 px-4 py-3 text-sm outline-none focus:border-orange-400"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Pedido mínimo
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={store.pedidoMinimo}
                    onChange={(e) =>
                      setStoreValue("pedidoMinimo", Number(e.target.value))
                    }
                    className="w-full rounded-[18px] border border-slate-200 px-4 py-3 text-sm outline-none focus:border-orange-400"
                  />
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Tempo médio de entrega
                  </label>
                  <input
                    value={store.tempoMedioEntrega}
                    onChange={(e) =>
                      setStoreValue("tempoMedioEntrega", e.target.value)
                    }
                    className="w-full rounded-[18px] border border-slate-200 px-4 py-3 text-sm outline-none focus:border-orange-400"
                    placeholder="35-50 min"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Frete grátis acima de
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={store.taxaGratisAcimaDe}
                    onChange={(e) =>
                      setStoreValue("taxaGratisAcimaDe", Number(e.target.value))
                    }
                    className="w-full rounded-[18px] border border-slate-200 px-4 py-3 text-sm outline-none focus:border-orange-400"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Modo da loja
                </label>
                <select
                  value={store.modoLoja}
                  onChange={(e) =>
                    setStoreValue(
                      "modoLoja",
                      e.target.value as DemoStoreSettings["modoLoja"]
                    )
                  }
                  className="w-full rounded-[18px] border border-slate-200 px-4 py-3 text-sm outline-none focus:border-orange-400"
                >
                  {modeOptions.map((mode) => (
                    <option key={mode} value={mode}>
                      {mode}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Link do mapa
                </label>
                <input
                  value={store.mapsLink}
                  onChange={(e) => setStoreValue("mapsLink", e.target.value)}
                  className="w-full rounded-[18px] border border-slate-200 px-4 py-3 text-sm outline-none focus:border-orange-400"
                  placeholder="https://www.google.com/maps/..."
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Embed do mapa
                </label>
                <textarea
                  value={store.mapsEmbed}
                  onChange={(e) => setStoreValue("mapsEmbed", e.target.value)}
                  rows={4}
                  className="w-full resize-none rounded-[18px] border border-slate-200 px-4 py-3 text-sm outline-none focus:border-orange-400"
                  placeholder="https://www.google.com/maps?q=..."
                />
              </div>

              <div className="grid gap-3">
                <ToggleCard
                  title="Delivery ativo"
                  description="Permite pedidos com entrega."
                  checked={store.deliveryAtivo}
                  onChange={(value) => setStoreValue("deliveryAtivo", value)}
                />

                <ToggleCard
                  title="Retirada ativa"
                  description="Permite retirada no local."
                  checked={store.retiradaAtiva}
                  onChange={(value) => setStoreValue("retiradaAtiva", value)}
                />

                <ToggleCard
                  title="Mostrar mapa"
                  description="Exibe o bloco de localização na home."
                  checked={store.mostrarMapa}
                  onChange={(value) => setStoreValue("mostrarMapa", value)}
                />

                <ToggleCard
                  title="Mostrar avaliações"
                  description="Exibe a área de prova social e depoimentos."
                  checked={store.mostrarAvaliacoes}
                  onChange={(value) =>
                    setStoreValue("mostrarAvaliacoes", value)
                  }
                />

                <ToggleCard
                  title="Mostrar destaques"
                  description="Exibe os produtos em destaque e bloco especial."
                  checked={store.mostrarDestaques}
                  onChange={(value) =>
                    setStoreValue("mostrarDestaques", value)
                  }
                />
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                <div className="rounded-[20px] border border-slate-200 bg-slate-50 px-4 py-4">
                  <p className="text-xs uppercase tracking-[0.22em] text-slate-400">
                    Taxa entrega
                  </p>
                  <p className="mt-2 text-lg font-black text-slate-900">
                    {formatMoney(store.taxaEntrega)}
                  </p>
                </div>

                <div className="rounded-[20px] border border-slate-200 bg-slate-50 px-4 py-4">
                  <p className="text-xs uppercase tracking-[0.22em] text-slate-400">
                    Pedido mínimo
                  </p>
                  <p className="mt-2 text-lg font-black text-slate-900">
                    {formatMoney(store.pedidoMinimo)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-[0_14px_40px_rgba(15,23,42,0.06)] xl:p-6">
            <p className="text-sm font-semibold text-slate-500">
              Horários de funcionamento
            </p>
            <h2 className="mt-1 text-2xl font-black text-slate-900">
              Controle por dia da semana
            </h2>

            <div className="mt-5 space-y-3">
              {sortedHours.map((item) => {
                const currentIndex = store.horarios.findIndex(
                  (hour) => hour.day === item.day
                )

                return (
                  <div
                    key={item.day}
                    className="rounded-[22px] border border-slate-200 bg-slate-50 p-4"
                  >
                    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                      <div className="min-w-[110px]">
                        <p className="text-sm font-bold text-slate-900">
                          {item.day}
                        </p>
                      </div>

                      <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                        <input
                          type="checkbox"
                          checked={item.enabled}
                          onChange={(e) =>
                            updateHour(currentIndex, {
                              enabled: e.target.checked,
                            })
                          }
                        />
                        Aberto
                      </label>

                      <div className="grid flex-1 gap-3 md:grid-cols-2">
                        <input
                          type="time"
                          value={item.open}
                          onChange={(e) =>
                            updateHour(currentIndex, { open: e.target.value })
                          }
                          disabled={!item.enabled}
                          className="rounded-[16px] border border-slate-200 bg-white px-4 py-3 text-sm outline-none disabled:cursor-not-allowed disabled:opacity-60"
                        />

                        <input
                          type="time"
                          value={item.close}
                          onChange={(e) =>
                            updateHour(currentIndex, { close: e.target.value })
                          }
                          disabled={!item.enabled}
                          className="rounded-[16px] border border-slate-200 bg-white px-4 py-3 text-sm outline-none disabled:cursor-not-allowed disabled:opacity-60"
                        />
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-[0_14px_40px_rgba(15,23,42,0.06)] xl:p-6">
            <p className="text-sm font-semibold text-slate-500">Prévia rápida</p>
            <h2 className="mt-1 text-2xl font-black text-slate-900">
              Como a loja está ficando
            </h2>

            <div className="mt-5 overflow-hidden rounded-[28px] border border-slate-200">
              <div
                className="p-5"
                style={{
                  background: `linear-gradient(180deg, ${safeThemeColors.surface} 0%, ${safeThemeColors.background} 100%)`,
                }}
              >
                <div
                  className="rounded-[24px] p-4"
                  style={{ backgroundColor: safeThemeColors.card }}
                >
                  <p
                    className="text-2xl font-black"
                    style={{ color: safeThemeColors.textPrimary }}
                  >
                    {store.nomeRestaurante}
                  </p>

                  <p
                    className="mt-1 text-sm"
                    style={{ color: safeThemeColors.textSecondary }}
                  >
                    {store.subtitulo}
                  </p>

                  <p
                    className="mt-3 inline-flex rounded-full border px-3 py-1 text-xs font-semibold"
                    style={{
                      backgroundColor: `${safeThemeColors.badge}22`,
                      borderColor: `${safeThemeColors.badge}55`,
                      color: safeThemeColors.textPrimary,
                    }}
                  >
                    {store.avisoLoja}
                  </p>

                  <div className="mt-4 flex gap-3">
                    <button
                      type="button"
                      className="rounded-[16px] px-4 py-3 text-sm font-bold text-white"
                      style={{
                        background: `linear-gradient(90deg, ${safeThemeColors.primary}, ${safeThemeColors.secondary})`,
                      }}
                    >
                      Ver cardápio
                    </button>

                    <a
                      href={buildWhatsAppLink(
                        store.whatsapp,
                        store.mensagemPadraoWhatsapp
                      )}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-[16px] px-4 py-3 text-sm font-bold text-white"
                      style={{ backgroundColor: safeThemeColors.whatsapp }}
                    >
                      WhatsApp
                    </a>
                  </div>

                  <div className="mt-4 grid gap-3 md:grid-cols-2">
                    <div className="rounded-[18px] border border-white/10 bg-white/5 px-4 py-3">
                      <p className="text-xs uppercase tracking-[0.24em] text-white/50">
                        Delivery
                      </p>
                      <p className="mt-2 text-sm font-bold text-white">
                        {store.deliveryAtivo ? "Ativo" : "Desativado"}
                      </p>
                    </div>

                    <div className="rounded-[18px] border border-white/10 bg-white/5 px-4 py-3">
                      <p className="text-xs uppercase tracking-[0.24em] text-white/50">
                        Retirada
                      </p>
                      <p className="mt-2 text-sm font-bold text-white">
                        {store.retiradaAtiva ? "Ativa" : "Desativada"}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 rounded-[18px] border border-white/10 bg-white/5 px-4 py-3">
                    <p className="text-xs uppercase tracking-[0.24em] text-white/50">
                      Endereço
                    </p>
                    <p className="mt-2 text-sm font-bold text-white">
                      {store.endereco}
                    </p>
                    <p className="mt-1 text-sm text-white/70">
                      {store.bairroCidade}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-3">
              <button
                onClick={handleSave}
                className="rounded-[18px] bg-gradient-to-r from-orange-500 to-red-500 px-4 py-3 text-sm font-bold text-white"
              >
                Salvar tudo
              </button>

              <button
                onClick={handleReset}
                className="rounded-[18px] border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700"
              >
                Restaurar demo
              </button>
            </div>
          </div>
        </article>
      </section>
    </div>
  )
}