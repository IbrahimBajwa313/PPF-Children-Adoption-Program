import { NextResponse } from "next/server"
import { getCollection } from "@/lib/mongodb"
import { newId } from "@/lib/id"
import { requireUser } from "@/lib/auth"
import type { DonorApplication } from "@/lib/types"

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { fullName, email, whatsapp, city, amount } = body || {}

    if (!fullName || !email || !whatsapp || !city || !amount || Number(amount) < 30000) {
      return NextResponse.json(
        { error: "Invalid data. Ensure all fields are provided and amount >= 30000." },
        { status: 400 },
      )
    }

    const col = await getCollection<DonorApplication>("donor_applications")
    const doc: DonorApplication = {
      id: newId(),
      fullName,
      email,
      whatsapp,
      city,
      amount: Number(amount),
      note: body?.note || undefined,
      createdAt: new Date().toISOString(),
    }
    await col.insertOne(doc)

    return NextResponse.json({ ok: true, createdAt: doc.createdAt, message: "Application received." })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Unexpected error" }, { status: 500 })
  }
}

export async function GET() {
  const user = await requireUser("admin")
  if (!user) return new NextResponse("Unauthorized", { status: 401 })
  const col = await getCollection<DonorApplication>("donor_applications")
  const all = await col.find({}).sort({ createdAt: -1 }).toArray()
  return NextResponse.json(all)
}
