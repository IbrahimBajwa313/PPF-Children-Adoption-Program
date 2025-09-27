import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { getUserFromSession } from "@/lib/auth"

export async function GET() {
  const cookieStore = await cookies()
  const token = cookieStore.get("session")?.value || ""
  const u = await getUserFromSession(token)
  if (!u) return NextResponse.json({ user: null })
  return NextResponse.json({
    user: {
      id: u.id,
      role: u.role,
      name: u.name,
      email: u.email,
      donorId: u.donorId,
    },
  })
}
