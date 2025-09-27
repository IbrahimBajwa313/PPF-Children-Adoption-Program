import { requireUser } from "@/lib/auth"
import { AdminChildren } from "@/components/admin-children"

export default async function Page() {
  const user = await requireUser("admin")
  if (!user) return null
  return <AdminChildren />
}
