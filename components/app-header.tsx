"use client"

import useSWR from "swr"
import Link from "next/link"
import { fetcher } from "@/lib/swr-fetcher"
import { Button } from "@/components/ui/button"

export function AppHeader() {
  const { data, mutate } = useSWR("/api/me", fetcher)
  const user = data?.user

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" })
    await mutate()
  }

  return (
    <header className="w-full bg-white border-b shadow-sm">
      <div className="mx-auto max-w-6xl px-4 py-3 flex items-center justify-between">
        <Link href="/" className="font-semibold tracking-tight text-lg">
        PPF Children Adoption Program
        </Link>
        <nav className="flex items-center gap-2">
          <Link href="/donor">
            <Button variant="ghost" size="sm" className="text-foreground">Donor</Button>
          </Link>
          <Link href="/admin">
            <Button variant="ghost" size="sm" className="text-foreground">Admin</Button>
          </Link>
          {user ? (
            <div className="flex items-center gap-3">
              <span className="text-sm text-muted-foreground">Hi, <span className="text-foreground font-medium">{user.name}</span></span>
              <Button size="sm" onClick={logout} className="bg-primary text-primary-foreground hover:opacity-90">
                Logout
              </Button>
            </div>
          ) : (
            <Link href="/login">
              <Button size="sm" className="bg-primary text-primary-foreground hover:opacity-90">Login</Button>
            </Link>
          )}
        </nav>
      </div>
    </header>
  )
}
