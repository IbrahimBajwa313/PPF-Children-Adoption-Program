import type { Child, Donor, Payment, User } from "./types"

type DB = {
  users: User[]
  donors: Donor[]
  children: Child[]
  payments: Payment[]
  sessions: Map<string, string> // token -> userId
}

const db: DB = {
  users: [],
  donors: [],
  children: [],
  payments: [],
  sessions: new Map<string, string>(),
}

export function newId() {
  const g = globalThis as any
  if (g?.crypto?.randomUUID) return g.crypto.randomUUID()
  // fallback
  return `id_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`
}

export function reseed() {
  db.users.length = 0
  db.donors.length = 0
  db.children.length = 0
  db.payments.length = 0
  db.sessions.clear()

  const adminId = newId()
  const donorUserId = newId()
  const donorId = newId()
  const childId = newId()

  db.users.push(
    { id: adminId, name: "Admin", email: "admin@example.com", password: "admin123", role: "admin" },
    { id: donorUserId, name: "John Donor", email: "donor@example.com", password: "donor123", role: "donor", donorId },
  )

  db.children.push({
    id: childId,
    name: "Aisha Khan",
    contactNo: "+92 300 1234567",
    photoUrl: "/child-profile.jpg",
    donorId,
  })

  db.donors.push({
    id: donorId,
    name: "John Donor",
    contactNo: "+92 315 1112223",
    address: "Karachi, Pakistan",
    monthlyAmount: 5000,
    category: "before15",
    childId: childId,
  })
}

reseed()

export function getDB() {
  return db
}

// Utility: get approved payment for a YYYY-MM of a donor
export function donorPaidForMonth(donorId: string, yyyyMm: string) {
  return db.payments.some(
    (p) => p.donorId === donorId && p.status === "approved" && p.date.startsWith(yyyyMm), // e.g., "2025-09"
  )
}
