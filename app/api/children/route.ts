import { type NextRequest, NextResponse } from "next/server"
import { requireUser } from "@/lib/auth"
import { getCollection } from "@/lib/mongodb"
import { newId } from "@/lib/id"
import type { Child } from "@/lib/types"

export async function GET() {
  const user = await requireUser()
  if (!user) return new NextResponse("Unauthorized", { status: 401 })
  const childrenCol = await getCollection<Child>("children")
  const children = await childrenCol.find({}).toArray()
  return NextResponse.json(children)
}

export async function POST(req: NextRequest) {
  const user = await requireUser("admin")
  if (!user) return new NextResponse("Unauthorized", { status: 401 })
  const payload = (await req.json()) as Partial<Child>
  if (!payload.name || !payload.contactNo) {
    return new NextResponse("Missing fields", { status: 400 })
  }
  const child: Child = {
    id: newId(),
    name: payload.name,
    contactNo: payload.contactNo,
    photoUrl: payload.photoUrl || undefined,
    donorId: undefined,
  }
  const childrenCol = await getCollection<Child>("children")
  await childrenCol.insertOne(child)
  return NextResponse.json(child, { status: 201 })
}
