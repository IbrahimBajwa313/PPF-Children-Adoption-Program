import { type NextRequest, NextResponse } from "next/server"
import { requireUser } from "@/lib/auth"
import { getCollection } from "@/lib/mongodb"
import { newId } from "@/lib/id"
import type { Donor, Child } from "@/lib/types"

export async function GET() {
  const user = await requireUser()
  if (!user) return new NextResponse("Unauthorized", { status: 401 })
  const donorsCol = await getCollection<Donor>("donors")
  const donors = await donorsCol.find({}).toArray()
  return NextResponse.json(donors)
}

export async function POST(req: NextRequest) {
  const user = await requireUser("admin")
  if (!user) return new NextResponse("Unauthorized", { status: 401 })

  const payload = (await req.json()) as Partial<Donor>
  if (!payload.name || !payload.contactNo || !payload.address || !payload.monthlyAmount || !payload.category) {
    return new NextResponse("Missing fields", { status: 400 })
  }
  const donor: Donor = {
    id: newId(),
    name: payload.name,
    contactNo: payload.contactNo,
    address: payload.address,
    monthlyAmount: Number(payload.monthlyAmount),
    category: payload.category,
    childId: payload.childId || undefined,
  }

  const donorsCol = await getCollection<Donor>("donors")
  const childrenCol = await getCollection<Child>("children")

  // Maintain reverse link to child if provided
  if (donor.childId) {
    const child = await childrenCol.findOne({ id: donor.childId })
    if (!child) return new NextResponse("Child not found", { status: 400 })
    if (child.donorId && child.donorId !== donor.id) {
      await donorsCol.updateOne({ id: child.donorId }, { $set: { childId: undefined } })
    }
    await childrenCol.updateOne({ id: donor.childId }, { $set: { donorId: donor.id } })
  }

  await donorsCol.insertOne(donor)
  return NextResponse.json(donor, { status: 201 })
}
