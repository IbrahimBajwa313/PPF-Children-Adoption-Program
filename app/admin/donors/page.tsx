import { requireUser } from "@/lib/auth"
import { AdminDonors } from "@/components/admin-donors"

export default async function Page() {
  const user = await requireUser("admin")
  if (!user) return null
  return <AdminDonors />
}
