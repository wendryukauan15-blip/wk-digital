"use client"

import { Bell, Menu, Search, X } from "lucide-react"
import { useEffect, useState } from "react"
import AdminSidebar from "@/components/admin/AdminSidebar"

export default function AdminHeader() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  useEffect(() => {
    if (!isMobileMenuOpen) return

    const originalOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"

    return () => {
      document.body.style.overflow = originalOverflow
    }
  }, [isMobileMenuOpen])

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/85 backdrop-blur-xl">
        <div className="flex items-center justify-between gap-3 px-3 py-3 sm:px-4 md:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-700 shadow-sm xl:hidden"
              aria-label="Abrir menu"
            >
              <Menu size={20} />
            </button>

            <div className="min-w-0">
              <h1 className="truncate text-lg font-black leading-tight text-slate-900 sm:text-xl">
                Dashboard
              </h1>
              <p className="truncate text-xs text-slate-500 sm:text-sm">
                Bem-vindo ao seu painel
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-2 shadow-sm md:flex">
              <Search size={16} className="text-slate-400" />
              <input
                placeholder="Buscar..."
                className="w-[140px] bg-transparent text-sm text-slate-800 outline-none lg:w-[180px]"
              />
            </div>

            <button
              className="flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:bg-slate-50"
              aria-label="Notificações"
            >
              <Bell size={18} />
            </button>

            <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-2.5 py-2 shadow-sm sm:px-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-orange-500 to-red-500 text-sm font-bold text-white">
                WK
              </div>

              <div className="hidden sm:block">
                <p className="text-sm font-semibold text-slate-900">Admin</p>
                <p className="text-[11px] text-slate-500">Painel</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 xl:hidden">
          <button
            className="absolute inset-0 bg-slate-900/45 backdrop-blur-[2px]"
            onClick={() => setIsMobileMenuOpen(false)}
            aria-label="Fechar menu"
          />

          <div className="absolute left-0 top-0 h-full w-[86%] max-w-[320px] overflow-y-auto border-r border-slate-200 bg-white shadow-[0_20px_70px_rgba(15,23,42,0.18)]">
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-4">
              <div>
                <p className="text-base font-black text-slate-900">WK Digital</p>
                <p className="text-xs text-slate-500">Painel administrativo</p>
              </div>

              <button
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex h-10 w-10 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-slate-700"
                aria-label="Fechar menu"
              >
                <X size={18} />
              </button>
            </div>

            <AdminSidebar isMobile onNavigate={() => setIsMobileMenuOpen(false)} />
          </div>
        </div>
      )}
    </>
  )
}