import { NextResponse } from "next/server"
import { helpers } from "@/lib/datastore"
import { requireUser } from "@/lib/auth"

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const user = await requireUser("admin")
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const patch = await req.json()
  const c = helpers.updateCategory(params.id, patch)
  if (!c) return NextResponse.json({ error: "Not found" }, { status: 404 })
  return NextResponse.json(c)
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const user = await requireUser("admin")
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const ok = helpers.deleteCategory(params.id)
  if (!ok) return NextResponse.json({ error: "Not found" }, { status: 404 })
  return NextResponse.json({ ok: true })
}
