"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import type {
  DemoProduct,
  ProductCategory,
  ProductStatus,
} from "@/lib/demo-products"
import {
  addDemoProduct,
  DEMO_PRODUCTS_UPDATED_EVENT,
  getDemoProducts,
  removeDemoProduct,
  resetDemoProducts,
  updateDemoProduct,
} from "@/lib/demo-products-storage"

type ProductFormState = {
  id: string
  name: string
  description: string
  price: string
  image: string
  badge: string
  category: ProductCategory
  featured: boolean
  status: ProductStatus
  sales: string
  whatsappText: string
}

type ToastType = "success" | "error"

const categoryOptions: ProductCategory[] = [
  "Burgers",
  "Pizzas",
  "Combos",
  "Bebidas",
]

const statusOptions: ProductStatus[] = [
  "Ativo no cardápio",
  "Oculto na vitrine",
]

const quickBadges = [
  "Mais pedido",
  "Oferta",
  "Novo",
  "Destaque da casa",
  "Favorito",
  "Combo campeão",
  "Clássico",
  "Especial",
]

const emptyForm: ProductFormState = {
  id: "",
  name: "",
  description: "",
  price: "",
  image: "",
  badge: "",
  category: "Burgers",
  featured: false,
  status: "Ativo no cardápio",
  sales: "0",
  whatsappText: "",
}

function formatCurrency(value: number) {
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  })
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
}

function createProductId(name: string) {
  return `${slugify(name || "produto")}-${Date.now()}`
}

function toFormState(product: DemoProduct): ProductFormState {
  return {
    id: product.id,
    name: product.name,
    description: product.description,
    price: String(product.price),
    image: product.image,
    badge: product.badge,
    category: product.category,
    featured: product.featured,
    status: product.status,
    sales: String(product.sales ?? 0),
    whatsappText: product.whatsappText || "",
  }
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

export default function DashboardProdutosPage() {
  const [products, setProducts] = useState<DemoProduct[]>([])
  const [search, setSearch] = useState("")
  const [categoryFilter, setCategoryFilter] = useState<
    "Todos" | ProductCategory
  >("Todos")
  const [statusFilter, setStatusFilter] = useState<
    "Todos" | ProductStatus
  >("Todos")

  const [form, setForm] = useState<ProductFormState>(emptyForm)
  const [isEditing, setIsEditing] = useState(false)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [isUploadingImage, setIsUploadingImage] = useState(false)

  const [toast, setToast] = useState<{
    message: string
    type: ToastType
  } | null>(null)

  const fileInputRef = useRef<HTMLInputElement | null>(null)

  function showToast(message: string, type: ToastType = "success") {
    setToast({ message, type })
  }

  function reloadProducts() {
    setProducts(getDemoProducts())
  }

  useEffect(() => {
    reloadProducts()

    const sync = () => reloadProducts()
    window.addEventListener(DEMO_PRODUCTS_UPDATED_EVENT, sync)

    return () => {
      window.removeEventListener(DEMO_PRODUCTS_UPDATED_EVENT, sync)
    }
  }, [])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), 2600)
    return () => clearTimeout(timer)
  }, [toast])

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase()

    return [...products]
      .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"))
      .filter((item) => {
        const matchesSearch =
          !q ||
          item.name.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q) ||
          item.badge.toLowerCase().includes(q)

        const matchesCategory =
          categoryFilter === "Todos" || item.category === categoryFilter

        const matchesStatus =
          statusFilter === "Todos" || item.status === statusFilter

        return matchesSearch && matchesCategory && matchesStatus
      })
  }, [products, search, categoryFilter, statusFilter])

  const stats = useMemo(() => {
    const active = products.filter((item) => item.status === "Ativo no cardápio")
    const hidden = products.filter((item) => item.status === "Oculto na vitrine")
    const featured = products.filter((item) => item.featured)
    const averagePrice =
      products.length > 0
        ? products.reduce((sum, item) => sum + item.price, 0) / products.length
        : 0

    return {
      total: products.length,
      active: active.length,
      hidden: hidden.length,
      featured: featured.length,
      averagePrice,
    }
  }, [products])

  function setFormValue<K extends keyof ProductFormState>(
    key: K,
    value: ProductFormState[K]
  ) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  function clearForm() {
    setForm(emptyForm)
    setIsEditing(false)
    setSelectedId(null)
    setIsUploadingImage(false)
  }

  function startEdit(product: DemoProduct) {
    setForm(toFormState(product))
    setIsEditing(true)
    setSelectedId(product.id)
    setIsUploadingImage(false)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  function handlePickBadge(badge: string) {
    setFormValue("badge", badge)
  }

  function handleImageButtonClick() {
    fileInputRef.current?.click()
  }

  function handleRemoveImage() {
    setFormValue("image", "")
    showToast("Imagem removida do formulário.")
  }

  function handleFileUpload(file: File) {
    if (!file.type.startsWith("image/")) {
      showToast("Selecione um arquivo de imagem válido.", "error")
      return
    }

    const maxSizeInMb = 4
    if (file.size > maxSizeInMb * 1024 * 1024) {
      showToast(`A imagem deve ter no máximo ${maxSizeInMb}MB.`, "error")
      return
    }

    setIsUploadingImage(true)

    const reader = new FileReader()

    reader.onload = () => {
      const result = reader.result
      if (typeof result === "string") {
        setFormValue("image", result)
        setIsUploadingImage(false)
        showToast("Imagem carregada com sucesso.")
        return
      }

      setIsUploadingImage(false)
      showToast("Não foi possível carregar a imagem.", "error")
    }

    reader.onerror = () => {
      setIsUploadingImage(false)
      showToast("Erro ao ler a imagem.", "error")
    }

    reader.readAsDataURL(file)
  }

  function handleSave() {
    const name = form.name.trim()
    const description = form.description.trim()
    const image = form.image.trim()
    const badge = form.badge.trim()
    const whatsappText = form.whatsappText.trim()
    const price = Number(form.price.replace(",", "."))
    const sales = Number(form.sales)

    if (!name) {
      showToast("Informe o nome do produto.", "error")
      return
    }

    if (!description) {
      showToast("Informe a descrição do produto.", "error")
      return
    }

    if (!image) {
      showToast("Adicione uma imagem do produto.", "error")
      return
    }

    if (!Number.isFinite(price) || price <= 0) {
      showToast("Informe um preço válido.", "error")
      return
    }

    if (!Number.isFinite(sales) || sales < 0) {
      showToast("Informe a quantidade de vendas corretamente.", "error")
      return
    }

    const payload: DemoProduct = {
      id: isEditing ? form.id : createProductId(name),
      name,
      description,
      price,
      image,
      badge,
      category: form.category,
      featured: form.featured,
      status: form.status,
      sales,
      whatsappText,
    }

    if (isEditing) {
      updateDemoProduct(payload.id, payload)
      showToast("Produto atualizado com sucesso.")
    } else {
      addDemoProduct(payload)
      showToast("Produto criado com sucesso.")
    }

    reloadProducts()
    clearForm()
  }

  function handleDelete(product: DemoProduct) {
    const confirmed = window.confirm(
      `Deseja excluir o produto "${product.name}"?`
    )

    if (!confirmed) return

    removeDemoProduct(product.id)
    reloadProducts()

    if (selectedId === product.id) {
      clearForm()
    }

    showToast("Produto excluído com sucesso.")
  }

  function handleToggleFeatured(product: DemoProduct) {
    updateDemoProduct(product.id, { featured: !product.featured })
    reloadProducts()
    showToast(
      product.featured
        ? "Produto removido dos destaques."
        : "Produto marcado como destaque."
    )
  }

  function handleToggleStatus(product: DemoProduct) {
    const nextStatus: ProductStatus =
      product.status === "Ativo no cardápio"
        ? "Oculto na vitrine"
        : "Ativo no cardápio"

    updateDemoProduct(product.id, { status: nextStatus })
    reloadProducts()
    showToast(
      nextStatus === "Ativo no cardápio"
        ? "Produto ativado no cardápio."
        : "Produto ocultado da vitrine."
    )
  }

  function handleResetCatalog() {
    const confirmed = window.confirm(
      "Deseja restaurar os produtos demo originais?"
    )

    if (!confirmed) return

    resetDemoProducts()
    reloadProducts()
    clearForm()
    showToast("Catálogo demo restaurado.")
  }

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
              Produtos
            </p>
            <h1 className="mt-3 text-3xl font-black tracking-[-0.04em] xl:text-5xl">
              Gestão real do cardápio
            </h1>
            <p className="mt-3 max-w-3xl text-sm leading-7 text-white/70 xl:text-base">
              Agora com upload de imagem, badge visual e destaque mais claro
              para os donos do restaurante mexerem pelo celular sem sofrimento.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={clearForm}
              className="rounded-2xl bg-white px-4 py-3 text-sm font-bold text-slate-900 shadow-lg"
            >
              Novo produto
            </button>

            <button
              onClick={handleResetCatalog}
              className="rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-sm font-semibold text-white"
            >
              Restaurar demo
            </button>
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <StatCard
          label="Total"
          value={String(stats.total)}
          helper="Todos os produtos"
        />
        <StatCard
          label="Ativos"
          value={String(stats.active)}
          helper="Visíveis no cardápio"
        />
        <StatCard
          label="Ocultos"
          value={String(stats.hidden)}
          helper="Escondidos da vitrine"
        />
        <StatCard
          label="Destaques"
          value={String(stats.featured)}
          helper="Produtos com força na home"
        />
        <StatCard
          label="Preço médio"
          value={formatCurrency(stats.averagePrice)}
          helper="Média do catálogo"
        />
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.05fr_1.35fr]">
        <article className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-[0_14px_40px_rgba(15,23,42,0.06)] xl:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-slate-500">
                {isEditing ? "Editar produto" : "Cadastrar produto"}
              </p>
              <h2 className="mt-1 text-2xl font-black text-slate-900">
                {isEditing ? "Atualizar produto" : "Novo item"}
              </h2>
            </div>

            {isEditing && (
              <button
                onClick={clearForm}
                className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700"
              >
                Cancelar
              </button>
            )}
          </div>

          <div className="mt-5 space-y-4">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Nome
              </label>
              <input
                value={form.name}
                onChange={(e) => setFormValue("name", e.target.value)}
                className="w-full rounded-[18px] border border-slate-200 px-4 py-3 text-sm text-slate-900 outline-none focus:border-orange-400"
                placeholder="Ex: Burger Supreme"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Descrição
              </label>
              <textarea
                value={form.description}
                onChange={(e) => setFormValue("description", e.target.value)}
                rows={4}
                className="w-full resize-none rounded-[18px] border border-slate-200 px-4 py-3 text-sm text-slate-900 outline-none focus:border-orange-400"
                placeholder="Descreva o produto..."
              />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Preço
                </label>
                <input
                  value={form.price}
                  onChange={(e) => setFormValue("price", e.target.value)}
                  className="w-full rounded-[18px] border border-slate-200 px-4 py-3 text-sm text-slate-900 outline-none focus:border-orange-400"
                  placeholder="29.90"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Vendas
                </label>
                <input
                  value={form.sales}
                  onChange={(e) => setFormValue("sales", e.target.value)}
                  className="w-full rounded-[18px] border border-slate-200 px-4 py-3 text-sm text-slate-900 outline-none focus:border-orange-400"
                  placeholder="0"
                />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Categoria
                </label>
                <select
                  value={form.category}
                  onChange={(e) =>
                    setFormValue("category", e.target.value as ProductCategory)
                  }
                  className="w-full rounded-[18px] border border-slate-200 px-4 py-3 text-sm text-slate-900 outline-none focus:border-orange-400"
                >
                  {categoryOptions.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Status
                </label>
                <select
                  value={form.status}
                  onChange={(e) =>
                    setFormValue("status", e.target.value as ProductStatus)
                  }
                  className="w-full rounded-[18px] border border-slate-200 px-4 py-3 text-sm text-slate-900 outline-none focus:border-orange-400"
                >
                  {statusOptions.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="rounded-[24px] border border-slate-200 bg-slate-50 p-4">
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="text-sm font-bold text-slate-900">
                    Imagem do produto
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    Pode enviar do celular ou colar uma URL.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleImageButtonClick}
                    className="rounded-[16px] bg-gradient-to-r from-orange-500 to-red-500 px-4 py-2.5 text-sm font-bold text-white"
                  >
                    Enviar imagem
                  </button>

                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    className="rounded-[16px] border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700"
                  >
                    Remover imagem
                  </button>
                </div>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (file) {
                    handleFileUpload(file)
                  }
                  e.currentTarget.value = ""
                }}
                className="hidden"
              />

              <div className="mt-4">
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Ou cole uma URL da imagem
                </label>
                <input
                  value={form.image.startsWith("data:") ? "" : form.image}
                  onChange={(e) => setFormValue("image", e.target.value)}
                  className="w-full rounded-[18px] border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-orange-400"
                  placeholder="https://..."
                />
              </div>

              <div className="mt-4 overflow-hidden rounded-[22px] border border-slate-200 bg-white">
                {form.image.trim() ? (
                  <img
                    src={form.image}
                    alt={form.name || "Prévia"}
                    className="h-56 w-full object-cover"
                  />
                ) : (
                  <div className="flex h-56 items-center justify-center px-6 text-center text-sm font-semibold text-slate-400">
                    {isUploadingImage
                      ? "Carregando imagem..."
                      : "Envie uma foto ou cole a URL para ver a prévia"}
                  </div>
                )}
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between gap-3">
                <label className="block text-sm font-semibold text-slate-700">
                  Badge de destaque
                </label>
                <span className="text-xs font-semibold text-slate-400">
                  Ex: Mais pedido, Oferta, Novo
                </span>
              </div>

              <input
                value={form.badge}
                onChange={(e) => setFormValue("badge", e.target.value)}
                className="w-full rounded-[18px] border border-slate-200 px-4 py-3 text-sm text-slate-900 outline-none focus:border-orange-400"
                placeholder="Ex: Mais pedido"
              />

              <div className="mt-3 flex flex-wrap gap-2">
                {quickBadges.map((badge) => (
                  <button
                    key={badge}
                    type="button"
                    onClick={() => handlePickBadge(badge)}
                    className={`rounded-full px-3 py-2 text-xs font-bold transition ${
                      form.badge === badge
                        ? "bg-slate-900 text-white"
                        : "border border-slate-200 bg-white text-slate-600"
                    }`}
                  >
                    {badge}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Texto do WhatsApp
              </label>
              <textarea
                value={form.whatsappText}
                onChange={(e) => setFormValue("whatsappText", e.target.value)}
                rows={3}
                className="w-full resize-none rounded-[18px] border border-slate-200 px-4 py-3 text-sm text-slate-900 outline-none focus:border-orange-400"
                placeholder="Ex: Olá! Quero pedir esse produto."
              />
            </div>

            <label className="flex items-center gap-3 rounded-[20px] border border-slate-200 bg-slate-50 px-4 py-4">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => setFormValue("featured", e.target.checked)}
              />
              <div>
                <p className="text-sm font-bold text-slate-900">
                  Produto em destaque
                </p>
                <p className="text-sm text-slate-500">
                  Quando ativado, esse item pode aparecer com mais força na home.
                </p>
              </div>
            </label>

            {form.featured && (
              <div className="rounded-[18px] border border-orange-200 bg-orange-50 px-4 py-3 text-sm font-semibold text-orange-700">
                Esse produto está marcado para destaque. Use um badge bom como
                “Mais pedido”, “Oferta” ou “Destaque da casa”.
              </div>
            )}

            <div className="grid gap-3 md:grid-cols-2">
              <button
                onClick={handleSave}
                className="rounded-[20px] bg-gradient-to-r from-orange-500 to-red-500 px-5 py-4 text-sm font-black text-white shadow-[0_18px_45px_rgba(249,115,22,0.22)]"
              >
                {isEditing ? "Salvar alterações" : "Criar produto"}
              </button>

              <button
                onClick={clearForm}
                className="rounded-[20px] border border-slate-200 bg-white px-5 py-4 text-sm font-bold text-slate-700"
              >
                Limpar
              </button>
            </div>
          </div>
        </article>

        <article className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-[0_14px_40px_rgba(15,23,42,0.06)] xl:p-6">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
            <div>
              <p className="text-sm font-semibold text-slate-500">Catálogo</p>
              <h2 className="mt-1 text-2xl font-black text-slate-900">
                Produtos cadastrados
              </h2>
            </div>

            <div className="grid gap-3 md:grid-cols-3">
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar produto..."
                className="rounded-[18px] border border-slate-200 px-4 py-3 text-sm text-slate-900 outline-none focus:border-orange-400"
              />

              <select
                value={categoryFilter}
                onChange={(e) =>
                  setCategoryFilter(e.target.value as "Todos" | ProductCategory)
                }
                className="rounded-[18px] border border-slate-200 px-4 py-3 text-sm text-slate-900 outline-none focus:border-orange-400"
              >
                <option value="Todos">Todas categorias</option>
                {categoryOptions.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>

              <select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value as "Todos" | ProductStatus)
                }
                className="rounded-[18px] border border-slate-200 px-4 py-3 text-sm text-slate-900 outline-none focus:border-orange-400"
              >
                <option value="Todos">Todos status</option>
                {statusOptions.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-5 space-y-4">
            {filteredProducts.length === 0 ? (
              <div className="rounded-[24px] border border-dashed border-slate-300 px-4 py-10 text-center">
                <p className="text-base font-bold text-slate-700">
                  Nenhum produto encontrado
                </p>
                <p className="mt-2 text-sm text-slate-500">
                  Ajuste os filtros ou crie um novo item.
                </p>
              </div>
            ) : (
              filteredProducts.map((product) => (
                <div
                  key={product.id}
                  className={`overflow-hidden rounded-[26px] border bg-white transition ${
                    selectedId === product.id
                      ? "border-orange-300 shadow-[0_20px_50px_rgba(249,115,22,0.14)]"
                      : "border-slate-200 shadow-[0_10px_28px_rgba(15,23,42,0.05)]"
                  }`}
                >
                  <div className="grid xl:grid-cols-[220px_1fr]">
                    <div className="relative">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="h-full min-h-[190px] w-full object-cover"
                      />

                      <div className="absolute left-3 top-3 flex flex-wrap gap-2">
                        <span className="rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold text-slate-900">
                          {product.category}
                        </span>

                        <span
                          className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                            product.status === "Ativo no cardápio"
                              ? "bg-emerald-500 text-white"
                              : "bg-slate-900 text-white"
                          }`}
                        >
                          {product.status === "Ativo no cardápio"
                            ? "Ativo"
                            : "Oculto"}
                        </span>
                      </div>

                      {product.badge.trim() && (
                        <div className="absolute bottom-3 left-3 rounded-full bg-black/75 px-3 py-1 text-[11px] font-semibold text-white">
                          {product.badge}
                        </div>
                      )}
                    </div>

                    <div className="p-5">
                      <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-xl font-black text-slate-900">
                              {product.name}
                            </h3>

                            {product.featured && (
                              <span className="rounded-full bg-orange-100 px-3 py-1 text-[11px] font-bold text-orange-700">
                                Destaque
                              </span>
                            )}
                          </div>

                          <p className="mt-2 text-sm leading-6 text-slate-500">
                            {product.description}
                          </p>
                        </div>

                        <div className="text-left xl:text-right">
                          <p className="text-2xl font-black text-slate-900">
                            {formatCurrency(product.price)}
                          </p>
                          <p className="mt-1 text-sm text-slate-500">
                            {product.sales} vendas
                          </p>
                        </div>
                      </div>

                      <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
                        <button
                          onClick={() => startEdit(product)}
                          className="rounded-[18px] border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700"
                        >
                          Editar
                        </button>

                        <button
                          onClick={() => handleToggleFeatured(product)}
                          className={`rounded-[18px] px-4 py-3 text-sm font-bold ${
                            product.featured
                              ? "border border-orange-200 bg-orange-50 text-orange-700"
                              : "border border-slate-200 bg-white text-slate-700"
                          }`}
                        >
                          {product.featured ? "Remover destaque" : "Destacar"}
                        </button>

                        <button
                          onClick={() => handleToggleStatus(product)}
                          className={`rounded-[18px] px-4 py-3 text-sm font-bold ${
                            product.status === "Ativo no cardápio"
                              ? "border border-emerald-200 bg-emerald-50 text-emerald-700"
                              : "border border-slate-200 bg-slate-100 text-slate-700"
                          }`}
                        >
                          {product.status === "Ativo no cardápio"
                            ? "Ocultar"
                            : "Ativar"}
                        </button>

                        <button
                          onClick={() => handleDelete(product)}
                          className="rounded-[18px] border border-red-200 bg-red-50 px-4 py-3 text-sm font-bold text-red-700"
                        >
                          Excluir
                        </button>
                      </div>

                      {product.whatsappText?.trim() && (
                        <div className="mt-4 rounded-[18px] border border-slate-200 bg-slate-50 px-4 py-3">
                          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                            Texto do WhatsApp
                          </p>
                          <p className="mt-2 text-sm text-slate-600">
                            {product.whatsappText}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </article>
      </section>
    </div>
  )
}