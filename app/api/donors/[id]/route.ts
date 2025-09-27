import { type NextRequest, NextResponse } from "next/server"
import { requireUser } from "@/lib/auth"
import { getCollection } from "@/lib/mongodb"
import type { Donor, Child, Payment } from "@/lib/types"

export async function GET(_: NextRequest, { params }: { params: { id: string } }) {
  const user = await requireUser()
  if (!user) return new NextResponse("Unauthorized", { status: 401 })
  const donorsCol = await getCollection<Donor>("donors")
  const d = await donorsCol.findOne({ id: params.id })
  if (!d) return new NextResponse("Not found", { status: 404 })
  return NextResponse.json(d)
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const user = await requireUser("admin")
  if (!user) return new NextResponse("Unauthorized", { status: 401 })

  const donorsCol = await getCollection<Donor>("donors")
  const childrenCol = await getCollection<Child>("children")

  const donor = await donorsCol.findOne({ id: params.id })
  if (!donor) return new NextResponse("Not found", { status: 404 })

  const payload = (await req.json()) as Partial<Donor>
  const next: Partial<Donor> = {
    name: payload.name ?? donor.name,
    contactNo: payload.contactNo ?? donor.contactNo,
    address: payload.address ?? donor.address,
    monthlyAmount: payload.monthlyAmount !== undefined ? Number(payload.monthlyAmount) : donor.monthlyAmount,
    category: payload.category ?? donor.category,
  }

  // Handle re-assignment of child
  if (payload.childId !== undefined) {
    // unlink current child if any
    if (donor.childId) {
      await childrenCol.updateOne({ id: donor.childId }, { $set: { donorId: undefined } })
    }
    next.childId = payload.childId || undefined
    if (next.childId) {
      const child = await childrenCol.findOne({ id: next.childId })
      if (!child) return new NextResponse("Child not found", { status: 400 })
      if (child.donorId && child.donorId !== donor.id) {
        await donorsCol.updateOne({ id: child.donorId }, { $set: { childId: undefined } })
      }
      await childrenCol.updateOne({ id: next.childId }, { $set: { donorId: donor.id } })
    }
  }

  await donorsCol.updateOne({ id: params.id }, { $set: next })
  const updated = await donorsCol.findOne({ id: params.id })
  return NextResponse.json(updated)
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  const user = await requireUser("admin")
  if (!user) return new NextResponse("Unauthorized", { status: 401 })

  const donorsCol = await getCollection<Donor>("donors")
  const childrenCol = await getCollection<Child>("children")
  const paymentsCol = await getCollection<Payment>("payments")

  const donor = await donorsCol.findOne({ id: params.id })
  if (!donor) return new NextResponse("Not found", { status: 404 })

  // unlink child
  if (donor.childId) {
    await childrenCol.updateOne({ id: donor.childId }, { $set: { donorId: undefined } })
  }
  // remove payments of donor
  await paymentsCol.deleteMany({ donorId: donor.id })
  await donorsCol.deleteOne({ id: donor.id })

  return new NextResponse(null, { status: 204 })
}
