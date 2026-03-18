"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  BarChart3,
  LayoutDashboard,
  Package,
  Settings,
  ShoppingBag,
  Users,
} from "lucide-react"

const menu = [
  { name: "Visão geral", href: "/dashboard", icon: LayoutDashboard },
  { name: "Pedidos", href: "/dashboard/pedidos", icon: ShoppingBag },
  { name: "Produtos", href: "/dashboard/produtos", icon: Package },
  { name: "Clientes", href: "/dashboard/clientes", icon: Users },
  { name: "Relatórios", href: "/dashboard/relatorios", icon: BarChart3 },
  { name: "Configurações", href: "/dashboard/configuracoes", icon: Settings },
]

function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ")
}

export default function AdminSidebar({
  isMobile = false,
  onNavigate,
}: {
  isMobile?: boolean
  onNavigate?: () => void
}) {
  const pathname = usePathname()

  if (isMobile) {
    return (
      <aside className="flex h-full w-full flex-col bg-white">
        <div className="flex w-full flex-col p-4">
          <div className="flex items-center gap-3 rounded-[24px] border border-slate-200 bg-[linear-gradient(135deg,#fff7ed,#ffffff)] p-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 to-red-500 text-lg font-black text-white shadow-[0_12px_30px_rgba(249,115,22,0.28)]">
              WK
            </div>

            <div>
              <p className="font-black text-slate-900">WK Digital</p>
              <p className="text-xs text-slate-500">Sistema para restaurantes</p>
            </div>
          </div>

          <div className="mt-6 space-y-2">
            {menu.map((item) => {
              const isActive = pathname === item.href

              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={onNavigate}
                  className={cn(
                    "flex items-center gap-3 rounded-2xl px-4 py-3.5 text-sm font-semibold transition",
                    isActive
                      ? "bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-[0_16px_35px_rgba(249,115,22,0.22)]"
                      : "text-slate-600 hover:bg-slate-100"
                  )}
                >
                  <item.icon size={18} />
                  {item.name}
                </Link>
              )
            })}
          </div>

          <div className="mt-6 rounded-[24px] bg-[#111827] p-4 text-white shadow-[0_18px_45px_rgba(15,23,42,0.18)]">
            <p className="text-xs uppercase tracking-[0.18em] text-white/50">
              Plano atual
            </p>
            <p className="mt-2 text-2xl font-black">PRO</p>
            <p className="mt-1 text-sm text-white/70">
              Painel premium liberado para demonstração
            </p>
          </div>
        </div>
      </aside>
    )
  }

  return (
    <aside className="hidden h-full w-[280px] border-r border-slate-200 bg-white xl:flex">
      <div className="flex h-full w-full flex-col p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 to-red-500 text-lg font-black text-white shadow-[0_12px_30px_rgba(249,115,22,0.28)]">
            WK
          </div>

          <div>
            <p className="font-black text-slate-900">WK Digital</p>
            <p className="text-xs text-slate-500">Painel</p>
          </div>
        </div>

        <div className="mt-8 space-y-2">
          {menu.map((item) => {
            const isActive = pathname === item.href

            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition",
                  isActive
                    ? "bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-[0_16px_35px_rgba(249,115,22,0.22)]"
                    : "text-slate-600 hover:bg-slate-100"
                )}
              >
                <item.icon size={18} />
                {item.name}
              </Link>
            )
          })}
        </div>

        <div className="mt-8 rounded-[24px] border border-slate-200 bg-[linear-gradient(135deg,#fff7ed,#ffffff)] p-4">
          <p className="text-xs uppercase tracking-[0.18em] text-slate-400">
            Status da conta
          </p>
          <p className="mt-2 text-lg font-black text-slate-900">Plano PRO</p>
          <p className="mt-1 text-sm leading-6 text-slate-500">
            Ideal para mostrar ao cliente que ele terá um sistema completo e acessível.
          </p>
        </div>

        <div className="mt-auto rounded-[24px] bg-[#111827] p-4 text-white shadow-[0_18px_45px_rgba(15,23,42,0.18)]">
          <p className="text-xs uppercase tracking-[0.18em] text-white/50">
            Demo ativa
          </p>
          <p className="mt-2 text-lg font-black">Restaurante conectado</p>
          <p className="mt-1 text-sm text-white/70">
            Site, cardápio e painel em uma única experiência.
          </p>
        </div>
      </div>
    </aside>
  )
}