"use client"

import useSWR from "swr"
import type { DonorApplication, Donor, Child } from "@/lib/types"
import { fetcher } from "@/lib/swr-fetcher"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useState } from "react"
import { api } from "@/lib/api"
import { useToast } from "@/components/ui/use-toast"

export function AdminApplications() {
  const { data: appsData } = useSWR<DonorApplication[]>("/api/donor-applications", fetcher)
  const { data: children } = useSWR<Child[]>("/api/children", fetcher)
  const apps = appsData || []

  const [openFor, setOpenFor] = useState<string | null>(null)
  const [form, setForm] = useState<Partial<Donor>>({})
  const { toast } = useToast()

  function startCreateDonor(a: DonorApplication) {
    setOpenFor(a.id)
    setForm({
      name: a.fullName,
      contactNo: a.whatsapp,
      address: a.city,
      monthlyAmount: a.amount,
      category: "before15",
      childId: undefined,
    })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>New Donor Applications</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table className="min-w-[900px] text-sm">
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Full Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>WhatsApp</TableHead>
                <TableHead>City</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Note</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {apps.map((a) => (
                <>
                  <TableRow key={a.id}>
                    <TableCell>{new Date(a.createdAt).toLocaleString()}</TableCell>
                    <TableCell>{a.fullName}</TableCell>
                    <TableCell>{a.email}</TableCell>
                    <TableCell>{a.whatsapp}</TableCell>
                    <TableCell>{a.city}</TableCell>
                    <TableCell>₨ {a.amount.toLocaleString()}</TableCell>
                    <TableCell className="max-w-[300px] truncate">{a.note || "-"}</TableCell>
                    <TableCell>
                      <Button size="sm" onClick={() => startCreateDonor(a)}>Create Donor</Button>
                    </TableCell>
                  </TableRow>
                  {openFor === a.id && (
                    <TableRow>
                      <TableCell colSpan={8}>
                        <div className="grid gap-3 border rounded-md p-4">
                          <div className="font-medium">Create Donor</div>
                          <div className="grid gap-2 md:grid-cols-2">
                            <label className="grid gap-1">
                              <span className="text-xs">Name</span>
                              <Input value={form.name || ""} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                            </label>
                            <label className="grid gap-1">
                              <span className="text-xs">Contact No</span>
                              <Input
                                value={form.contactNo || ""}
                                onChange={(e) => setForm({ ...form, contactNo: e.target.value })}
                              />
                            </label>
                            <label className="grid gap-1 md:col-span-2">
                              <span className="text-xs">Address</span>
                              <Input
                                value={form.address || ""}
                                onChange={(e) => setForm({ ...form, address: e.target.value })}
                              />
                            </label>
                            <label className="grid gap-1">
                              <span className="text-xs">Monthly Amount</span>
                              <Input
                                type="number"
                                value={form.monthlyAmount !== undefined ? String(form.monthlyAmount) : ""}
                                onChange={(e) => setForm({ ...form, monthlyAmount: Number(e.target.value) })}
                              />
                            </label>
                            <div className="grid gap-1">
                              <span className="text-xs">Category</span>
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
                              <span className="text-xs">Assign Child (optional)</span>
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
                                  await api(`/api/donors`, { method: "POST", body: JSON.stringify({ ...form, monthlyAmount: monthly }) })
                                  setOpenFor(null)
                                  setForm({})
                                  toast({ title: "Donor created" })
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
                                setOpenFor(null)
                                setForm({})
                              }}
                            >
                              Cancel
                            </Button>
                          </div>
                        </div>
                      </TableCell>
                    </TableRow>
                  )}
                </>
              ))}
              {apps.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} className="text-center text-sm text-muted-foreground">
                    No applications yet.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  )
}
