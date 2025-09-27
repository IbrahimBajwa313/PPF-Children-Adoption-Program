import { type NextRequest, NextResponse } from "next/server"
import { requireUser } from "@/lib/auth"
import { getCollection } from "@/lib/mongodb"
import type { Child, Donor, Payment } from "@/lib/types"

export async function GET(_: NextRequest, { params }: { params: { id: string } }) {
  const user = await requireUser()
  if (!user) return new NextResponse("Unauthorized", { status: 401 })
  const childrenCol = await getCollection<Child>("children")
  const c = await childrenCol.findOne({ id: params.id })
  if (!c) return new NextResponse("Not found", { status: 404 })
  return NextResponse.json(c)
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const user = await requireUser("admin")
  if (!user) return new NextResponse("Unauthorized", { status: 401 })
  const childrenCol = await getCollection<Child>("children")
  const child = await childrenCol.findOne({ id: params.id })
  if (!child) return new NextResponse("Not found", { status: 404 })
  const payload = (await req.json()) as Partial<Child>
  await childrenCol.updateOne(
    { id: params.id },
    {
      $set: {
        name: payload.name ?? child.name,
        contactNo: payload.contactNo ?? child.contactNo,
        photoUrl: payload.photoUrl ?? child.photoUrl,
      },
    },
  )
  const updated = await childrenCol.findOne({ id: params.id })
  return NextResponse.json(updated)
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  const user = await requireUser("admin")
  if (!user) return new NextResponse("Unauthorized", { status: 401 })
  const childrenCol = await getCollection<Child>("children")
  const donorsCol = await getCollection<Donor>("donors")
  const paymentsCol = await getCollection<Payment>("payments")

  const child = await childrenCol.findOne({ id: params.id })
  if (!child) return new NextResponse("Not found", { status: 404 })

  // unlink donor
  if (child.donorId) {
    await donorsCol.updateOne({ id: child.donorId }, { $set: { childId: undefined } })
  }
  await childrenCol.deleteOne({ id: params.id })
  // remove payments linked to this child
  await paymentsCol.deleteMany({ childId: params.id })
  return new NextResponse(null, { status: 204 })
}
