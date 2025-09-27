import { type NextRequest, NextResponse } from "next/server"
import { createSession, verifyCredentials } from "@/lib/auth"

export async function POST(req: NextRequest) {
  const { email, password } = await req.json()
  if (!email || !password) {
    return new NextResponse("Missing email/password", { status: 400 })
  }
  const user = await verifyCredentials(email, password)
  if (!user) {
    return new NextResponse("Invalid credentials", { status: 401 })
  }
  const token = await createSession(user.id)
  const res = NextResponse.json({ role: user.role })
  res.cookies.set("session", token, { httpOnly: true, sameSite: "lax", path: "/" })
  return res
}
