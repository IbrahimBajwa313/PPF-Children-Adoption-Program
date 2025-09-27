"use client"

import useSWR from "swr"
import type { Child, Donor } from "@/lib/types"
import { fetcher } from "@/lib/swr-fetcher"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useState } from "react"
import { api } from "@/lib/api"
import { useToast } from "@/components/ui/use-toast"

export function AdminChildren() {
  const { data: children } = useSWR<Child[]>("/api/children", fetcher)
  const { data: donors } = useSWR<Donor[]>("/api/donors", fetcher)
  const { mutate: mutateChildren } = useSWR<Child[]>("/api/children", fetcher)
  const { toast } = useToast()

  const [editing, setEditing] = useState<Child | null>(null)
  const [name, setName] = useState("")
  const [contactNo, setContactNo] = useState("")
  const [photoUrl, setPhotoUrl] = useState("")

  function startEdit(c: Child) {
    setEditing(c)
    setName(c.name)
    setContactNo(c.contactNo)
    setPhotoUrl(c.photoUrl || "")
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Children</CardTitle>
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
            {(children || []).map((c) => (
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
                <TableCell>{(donors || []).find((d) => d.id === c.donorId)?.name || "-"}</TableCell>
                <TableCell className="flex gap-2">
                  <Button size="sm" variant="secondary" onClick={() => startEdit(c)}>
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={async () => {
                      if (!confirm(`Delete child ${c.name}?`)) return
                      await api(`/api/children/${c.id}`, { method: "DELETE" })
                      mutateChildren()
                    }}
                  >
                    Delete
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {(!children || children.length === 0) && (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-sm text-muted-foreground">
                  No children found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
          </Table>
        </div>

        {editing && (
          <div className="mt-6 grid gap-3 border rounded-md p-4">
            <div className="font-medium">Edit Child</div>
            <label className="grid gap-1">
              <span className="text-sm">Name</span>
              <Input value={name} onChange={(e) => setName(e.target.value)} />
            </label>
            <label className="grid gap-1">
              <span className="text-sm">Contact No</span>
              <Input value={contactNo} onChange={(e) => setContactNo(e.target.value)} />
            </label>
            <label className="grid gap-1">
              <span className="text-sm">Photo URL (optional)</span>
              <Input value={photoUrl} onChange={(e) => setPhotoUrl(e.target.value)} />
            </label>
            <div className="flex items-center gap-2">
              <Button
                onClick={async () => {
                  try {
                    await api(`/api/children/${editing!.id}`, {
                      method: "PUT",
                      body: JSON.stringify({ name, contactNo, photoUrl: photoUrl || undefined }),
                    })
                    setEditing(null)
                    mutateChildren()
                    toast({ title: "Child updated" })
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
