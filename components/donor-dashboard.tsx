"use client"

import useSWR from "swr"
import { fetcher, api } from "@/lib/api"
import { useState, useMemo } from "react"
import type { Donor, Payment, Child } from "@/lib/types"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useToast } from "@/components/ui/use-toast"

type Me = { id: string; role: "donor" | "admin"; donorId?: string }

export default function DonorDashboard() {
  const { data: me } = useSWR<Me>("/api/auth/me", fetcher)
  const { data: donors } = useSWR<Donor[]>("/api/donors", fetcher)
  const { data: children } = useSWR<Child[]>("/api/children", fetcher)
  const { data: payments, mutate } = useSWR<Payment[]>("/api/payments", fetcher)
  const donor = useMemo(() => donors?.find((d) => d.id === me?.donorId), [donors, me?.donorId])
  const child = useMemo(() => children?.find((c) => c.id === donor?.childId), [children, donor?.childId])
  const myPayments = useMemo(() => payments?.filter((p) => p.donorId === donor?.id) || [], [payments, donor?.id])
  const { toast } = useToast()

  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle>My Adoption</CardTitle>
        </CardHeader>
        <CardContent className="grid md:grid-cols-2 gap-6">
          <div className="flex items-center gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={child?.photoUrl || "/placeholder.svg?height=96&width=96&query=child"}
              alt={child ? `Photo of ${child.name}` : "Child photo"}
              className="w-24 h-24 rounded-md object-cover"
            />
            <div className="text-sm">
              <div className="font-medium">{child?.name || "-"}</div>
              <div className="text-muted-foreground">{child?.contactNo || "-"}</div>
            </div>
          </div>
          <div className="text-sm">
            <div>
              Monthly Commitment: <span className="font-medium">₨ {donor?.monthlyAmount}</span>
            </div>
            <div>Category: {donor?.category === "before15" ? "Before 15th" : "End of Month"}</div>
          </div>
        </CardContent>
      </Card>

      <UploadPayment donorId={donor?.id} childId={child?.id} onUploaded={() => mutate()} />

      <Card>
        <CardHeader>
          <CardTitle>Payment History</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Receipt</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {myPayments.map((p) => (
                <TableRow key={p.id}>
                  <TableCell>{new Date(p.date).toLocaleDateString()}</TableCell>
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
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}

function UploadPayment({
  donorId,
  childId,
  onUploaded,
}: { donorId?: string; childId?: string; onUploaded: () => void }) {
  const [amount, setAmount] = useState<number | "">("")
  const [date, setDate] = useState<string>(new Date().toISOString().slice(0, 10))
  const [file, setFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  async function handleUpload() {
    if (!donorId) return
    setLoading(true)
    let receiptUrl: string | undefined = undefined
    if (file) {
      const b64 = await fileToBase64(file)
      receiptUrl = b64
    }
    try {
      await api("/api/payments", {
        method: "POST",
        body: JSON.stringify({
          donorId,
          childId,
          amount: Number(amount),
          date,
          receiptUrl,
        }),
      })
      toast({ title: "Payment uploaded (pending approval)" })
      setAmount("")
      setDate(new Date().toISOString().slice(0, 10))
      setFile(null)
      onUploaded()
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Upload Monthly Payment</CardTitle>
      </CardHeader>
      <CardContent className="grid md:grid-cols-4 gap-3">
        <label className="grid gap-1">
          <span className="text-sm">Date</span>
          <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
        <label className="grid gap-1">
          <span className="text-sm">Amount</span>
          <Input type="number" value={amount?.toString()} onChange={(e) => setAmount(Number(e.target.value))} />
        </label>
        <label className="grid gap-1">
          <span className="text-sm">Receipt (optional)</span>
          <Input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] || null)} />
        </label>
        <div className="flex items-end">
          <Button onClick={handleUpload} disabled={loading || !donorId || !amount}>
            {loading ? "Uploading..." : "Submit"}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}
