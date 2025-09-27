import { requireUser } from "@/lib/auth"
import { AdminApplications } from "@/components/admin-applications"

export default async function Page() {
  const user = await requireUser("admin")
  if (!user) return null
  return <AdminApplications />
}
