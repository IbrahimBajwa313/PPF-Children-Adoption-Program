import { cookies } from "next/headers"
import type { User } from "./types"
import { getCollection } from "./mongodb"
import { newId } from "./id"

export async function getUserByEmail(email: string) {
  const users = await getCollection<User>("users")
  // case-insensitive match
  return users.findOne({ email: { $regex: `^${email}$`, $options: "i" } })
}

export async function verifyCredentials(email: string, password: string) {
  const user = await getUserByEmail(email)
  if (!user) return null
  if (user.password !== password) return null
  return user
}

export async function createSession(userId: string) {
  const token = newId()
  const sessions = await getCollection<{ token: string; userId: string; createdAt: Date }>("sessions")
  await sessions.insertOne({ token, userId, createdAt: new Date() })
  return token
}

export async function destroySession(token: string) {
  const sessions = await getCollection<{ token: string; userId: string }>("sessions")
  await sessions.deleteOne({ token })
}

export async function getUserFromSession(token: string): Promise<User | null> {
  if (!token) return null
  const sessions = await getCollection<{ token: string; userId: string }>("sessions")
  const s = await sessions.findOne({ token })
  if (!s) return null
  const users = await getCollection<User>("users")
  const user = await users.findOne({ id: s.userId })
  return user || null
}

// Server helper for RSC
export async function requireUser(role?: "admin" | "donor") {
  const cookieStore = await cookies()
  const token = cookieStore.get("session")?.value || ""
  const user = await getUserFromSession(token)
  if (!user) return null
  if (role && user.role !== role) return null
  return user
}
