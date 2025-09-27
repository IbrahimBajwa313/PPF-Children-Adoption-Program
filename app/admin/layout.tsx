import type React from "react"
import Link from "next/link"
import { requireUser } from "@/lib/auth"

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser("admin")
  if (!user) return null
  return (
    <div className="grid grid-cols-[260px_1fr] gap-6">
      <aside className="py-6 pr-2">
        <div className="sticky top-4">
          <div className="mb-4">
            <div className="text-xs uppercase tracking-wide text-muted-foreground">Panel</div>
            <div className="text-lg font-semibold">Admin</div>
          </div>
          <nav className="grid gap-1 text-sm bg-secondary rounded-lg p-2 border">
            <Link href="/admin" className="px-3 py-2 rounded-md hover:bg-white hover:shadow-sm transition">
              Overview
            </Link>
            <Link
              href="/admin/new-donor-applications"
              className="px-3 py-2 rounded-md hover:bg-white hover:shadow-sm transition"
            >
              New Donor Applications
            </Link>
            <Link href="/admin/payments" className="px-3 py-2 rounded-md hover:bg-white hover:shadow-sm transition">
              Payments
            </Link>
            <Link href="/admin/children" className="px-3 py-2 rounded-md hover:bg-white hover:shadow-sm transition">
              Children
            </Link>
            <Link href="/admin/donors" className="px-3 py-2 rounded-md hover:bg-white hover:shadow-sm transition">
              Donors
            </Link>
          </nav>
        </div>
      </aside>
      <section className="py-6">
        <div className="grid gap-6">{children}</div>
      </section>
    </div>
  )
}
