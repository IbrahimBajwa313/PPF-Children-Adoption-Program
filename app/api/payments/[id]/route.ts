import { type NextRequest, NextResponse } from "next/server"
import { requireUser } from "@/lib/auth"
import { getCollection } from "@/lib/mongodb"
import type { Payment } from "@/lib/types"

export async function GET(_: NextRequest, { params }: { params: { id: string } }) {
  const user = await requireUser()
  if (!user) return new NextResponse("Unauthorized", { status: 401 })
  const paymentsCol = await getCollection<Payment>("payments")
  const p = await paymentsCol.findOne({ id: params.id })
  if (!p) return new NextResponse("Not found", { status: 404 })
  if (user.role === "donor" && user.donorId !== p.donorId) {
    return new NextResponse("Forbidden", { status: 403 })
  }
  return NextResponse.json(p)
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const user = await requireUser("admin")
  if (!user) return new NextResponse("Unauthorized", { status: 401 })
  const paymentsCol = await getCollection<Payment>("payments")
  const p = await paymentsCol.findOne({ id: params.id })
  if (!p) return new NextResponse("Not found", { status: 404 })
  const payload = await req.json()
  if (payload.status && ["approved", "rejected", "pending"].includes(payload.status)) {
    await paymentsCol.updateOne({ id: params.id }, { $set: { status: payload.status } })
  }
  const updated = await paymentsCol.findOne({ id: params.id })
  return NextResponse.json(updated)
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  const user = await requireUser("admin")
  if (!user) return new NextResponse("Unauthorized", { status: 401 })
  const paymentsCol = await getCollection<Payment>("payments")
  await paymentsCol.deleteOne({ id: params.id })
  return new NextResponse(null, { status: 204 })
}
