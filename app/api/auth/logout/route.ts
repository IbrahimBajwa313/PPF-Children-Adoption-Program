import { type NextRequest, NextResponse } from "next/server"
import { destroySession } from "@/lib/auth"
import { cookies } from "next/headers"

export async function POST(_req: NextRequest) {
  const cookieStore = await cookies()
  const token = cookieStore.get("session")?.value || ""
  if (token) await destroySession(token)
  const res = new NextResponse(null, { status: 204 })
  res.cookies.set("session", "", { httpOnly: true, expires: new Date(0), path: "/" })
  return res
}
