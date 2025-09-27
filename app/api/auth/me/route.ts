import { type NextRequest, NextResponse } from "next/server"
import { cookies } from "next/headers"
import { getUserFromSession } from "@/lib/auth"

export async function GET(_req: NextRequest) {
  const cookieStore = await cookies()
  const token = cookieStore.get("session")?.value || ""
  const user = await getUserFromSession(token)
  if (!user) return new NextResponse("Unauthorized", { status: 401 })
  return NextResponse.json({ id: user.id, role: user.role, donorId: user.donorId })
}
