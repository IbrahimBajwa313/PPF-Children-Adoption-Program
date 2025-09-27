"use client"

import useSWR from "swr"
import type { Donor, Child, Payment } from "@/lib/types"
import { fetcher } from "@/lib/swr-fetcher"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useState } from "react"
import { api } from "@/lib/api"
import { useToast } from "@/components/ui/use-toast"

export function AdminDonors() {
  const { data: donors } = useSWR<Donor[]>("/api/donors", fetcher)
  const { data: children } = useSWR<Child[]>("/api/children", fetcher)
  const { data: payments } = useSWR<Payment[]>("/api/payments", fetcher)
  const { mutate: mutateDonors } = useSWR<Donor[]>("/api/donors", fetcher)
  const { mutate: mutateChildren } = useSWR<Child[]>("/api/children", fetcher)
  const { toast } = useToast()

  const [editing, setEditing] = useState<Donor | null>(null)
  const [form, setForm] = useState<Partial<Donor>>({})

  const now = new Date()
  const yyyyMm = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`

  return (
    <Card>
      <CardHeader>
        <CardTitle>Donors</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table className="min-w-[840px] text-sm">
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
              {(donors || []).map((d) => {
                const child = (children || []).find((c) => c.id === d.childId)
                const paid = (payments || []).some(
                  (p) => p.donorId === d.id && p.status === "approved" && p.date.startsWith(yyyyMm),
                )
                return (
                  <TableRow key={d.id} className={paid ? "" : "bg-accent/30"}>
                    <TableCell>{d.name}</TableCell>
                    <TableCell>{d.contactNo}</TableCell>
                    <TableCell className="max-w-[200px] truncate">{d.address}</TableCell>
                    <TableCell>₨ {d.monthlyAmount.toLocaleString()}</TableCell>
                    <TableCell>{d.category === "before15" ? "Before 15th" : "End of Month"}</TableCell>
                    <TableCell>{child?.name || "-"}</TableCell>
                    <TableCell>{paid ? "Paid" : "Pending"}</TableCell>
                    <TableCell className="flex gap-2">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          setEditing(d)
                          setForm(d)
                        }}
                      >
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={async () => {
                          if (!confirm(`Delete donor ${d.name}?`)) return
                          await api(`/api/donors/${d.id}`, { method: "DELETE" })
                          mutateDonors()
                          mutateChildren()
                        }}
                      >
                        Delete
                      </Button>
                    </TableCell>
                  </TableRow>
                )
              })}
              {(!donors || donors.length === 0) && (
                <TableRow>
                  <TableCell colSpan={8} className="text-center text-sm text-muted-foreground">
                    No donors found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        {editing && (
          <div className="mt-6 grid gap-3 border rounded-md p-4">
            <div className="font-medium">Edit Donor</div>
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
                onValueChange={(v: Donor["category"]) => setForm({ ...form, category: v })}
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
                  {(children || []).map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-2">
              <Button
                onClick={async () => {
                  try {
                    if (!form.name || !form.contactNo || !form.address || !form.category) {
                      throw new Error("Please fill in name, contact, address, and category.")
                    }
                    const monthly = Number(form.monthlyAmount)
                    if (!monthly || isNaN(monthly) || monthly <= 0) {
                      throw new Error("Monthly amount must be a positive number.")
                    }
                    await api(`/api/donors/${editing!.id}`, { method: "PUT", body: JSON.stringify({ ...form, monthlyAmount: monthly }) })
                    setEditing(null)
                    setForm({})
                    mutateDonors()
                    mutateChildren()
                    toast({ title: "Donor updated" })
                  } catch (e: any) {
                    toast({ title: "Error", description: e.message, variant: "destructive" })
                  }
                }}
              >
                Save
              </Button>
              <Button
                variant="secondary"
                onClick={() => {
                  setEditing(null)
                  setForm({})
                }}
              >
                Cancel
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
