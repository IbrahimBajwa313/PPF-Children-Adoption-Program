"use client"

import useSWR from "swr"
import type { Payment, Donor, Child } from "@/lib/types"
import { fetcher } from "@/lib/swr-fetcher"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { api } from "@/lib/api"

export function AdminPayments() {
  const { data: payments, mutate } = useSWR<Payment[]>("/api/payments", fetcher)
  const { data: donors } = useSWR<Donor[]>("/api/donors", fetcher)
  const { data: children } = useSWR<Child[]>("/api/children", fetcher)

  async function updateStatus(p: Payment, status: "approved" | "rejected") {
    await api(`/api/payments/${p.id}`, { method: "PUT", body: JSON.stringify({ status }) })
    await mutate()
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Payments</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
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
            {(payments || []).map((p) => {
              const donor = (donors || []).find((d) => d.id === p.donorId)
              const child = (children || []).find((c) => c.id === p.childId)
              return (
                <TableRow key={p.id}>
                  <TableCell>{new Date(p.date).toLocaleDateString()}</TableCell>
                  <TableCell>{donor?.name || "-"}</TableCell>
                  <TableCell>{child?.name || "-"}</TableCell>
                  <TableCell>₨ {p.amount.toLocaleString()}</TableCell>
                  <TableCell>{p.status}</TableCell>
                  <TableCell>
                    {p.receiptUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={p.receiptUrl} alt="Receipt" className="w-12 h-12 object-cover rounded" />
                    ) : (
                      "-"
                    )}
                  </TableCell>
                  <TableCell className="flex gap-2">
                    {p.status === "pending" && (
                      <>
                        <Button size="sm" onClick={() => updateStatus(p, "approved")}>Approve</Button>
                        <Button size="sm" variant="destructive" onClick={() => updateStatus(p, "rejected")}>Reject</Button>
                      </>
                    )}
                  </TableCell>
                </TableRow>
              )
            })}
            {(!payments || payments.length === 0) && (
              <TableRow>
                <TableCell colSpan={7} className="text-center text-sm text-muted-foreground">No payments yet.</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
