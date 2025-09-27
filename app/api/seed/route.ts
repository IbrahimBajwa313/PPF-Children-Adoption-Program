import { NextResponse } from "next/server"
import { getCollection } from "@/lib/mongodb"
import { newId } from "@/lib/id"
import type { User, Donor, Child, Payment } from "@/lib/types"

export async function GET() {
  const usersCol = await getCollection<User>("users")
  const donorsCol = await getCollection<Donor>("donors")
  const childrenCol = await getCollection<Child>("children")
  const paymentsCol = await getCollection<Payment>("payments")

  const [users, donors, children, payments] = await Promise.all([
    usersCol.countDocuments(),
    donorsCol.countDocuments(),
    childrenCol.countDocuments(),
    paymentsCol.countDocuments(),
  ])

  return NextResponse.json({
    counts: {
      users,
      donors,
      children,
      payments,
      sessions: 0, // sessions counted on-demand
    },
  })
}

export async function POST() {
  const usersCol = await getCollection<User>("users")
  const donorsCol = await getCollection<Donor>("donors")
  const childrenCol = await getCollection<Child>("children")
  const paymentsCol = await getCollection<Payment>("payments")
  const sessionsCol = await getCollection("sessions")

  // clear existing
  await Promise.all([
    usersCol.deleteMany({}),
    donorsCol.deleteMany({}),
    childrenCol.deleteMany({}),
    paymentsCol.deleteMany({}),
    sessionsCol.deleteMany({}),
  ])

  const adminId = newId()
  const donorUserId = newId()
  const donorId = newId()
  const childId = newId()

  const users: User[] = [
    { id: adminId, name: "Admin", email: "ppf@gaza.com", password: "gaza123", role: "admin" },
    { id: donorUserId, name: "Ibrahim Bajwa", email: "donor@example.com", password: "donor123", role: "donor", donorId },
  ]

  const child: Child = {
    id: childId,
    name: "Aisha",
    contactNo: "+92 300 1234567",
    photoUrl: "/child-profile.jpg",
    donorId,
  }

  const donor: Donor = {
    id: donorId,
    name: "Ibrahim Bajwa",
    contactNo: "+92 315 1112223",
    address: "Fsd, Pakistan",
    monthlyAmount: 30000,
    category: "before15",
    childId: childId,
  }

  await Promise.all([usersCol.insertMany(users), childrenCol.insertOne(child), donorsCol.insertOne(donor)])

  const [usersCount, donorsCount, childrenCount, paymentsCount] = await Promise.all([
    usersCol.countDocuments(),
    donorsCol.countDocuments(),
    childrenCol.countDocuments(),
    paymentsCol.countDocuments(),
  ])

  return NextResponse.json({
    ok: true,
    counts: {
      users: usersCount,
      donors: donorsCount,
      children: childrenCount,
      payments: paymentsCount,
      sessions: 0,
    },
  })
}
