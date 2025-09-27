"use client"

import type React from "react"

import { useState } from "react"
import { useToast } from "@/hooks/use-toast"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent } from "@/components/ui/card"

type FormState = {
  fullName: string
  email: string
  whatsapp: string
  city: string
  amount: number | ""
  note: string
  agree: boolean
}

export default function DonorApplyForm() {
  const { toast } = useToast()
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState<FormState>({
    fullName: "",
    email: "",
    whatsapp: "",
    city: "",
    amount: "",
    note: "",
    agree: false,
  })

  const minAmount = 30000

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((f) => ({ ...f, [key]: value }))
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.fullName || !form.email || !form.whatsapp || !form.city) {
      toast({ title: "Missing details", description: "Please complete all required fields." })
      return
    }
    const amountNumber = typeof form.amount === "string" ? Number.parseInt(form.amount) : form.amount
    if (!amountNumber || isNaN(amountNumber) || amountNumber < minAmount) {
      toast({
        title: "Invalid amount",
        description: `Monthly pledge must be at least PKR ${minAmount.toLocaleString()}.`,
        variant: "destructive",
      })
      return
    }
    if (!form.agree) {
      toast({ title: "Agreement required", description: "Please agree to WhatsApp verification calls." })
      return
    }

    setSubmitting(true)
    try {
      const res = await fetch("/api/donor-applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: form.fullName,
          email: form.email,
          whatsapp: form.whatsapp,
          city: form.city,
          amount: amountNumber,
          note: form.note,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data?.error || "Submission failed")
      toast({
        title: "Application received",
        description: "Our admin team will review and get back to you shortly.",
      })
      setForm({
        fullName: "",
        email: "",
        whatsapp: "",
        city: "",
        amount: "",
        note: "",
        agree: false,
      })
    } catch (err: any) {
      toast({
        title: "Could not submit",
        description: err?.message || "Please try again later.",
        variant: "destructive",
      })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Card>
      <CardContent className="pt-6">
        <form onSubmit={onSubmit} className="grid gap-4 md:grid-cols-2">
          <div className="grid gap-2">
            <Label htmlFor="fullName">Full name</Label>
            <Input
              id="fullName"
              value={form.fullName}
              onChange={(e) => update("fullName", e.target.value)}
              placeholder="e.g., Ahmed Khan"
              required
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={form.email}
              onChange={(e) => update("email", e.target.value)}
              placeholder="you@example.com"
              required
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="whatsapp">WhatsApp number</Label>
            <Input
              id="whatsapp"
              value={form.whatsapp}
              onChange={(e) => update("whatsapp", e.target.value)}
              placeholder="+92 3xx xxxxxxx"
              required
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="city">City (Pakistan)</Label>
            <Input
              id="city"
              value={form.city}
              onChange={(e) => update("city", e.target.value)}
              placeholder="e.g., Lahore"
              required
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="amount">Monthly pledge (PKR)</Label>
            <Input
              id="amount"
              type="number"
              min={minAmount}
              value={form.amount as number | string}
              onChange={(e) => update("amount", e.target.value)}
              placeholder={`${minAmount}`}
              required
            />
          </div>
          <div className="grid gap-2 md:col-span-2">
            <Label htmlFor="note">Message (optional)</Label>
            <Textarea
              id="note"
              value={form.note}
              onChange={(e) => update("note", e.target.value)}
              placeholder="Any preferences or notes you'd like to share"
              rows={4}
            />
          </div>
          <div className="md:col-span-2 flex items-center gap-2">
            <input
              id="agree"
              type="checkbox"
              className="h-4 w-4 accent-primary"
              checked={form.agree}
              onChange={(e) => update("agree", e.target.checked)}
            />
            <Label htmlFor="agree" className="text-sm text-muted-foreground">
              I agree to WhatsApp video verification with the guardian and child.
            </Label>
          </div>
          <div className="md:col-span-2">
            <Button type="submit" disabled={submitting}>
              {submitting ? "Submitting..." : "Submit application"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
