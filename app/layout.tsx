import "./globals.css"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "WK Digital",
  description: "Cardápio digital e sistema para restaurantes",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="pt-BR">
      <body className="bg-[#f6f8fb] text-slate-900 antialiased">
        {children}
      </body>
    </html>
  )
}