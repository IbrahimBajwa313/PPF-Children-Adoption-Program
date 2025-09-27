import { NextResponse } from "next/server"
import { requireUser } from "@/lib/auth"

export async function GET() {
  return NextResponse.json([])
}

export async function POST(req: Request) {
  const user = await requireUser("admin")
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const { name } = await req.json()
  if (!name) return NextResponse.json({ error: "Name required" }, { status: 400 })
  return NextResponse.json({ ok: true, placeholder: true })
}
