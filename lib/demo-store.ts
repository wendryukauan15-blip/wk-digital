export type DemoStoreHour = {
  day: string
  enabled: boolean
  open: string
  close: string
}

export type DemoThemePreset =
  | "delivery"
  | "pizzaria"
  | "natural"
  | "premium"
  | "moderno"

export type DemoThemeColors = {
  primary: string
  secondary: string
  accent: string
  background: string
  surface: string
  card: string
  textPrimary: string
  textSecondary: string
  badge: string
  whatsapp: string
}

export type DemoStoreSettings = {
  nomeRestaurante: string
  subtitulo: string
  whatsapp: string
  instagram: string
  endereco: string
  bairroCidade: string

  logo: string
  bannerPrincipal: string
  textoPrincipalHome: string
  avisoLoja: string

  corPrimaria: string

  taxaEntrega: number
  pedidoMinimo: number
  tempoMedioEntrega: string
  taxaGratisAcimaDe: number

  retiradaAtiva: boolean
  deliveryAtivo: boolean

  modoLoja: "automatico" | "aberto" | "fechado"

  mensagemPadraoWhatsapp: string

  mapsEmbed: string
  mapsLink: string

  mostrarMapa: boolean
  mostrarAvaliacoes: boolean
  mostrarDestaques: boolean

  horarios: DemoStoreHour[]

  themePreset: DemoThemePreset
  themeColors: DemoThemeColors
}

export const DEMO_THEME_PRESETS: Record<DemoThemePreset, DemoThemeColors> = {
  delivery: {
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
  },
  pizzaria: {
    primary: "#dc2626",
    secondary: "#7f1d1d",
    accent: "#ef4444",
    background: "#0b0710",
    surface: "#140b14",
    card: "#180f18",
    textPrimary: "#ffffff",
    textSecondary: "rgba(255,255,255,0.72)",
    badge: "#dc2626",
    whatsapp: "#22c55e",
  },
  natural: {
    primary: "#16a34a",
    secondary: "#65a30d",
    accent: "#22c55e",
    background: "#07130d",
    surface: "#0d1c14",
    card: "#102117",
    textPrimary: "#ffffff",
    textSecondary: "rgba(255,255,255,0.72)",
    badge: "#16a34a",
    whatsapp: "#22c55e",
  },
  premium: {
    primary: "#f59e0b",
    secondary: "#92400e",
    accent: "#fbbf24",
    background: "#060606",
    surface: "#101010",
    card: "#151515",
    textPrimary: "#ffffff",
    textSecondary: "rgba(255,255,255,0.72)",
    badge: "#f59e0b",
    whatsapp: "#22c55e",
  },
  moderno: {
    primary: "#2563eb",
    secondary: "#06b6d4",
    accent: "#60a5fa",
    background: "#06101b",
    surface: "#0b1726",
    card: "#0f1d2e",
    textPrimary: "#ffffff",
    textSecondary: "rgba(255,255,255,0.72)",
    badge: "#2563eb",
    whatsapp: "#22c55e",
  },
}

export const DEFAULT_DEMO_STORE: DemoStoreSettings = {
  nomeRestaurante: "WK Digital",
  subtitulo: "Cardápio digital premium para delivery e retirada",
  whatsapp: "5545999857670",
  instagram: "@saborpremium",
  endereco: "Rua Principal, 123 - Centro",
  bairroCidade: "Medianeira - PR",

  logo: "/logo-wk.png",
  bannerPrincipal:
    "https://images.unsplash.com/photo-1513104890138-7c749659a591?q=80&w=1600&auto=format&fit=crop",
  textoPrincipalHome:
    "Os pratos mais pedidos da casa, preparados com ingredientes selecionados e apresentação impecável.",
  avisoLoja: "Hoje com combos especiais e atendimento rápido no WhatsApp.",

  corPrimaria: "#f97316",

  taxaEntrega: 6,
  pedidoMinimo: 25,
  tempoMedioEntrega: "35-50 min",
  taxaGratisAcimaDe: 80,

  retiradaAtiva: true,
  deliveryAtivo: true,

  modoLoja: "automatico",

  mensagemPadraoWhatsapp:
    "Olá! Vim pelo site e quero fazer um pedido.",

  mapsEmbed:
    "https://www.google.com/maps?q=Centro%20Medianeira%20PR&z=15&output=embed",
  mapsLink:
    "https://www.google.com/maps/search/?api=1&query=Centro%20Medianeira%20PR",

  mostrarMapa: true,
  mostrarAvaliacoes: true,
  mostrarDestaques: true,

  horarios: [
    { day: "Domingo", enabled: true, open: "18:00", close: "23:00" },
    { day: "Segunda", enabled: false, open: "18:00", close: "23:00" },
    { day: "Terça", enabled: true, open: "18:00", close: "23:30" },
    { day: "Quarta", enabled: true, open: "18:00", close: "23:30" },
    { day: "Quinta", enabled: true, open: "18:00", close: "23:30" },
    { day: "Sexta", enabled: true, open: "18:00", close: "00:30" },
    { day: "Sábado", enabled: true, open: "18:00", close: "00:30" },
  ],

  themePreset: "delivery",
  themeColors: DEMO_THEME_PRESETS.delivery,
}