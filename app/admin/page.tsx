import { requireUser } from "@/lib/auth"
import { redirect } from "next/navigation"
import AdminDashboard from "@/components/admin-dashboard"

export default async function AdminPage() {
  const user = await requireUser("admin")
  if (!user) redirect("/login")
  return <AdminDashboard />
}
