"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Switch } from "@/components/ui/switch"

type Biller = {
  id: string
  username: string
  email: string
  fullName: string
  createdAt: string
  isActive: boolean
  lastLogin?: string
}

export default function UsersPage() {
  const [billers, setBillers] = useState<Biller[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)

  useEffect(() => {
    const stored = localStorage.getItem("billers")
    if (stored) {
      setBillers(JSON.parse(stored))
    } else {
      // Initialize with default biller account
      const defaultBillers: Biller[] = [
        {
          id: "1",
          username: "biller",
          email: "biller@pharmapos.com",
          fullName: "Default Biller",
          createdAt: new Date().toISOString(),
          isActive: true,
        },
      ]
      setBillers(defaultBillers)
      localStorage.setItem("billers", JSON.stringify(defaultBillers))
    }
  }, [])

  const saveBillers = (updatedBillers: Biller[]) => {
    setBillers(updatedBillers)
    localStorage.setItem("billers", JSON.stringify(updatedBillers))
  }

  const handleAddBiller = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)

    const newBiller: Biller = {
      id: Date.now().toString(),
      username: formData.get("username") as string,
      email: formData.get("email") as string,
      fullName: formData.get("fullName") as string,
      createdAt: new Date().toISOString(),
      isActive: true,
    }

    saveBillers([...billers, newBiller])
    setIsAddDialogOpen(false)
    e.currentTarget.reset()
  }

  const toggleBillerStatus = (id: string) => {
    saveBillers(billers.map((b) => (b.id === id ? { ...b, isActive: !b.isActive } : b)))
  }

  const deleteBiller = (id: string) => {
    if (confirm("Are you sure you want to delete this biller?")) {
      saveBillers(billers.filter((b) => b.id !== id))
    }
  }

  const filteredBillers = billers.filter(
    (b) =>
      b.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.fullName.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  return (
    <div className="p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Users</h1>
          <p className="text-slate-600">Manage biller accounts and permissions</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-emerald-600 hover:bg-emerald-700">
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Add Biller
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Add New Biller</DialogTitle>
              <DialogDescription>Create a new biller account for your pharmacy.</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleAddBiller} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="fullName">Full Name *</Label>
                <Input id="fullName" name="fullName" placeholder="John Doe" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="username">Username *</Label>
                <Input id="username" name="username" placeholder="johndoe" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email *</Label>
                <Input id="email" name="email" type="email" placeholder="john@example.com" required />
              </div>
              <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700">
                Create Biller Account
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="mb-6">
        <CardContent className="pt-6">
          <Input
            placeholder="Search by name, username, or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full"
          />
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredBillers.map((biller) => (
          <Card key={biller.id} className={!biller.isActive ? "opacity-60" : ""}>
            <CardContent className="pt-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-slate-700 rounded-full flex items-center justify-center">
                    <span className="text-lg font-medium text-white">{biller.fullName?.charAt(0).toUpperCase()}</span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900">{biller.fullName}</h3>
                    <p className="text-sm text-slate-500">@{biller.username}</p>
                  </div>
                </div>
                <Badge className={biller.isActive ? "bg-emerald-500 text-white" : "bg-slate-400 text-white"}>
                  {biller.isActive ? "Active" : "Disabled"}
                </Badge>
              </div>

              <div className="space-y-2 mb-4">
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                    />
                  </svg>
                  {biller.email}
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                  Joined {new Date(biller.createdAt).toLocaleDateString()}
                </div>
                {biller.lastLogin && (
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    Last login {new Date(biller.lastLogin).toLocaleDateString()}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-slate-200">
                <div className="flex items-center gap-2">
                  <Switch checked={biller.isActive} onCheckedChange={() => toggleBillerStatus(biller.id)} />
                  <span className="text-sm text-slate-600">{biller.isActive ? "Enabled" : "Disabled"}</span>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => deleteBiller(biller.id)}
                  className="text-red-600 hover:text-red-700 hover:bg-red-50"
                >
                  Delete
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredBillers.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center">
            <svg
              className="w-16 h-16 mx-auto text-slate-300 mb-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
              />
            </svg>
            <h3 className="text-lg font-semibold text-slate-900 mb-2">No billers found</h3>
            <p className="text-slate-600">
              {searchTerm ? "Try adjusting your search" : "Get started by adding your first biller"}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
