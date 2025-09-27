import { requireUser } from "@/lib/auth"
import { AdminPayments } from "@/components/admin-payments"

export default async function Page() {
  const user = await requireUser("admin")
  if (!user) return null
  return <AdminPayments />
}
