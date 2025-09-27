"use client"

import useSWR from "swr"
import { api } from "@/lib/api"
import { fetcher } from "@/lib/swr-fetcher"
import { useMemo, useState } from "react"
import type { Donor, DonorCategory, Child, Payment } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useToast } from "@/components/ui/use-toast"

type DonorFormState = Partial<Donor>

export default function AdminDashboard() {
  const { data: donors, mutate: mutateDonors } = useSWR<Donor[]>("/api/donors", fetcher)
  const { data: children, mutate: mutateChildren } = useSWR<Child[]>("/api/children", fetcher)
  const { data: payments, mutate: mutatePayments } = useSWR<Payment[]>("/api/payments", fetcher)
  const [filter, setFilter] = useState<DonorCategory | "all">("all")
  const [editing, setEditing] = useState<Donor | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [form, setForm] = useState<DonorFormState>({})
  const { toast } = useToast()

  const filteredDonors = useMemo(() => {
    if (!donors) return []
    if (filter === "all") return donors
    return donors.filter((d) => d.category === filter)
  }, [donors, filter])

  async function saveDonor() {
    try {
      // Basic client-side validation to prevent bad requests
      if (!form.name || !form.contactNo || !form.address || !form.category) {
        throw new Error("Please fill in name, contact, address, and category.")
      }
      const monthly = Number(form.monthlyAmount)
      if (!monthly || isNaN(monthly) || monthly <= 0) {
        throw new Error("Monthly amount must be a positive number.")
      }
      const payload = { ...form, monthlyAmount: monthly }
      if (editing) {
        await api(`/api/donors/${editing.id}`, { method: "PUT", body: JSON.stringify(payload) })
      } else {
        await api(`/api/donors`, { method: "POST", body: JSON.stringify(payload) })
      }
      toast({ title: "Donor saved" })
      setEditing(null)
      setForm({})
      mutateDonors()
      mutateChildren()
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" })
    }
  }

  async function deleteDonor(d: Donor) {
    if (!confirm(`Delete donor ${d.name}?`)) return
    try {
      await api(`/api/donors/${d.id}`, { method: "DELETE" })
      toast({ title: "Donor deleted" })
      mutateDonors()
      mutateChildren()
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" })
    }
  }

  function startEdit(d?: Donor) {
    setEditing(d || null)
    setForm(
      d || {
        name: "",
        contactNo: "",
        address: "",
        monthlyAmount: 0,
        category: "before15",
        childId: undefined,
      },
    )
    setFormOpen(true)
  }

  async function saveChild(c?: Partial<Child>) {
    try {
      if ((c?.id as string) && c?.id) {
        await api(`/api/children/${c.id}`, { method: "PUT", body: JSON.stringify(c) })
      } else {
        await api(`/api/children`, { method: "POST", body: JSON.stringify(c) })
      }
      toast({ title: "Child saved" })
      mutateChildren()
      mutateDonors()
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" })
    }
  }

  async function deleteChild(c: Child) {
    if (!confirm(`Delete child ${c.name}?`)) return
    try {
      await api(`/api/children/${c.id}`, { method: "DELETE" })
      toast({ title: "Child deleted" })
      mutateChildren()
      mutateDonors()
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" })
    }
  }

  async function updatePaymentStatus(p: Payment, status: "approved" | "rejected") {
    try {
      await api(`/api/payments/${p.id}`, { method: "PUT", body: JSON.stringify({ status }) })
      toast({ title: `Payment ${status}` })
      mutatePayments()
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" })
    }
  }

  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-balance">Donors</CardTitle>
          <div className="flex items-center gap-2">
            <Select value={filter} onValueChange={(v: any) => setFilter(v)}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Filter category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="before15">Before 15th</SelectItem>
                <SelectItem value="endOfMonth">End of Month</SelectItem>
              </SelectContent>
            </Select>
            <Button onClick={() => startEdit()}>Add Donor</Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table className="min-w-[720px] text-sm">
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Address</TableHead>
                  <TableHead>Monthly</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Child</TableHead>
                  <TableHead>Paid (This Month)</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredDonors?.map((d) => {
                  // paid status from API provides derived field? For simplicity, show via payments
                  // We'll compute in UI by checking payments dataset.
                  const now = new Date()
                  const yyyyMm = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`
                  const paid = payments?.some(
                    (p) => p.donorId === d.id && p.status === "approved" && p.date.startsWith(yyyyMm),
                  )
                  return (
                    <TableRow key={d.id} className={`${paid ? "" : "bg-accent/40"} hover:bg-accent/60`}>
                      <TableCell>{d.name}</TableCell>
                      <TableCell>{d.contactNo}</TableCell>
                      <TableCell className="max-w-[220px] truncate">{d.address}</TableCell>
                      <TableCell>₨ {d.monthlyAmount.toLocaleString()}</TableCell>
                      <TableCell>{d.category === "before15" ? "Before 15th" : "End of Month"}</TableCell>
                      <TableCell>{children?.find((c) => c.id === d.childId)?.name || "-"}</TableCell>
                      <TableCell>{paid ? "Paid" : "Pending"}</TableCell>
                      <TableCell className="flex gap-2">
                        <Button size="sm" variant="secondary" onClick={() => startEdit(d)}>
                          Edit
                        </Button>
                        <Button size="sm" variant="destructive" onClick={() => deleteDonor(d)}>
                          Delete
                        </Button>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>
          {formOpen && (
            <div className="mt-6 grid gap-3 border rounded-md p-4">
              <div className="font-medium">{editing?.id ? "Edit Donor" : "Add Donor"}</div>
              <label className="grid gap-1">
                <span className="text-sm">Name</span>
                <Input value={form.name || ""} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </label>
              <label className="grid gap-1">
                <span className="text-sm">Contact No</span>
                <Input value={form.contactNo || ""} onChange={(e) => setForm({ ...form, contactNo: e.target.value })} />
              </label>
              <label className="grid gap-1">
                <span className="text-sm">Address</span>
                <Input value={form.address || ""} onChange={(e) => setForm({ ...form, address: e.target.value })} />
              </label>
              <label className="grid gap-1">
                <span className="text-sm">Monthly Amount</span>
                <Input
                  type="number"
                  value={form.monthlyAmount !== undefined ? String(form.monthlyAmount) : ""}
                  onChange={(e) => setForm({ ...form, monthlyAmount: Number(e.target.value) })}
                />
              </label>
              <div className="grid gap-1">
                <span className="text-sm">Category</span>
                <Select
                  value={form.category || "before15"}
                  onValueChange={(v: DonorCategory) => setForm({ ...form, category: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="before15">Before 15th</SelectItem>
                    <SelectItem value="endOfMonth">End of Month</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-1">
                <span className="text-sm">Assign Child</span>
                <Select
                  value={form.childId || "unassigned"}
                  onValueChange={(v) => setForm({ ...form, childId: v === "unassigned" ? undefined : v })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a child" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="unassigned">Unassigned</SelectItem>
                    {children?.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center gap-2">
                <Button onClick={saveDonor}>Save</Button>
                <Button
                  variant="secondary"
                  onClick={() => {
                    setEditing(null)
                    setForm({})
                    setFormOpen(false)
                  }}
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex items-center justify-between">
          <CardTitle>Children</CardTitle>
          <AddChild onSave={saveChild} />
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table className="min-w-[640px] text-sm">
              <TableHeader>
                <TableRow>
                  <TableHead>Photo</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Donor</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {children?.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={c.photoUrl || "/placeholder.svg?height=48&width=48&query=child"}
                        alt={`Photo of ${c.name}`}
                        className="w-12 h-12 rounded-md object-cover"
                      />
                    </TableCell>
                    <TableCell>{c.name}</TableCell>
                    <TableCell>{c.contactNo}</TableCell>
                    <TableCell>{donors?.find((d) => d.id === c.donorId)?.name || "-"}</TableCell>
                    <TableCell className="flex gap-2">
                      <EditChild child={c} onSave={saveChild} />
                      <Button variant="destructive" size="sm" onClick={() => deleteChild(c)}>
                        Delete
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Payments</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table className="min-w-[720px] text-sm">
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Donor</TableHead>
                  <TableHead>Child</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Receipt</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payments?.map((p) => {
                  const donor = donors?.find((d) => d.id === p.donorId)
                  const child = children?.find((c) => c.id === p.childId)
                  return (
                    <TableRow key={p.id}>
                      <TableCell>{new Date(p.date).toLocaleDateString()}</TableCell>
                      <TableCell>{donor?.name || "-"}</TableCell>
                      <TableCell>{child?.name || "-"}</TableCell>
                      <TableCell>₨ {p.amount}</TableCell>
                      <TableCell
                        className={
                          p.status === "approved" ? "text-green-600" : p.status === "rejected" ? "text-destructive" : ""
                        }
                      >
                        {p.status}
                      </TableCell>
                      <TableCell>
                        {p.receiptUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={p.receiptUrl || "/placeholder.svg"}
                            alt="Receipt"
                            className="w-12 h-12 object-cover rounded"
                          />
                        ) : (
                          "-"
                        )}
                      </TableCell>
                      <TableCell className="flex gap-2">
                        {p.status === "pending" && (
                          <>
                            <Button size="sm" onClick={() => updatePaymentStatus(p, "approved")}>
                              Approve
                            </Button>
                            <Button size="sm" variant="destructive" onClick={() => updatePaymentStatus(p, "rejected")}>
                              Reject
                            </Button>
                          </>
                        )}
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function AddChild({ onSave }: { onSave: (c: Partial<Child>) => Promise<void> }) {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState("")
  const [contactNo, setContactNo] = useState("")
  const [photoUrl, setPhotoUrl] = useState("")

  async function fileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result as string)
      reader.onerror = (e) => reject(e)
      reader.readAsDataURL(file)
    })
  }
  return (
    <div className="flex items-center gap-2">
      <Button onClick={() => setOpen((o) => !o)}>{open ? "Close" : "Add Child"}</Button>
      {open && (
        <div className="grid gap-2 border rounded-md p-3">
          <Input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
          <Input placeholder="Contact No" value={contactNo} onChange={(e) => setContactNo(e.target.value)} />
          <div className="grid gap-1">
            <span className="text-sm text-muted-foreground">Photo (optional)</span>
            <Input placeholder="Photo URL (optional)" value={photoUrl} onChange={(e) => setPhotoUrl(e.target.value)} />
            <input
              type="file"
              accept="image/*"
              onChange={async (e) => {
                const file = e.target.files?.[0]
                if (file) {
                  const b64 = await fileToBase64(file)
                  setPhotoUrl(b64)
                }
              }}
            />
          </div>
          <div className="flex gap-2">
            <Button
              onClick={async () => {
                await onSave({ name, contactNo, photoUrl: photoUrl || undefined })
                setName("")
                setContactNo("")
                setPhotoUrl("")
                setOpen(false)
              }}
            >
              Save
            </Button>
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Cancel
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}

function EditChild({ child, onSave }: { child: Child; onSave: (c: Partial<Child>) => Promise<void> }) {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState(child.name)
  const [contactNo, setContactNo] = useState(child.contactNo)
  const [photoUrl, setPhotoUrl] = useState(child.photoUrl || "")

  async function fileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result as string)
      reader.onerror = (e) => reject(e)
      reader.readAsDataURL(file)
    })
  }
  return (
    <>
      <Button variant="secondary" size="sm" onClick={() => setOpen((o) => !o)}>
        {open ? "Close" : "Edit"}
      </Button>
      {open && (
        <div className="grid gap-2 border rounded-md p-3 mt-2">
          <Input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
          <Input placeholder="Contact No" value={contactNo} onChange={(e) => setContactNo(e.target.value)} />
          <div className="grid gap-1">
            <span className="text-sm text-muted-foreground">Photo (optional)</span>
            <Input placeholder="Photo URL (optional)" value={photoUrl} onChange={(e) => setPhotoUrl(e.target.value)} />
            <input
              type="file"
              accept="image/*"
              onChange={async (e) => {
                const file = e.target.files?.[0]
                if (file) {
                  const b64 = await fileToBase64(file)
                  setPhotoUrl(b64)
                }
              }}
            />
          </div>
          <div className="flex gap-2">
            <Button
              onClick={async () => {
                await onSave({ id: child.id, name, contactNo, photoUrl: photoUrl || undefined })
                setOpen(false)
              }}
            >
              Save
            </Button>
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Cancel
            </Button>
          </div>
        </div>
      )}
    </>
  )
}
