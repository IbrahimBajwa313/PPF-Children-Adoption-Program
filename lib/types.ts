export type Role = "admin" | "donor"

export interface User {
  id: string
  name: string
  email: string
  // For demo only. Do NOT store plaintext passwords in production.
  password: string
  role: Role
  donorId?: string // link to donor profile
}

export type DonorCategory = "before15" | "endOfMonth"

export interface Donor {
  id: string
  name: string
  contactNo: string
  address: string
  monthlyAmount: number
  category: DonorCategory
  childId?: string
}

export interface Child {
  id: string
  name: string
  photoUrl?: string
  contactNo: string
  donorId?: string
}

export type PaymentStatus = "pending" | "approved" | "rejected"

export interface Payment {
  id: string
  donorId: string
  childId?: string
  amount: number
  date: string // ISO
  receiptUrl?: string // base64 for demo
  status: PaymentStatus
}

// New: Donor Application submitted from public form
export interface DonorApplication {
  id: string
  fullName: string
  email: string
  whatsapp: string
  city: string
  amount: number
  note?: string
  createdAt: string // ISO date
}
