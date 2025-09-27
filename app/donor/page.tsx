import { requireUser } from "@/lib/auth"
import { redirect } from "next/navigation"
import DonorDashboard from "@/components/donor-dashboard"

export default async function DonorPage() {
  const user = await requireUser("donor")
  if (!user) redirect("/login")
  return <DonorDashboard />
}
