"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

const navItems = [
  { href: "/dashboard", label: "Visão geral" },
  { href: "/dashboard/configuracoes", label: "Configurações" },
  { href: "/dashboard/produtos", label: "Produtos" },
  { href: "/dashboard/pedidos", label: "Pedidos" },
  { href: "/dashboard/relatorios", label: "Relatórios" },
]

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()

  return (
    <main className="min-h-screen bg-[#f6f7fb] text-[#0f172a]">
      <div className="mx-auto flex min-h-screen max-w-[1600px]">
        <aside className="hidden w-[280px] shrink-0 border-r border-slate-200 bg-white xl:flex xl:flex-col">
          <div className="border-b border-slate-200 px-6 py-6">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-orange-500">
              Painel ADM
            </p>
            <h1 className="mt-2 text-2xl font-black text-slate-900">
              WK Digital
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Gestão do restaurante demo
            </p>
          </div>

          <nav className="flex-1 px-4 py-4">
            <div className="space-y-2">
              {navItems.map((item) => {
                const active =
                  pathname === item.href ||
                  (item.href !== "/dashboard" && pathname.startsWith(item.href))

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`block rounded-2xl px-4 py-3 text-sm font-semibold transition-all ${
                      active
                        ? "bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-[0_16px_40px_rgba(249,115,22,0.22)]"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                    }`}
                  >
                    {item.label}
                  </Link>
                )
              })}
            </div>
          </nav>
        </aside>

        <div className="flex min-h-screen flex-1 flex-col">
          <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/85 backdrop-blur-xl">
            <div className="flex items-center justify-between px-4 py-4 md:px-6 xl:px-8">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-orange-500">
                  Dashboard
                </p>
                <h2 className="mt-1 text-xl font-black text-slate-900">
                  Painel administrativo
                </h2>
              </div>

              <div className="flex items-center gap-3">
                <Link
                  href="/"
                  className="rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  Ver home
                </Link>
                <Link
                  href="/cardapio"
                  className="rounded-2xl bg-gradient-to-r from-orange-500 to-red-500 px-4 py-2.5 text-sm font-bold text-white shadow-[0_14px_30px_rgba(249,115,22,0.22)]"
                >
                  Ver cardápio
                </Link>
              </div>
            </div>

            <div className="flex gap-2 overflow-x-auto px-4 pb-4 xl:hidden">
              {navItems.map((item) => {
                const active =
                  pathname === item.href ||
                  (item.href !== "/dashboard" && pathname.startsWith(item.href))

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold ${
                      active
                        ? "bg-gradient-to-r from-orange-500 to-red-500 text-white"
                        : "border border-slate-200 bg-white text-slate-600"
                    }`}
                  >
                    {item.label}
                  </Link>
                )
              })}
            </div>
          </header>

          <section className="flex-1 px-4 py-4 md:px-6 xl:px-8 xl:py-8">
            {children}
          </section>
        </div>
      </div>
    </main>
  )
}