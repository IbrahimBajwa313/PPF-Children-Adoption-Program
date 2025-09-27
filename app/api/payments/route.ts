import { type NextRequest, NextResponse } from "next/server"
import { requireUser } from "@/lib/auth"
import { getCollection } from "@/lib/mongodb"
import { newId } from "@/lib/id"
import type { Payment } from "@/lib/types"

export async function GET() {
  const user = await requireUser()
  if (!user) return new NextResponse("Unauthorized", { status: 401 })
  const paymentsCol = await getCollection<Payment>("payments")
  if (user.role === "admin") {
    const all = await paymentsCol.find({}).toArray()
    return NextResponse.json(all)
  }
  if (user.role === "donor") {
    const mine = await paymentsCol.find({ donorId: user.donorId }).toArray()
    return NextResponse.json(mine)
  }
  return NextResponse.json([])
}

export async function POST(req: NextRequest) {
  const user = await requireUser()
  if (!user) return new NextResponse("Unauthorized", { status: 401 })

  const payload = (await req.json()) as Partial<Payment>
  if (!payload.donorId || !payload.amount || !payload.date) {
    return new NextResponse("Missing fields", { status: 400 })
  }
  if (user.role === "donor" && user.donorId !== payload.donorId) {
    return new NextResponse("Forbidden", { status: 403 })
  }

  const paymentsCol = await getCollection<Payment>("payments")
  const payment: Payment = {
    id: newId(),
    donorId: payload.donorId,
    childId: payload.childId,
    amount: Number(payload.amount),
    date: payload.date,
    receiptUrl: payload.receiptUrl,
    status: "pending",
  }
  await paymentsCol.insertOne(payment)
  return NextResponse.json(payment, { status: 201 })
}
