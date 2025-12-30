"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

type Medicine = {
  id: string
  name: string
  genericName: string
  category: string
  manufacturer: string
  price: number
  stock: number
  minStock: number
  expiryDate: string
  batchNumber: string
}

export default function MedicinesPage() {
  const [medicines, setMedicines] = useState<Medicine[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [stockFilter, setStockFilter] = useState("all")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [editingMedicine, setEditingMedicine] = useState<Medicine | null>(null)
  const [editingStock, setEditingStock] = useState<string | null>(null)
  const [stockValue, setStockValue] = useState("")

  useEffect(() => {
    const stored = localStorage.getItem("medicines")
    if (stored) {
      setMedicines(JSON.parse(stored))
    }
  }, [])

  const saveMedicines = (updatedMedicines: Medicine[]) => {
    setMedicines(updatedMedicines)
    localStorage.setItem("medicines", JSON.stringify(updatedMedicines))
  }

  const handleAddMedicine = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)

    const newMedicine: Medicine = {
      id: Date.now().toString(),
      name: formData.get("name") as string,
      genericName: formData.get("genericName") as string,
      category: formData.get("category") as string,
      manufacturer: formData.get("manufacturer") as string,
      price: Number.parseFloat(formData.get("price") as string),
      stock: Number.parseInt(formData.get("stock") as string),
      minStock: Number.parseInt(formData.get("minStock") as string),
      expiryDate: formData.get("expiryDate") as string,
      batchNumber: formData.get("batchNumber") as string,
    }

    saveMedicines([...medicines, newMedicine])
    setIsAddDialogOpen(false)
    e.currentTarget.reset()
  }

  const handleUpdateMedicine = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!editingMedicine) return

    const formData = new FormData(e.currentTarget)

    const updatedMedicine: Medicine = {
      ...editingMedicine,
      name: formData.get("name") as string,
      genericName: formData.get("genericName") as string,
      category: formData.get("category") as string,
      manufacturer: formData.get("manufacturer") as string,
      price: Number.parseFloat(formData.get("price") as string),
      stock: Number.parseInt(formData.get("stock") as string),
      minStock: Number.parseInt(formData.get("minStock") as string),
      expiryDate: formData.get("expiryDate") as string,
      batchNumber: formData.get("batchNumber") as string,
    }

    saveMedicines(medicines.map((m) => (m.id === editingMedicine.id ? updatedMedicine : m)))
    setEditingMedicine(null)
  }

  const handleInlineStockUpdate = (id: string) => {
    const newStock = Number.parseInt(stockValue)
    if (isNaN(newStock) || newStock < 0) return

    saveMedicines(medicines.map((m) => (m.id === id ? { ...m, stock: newStock } : m)))
    setEditingStock(null)
    setStockValue("")
  }

  const handleDeleteMedicine = (id: string) => {
    if (confirm("Are you sure you want to delete this medicine?")) {
      saveMedicines(medicines.filter((m) => m.id !== id))
    }
  }

  const categories = Array.from(new Set(medicines.map((m) => m.category)))

  const filteredMedicines = medicines.filter((m) => {
    const matchesSearch =
      m.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.genericName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.category.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesCategory = categoryFilter === "all" || m.category === categoryFilter

    const matchesStock =
      stockFilter === "all" ||
      (stockFilter === "low" && m.stock <= m.minStock && m.stock > 0) ||
      (stockFilter === "out" && m.stock === 0) ||
      (stockFilter === "in" && m.stock > m.minStock)

    return matchesSearch && matchesCategory && matchesStock
  })

  const getStockStatus = (stock: number, minStock: number) => {
    if (stock === 0) return { label: "Out of Stock", color: "bg-red-500" }
    if (stock <= minStock) return { label: "Low Stock", color: "bg-orange-500" }
    return { label: "In Stock", color: "bg-emerald-500" }
  }

  const isExpiringSoon = (expiryDate: string) => {
    const expiry = new Date(expiryDate)
    const today = new Date()
    const daysUntilExpiry = Math.floor((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
    return daysUntilExpiry <= 30 && daysUntilExpiry >= 0
  }

  const MedicineForm = ({
    medicine,
    onSubmit,
  }: { medicine?: Medicine; onSubmit: (e: React.FormEvent<HTMLFormElement>) => void }) => (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="name">Medicine Name *</Label>
          <Input id="name" name="name" defaultValue={medicine?.name} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="genericName">Generic Name *</Label>
          <Input id="genericName" name="genericName" defaultValue={medicine?.genericName} required />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="category">Category *</Label>
          <Input id="category" name="category" defaultValue={medicine?.category} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="manufacturer">Manufacturer *</Label>
          <Input id="manufacturer" name="manufacturer" defaultValue={medicine?.manufacturer} required />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label htmlFor="price">Price ($) *</Label>
          <Input id="price" name="price" type="number" step="0.01" defaultValue={medicine?.price} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="stock">Stock Quantity *</Label>
          <Input id="stock" name="stock" type="number" defaultValue={medicine?.stock} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="minStock">Min Stock *</Label>
          <Input id="minStock" name="minStock" type="number" defaultValue={medicine?.minStock} required />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="expiryDate">Expiry Date *</Label>
          <Input id="expiryDate" name="expiryDate" type="date" defaultValue={medicine?.expiryDate} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="batchNumber">Batch Number *</Label>
          <Input id="batchNumber" name="batchNumber" defaultValue={medicine?.batchNumber} required />
        </div>
      </div>

      <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700">
        {medicine ? "Update Medicine" : "Add Medicine"}
      </Button>
    </form>
  )

  return (
    <div className="p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Medicines</h1>
          <p className="text-slate-600">Manage your pharmacy inventory</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-emerald-600 hover:bg-emerald-700">
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Add Medicine
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Add New Medicine</DialogTitle>
              <DialogDescription>Enter the details of the new medicine to add to inventory.</DialogDescription>
            </DialogHeader>
            <MedicineForm onSubmit={handleAddMedicine} />
          </DialogContent>
        </Dialog>
      </div>

      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="flex gap-4">
            <div className="flex-1">
              <Input
                placeholder="Search by name, generic name, or category..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full"
              />
            </div>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={stockFilter} onValueChange={setStockFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Stock Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Stock</SelectItem>
                <SelectItem value="in">In Stock</SelectItem>
                <SelectItem value="low">Low Stock</SelectItem>
                <SelectItem value="out">Out of Stock</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {filteredMedicines.length === 0 ? (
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
                d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"
              />
            </svg>
            <h3 className="text-lg font-semibold text-slate-900 mb-2">No medicines found</h3>
            <p className="text-slate-600 mb-4">
              {searchTerm ? "Try adjusting your search" : "Get started by adding your first medicine"}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                    Medicine
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                    Category
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                    Price
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                    Stock
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                    Expiry
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-slate-600 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredMedicines.map((medicine) => {
                  const status = getStockStatus(medicine.stock, medicine.minStock)
                  const expiringSoon = isExpiringSoon(medicine.expiryDate)
                  return (
                    <tr key={medicine.id} className="hover:bg-slate-50">
                      <td className="px-6 py-4">
                        <div>
                          <div className="font-medium text-slate-900">{medicine.name}</div>
                          <div className="text-sm text-slate-500">{medicine.genericName}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-900">{medicine.category}</td>
                      <td className="px-6 py-4 text-sm font-medium text-slate-900">${medicine.price.toFixed(2)}</td>
                      <td className="px-6 py-4">
                        {editingStock === medicine.id ? (
                          <div className="flex items-center gap-2">
                            <Input
                              type="number"
                              value={stockValue}
                              onChange={(e) => setStockValue(e.target.value)}
                              className="w-20 h-8"
                              autoFocus
                            />
                            <Button
                              size="sm"
                              onClick={() => handleInlineStockUpdate(medicine.id)}
                              className="h-8 bg-emerald-600 hover:bg-emerald-700"
                            >
                              Save
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => {
                                setEditingStock(null)
                                setStockValue("")
                              }}
                              className="h-8"
                            >
                              Cancel
                            </Button>
                          </div>
                        ) : (
                          <div
                            className="cursor-pointer group"
                            onClick={() => {
                              setEditingStock(medicine.id)
                              setStockValue(medicine.stock.toString())
                            }}
                          >
                            <div className="text-sm font-medium text-slate-900 group-hover:text-blue-600">
                              {medicine.stock}
                              <svg
                                className="w-3 h-3 inline-block ml-1 opacity-0 group-hover:opacity-100"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                                />
                              </svg>
                            </div>
                            <div className="text-xs text-slate-500">Min: {medicine.minStock}</div>
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-slate-900">
                          {new Date(medicine.expiryDate).toLocaleDateString()}
                        </div>
                        {expiringSoon && <Badge className="bg-orange-500 text-white text-xs mt-1">Expiring Soon</Badge>}
                      </td>
                      <td className="px-6 py-4">
                        <Badge className={`${status.color} text-white`}>{status.label}</Badge>
                      </td>
                      <td className="px-6 py-4 text-right space-x-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setEditingMedicine(medicine)}
                          className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                        >
                          Edit
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteMedicine(medicine.id)}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          Delete
                        </Button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Dialog open={!!editingMedicine} onOpenChange={() => setEditingMedicine(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Medicine</DialogTitle>
            <DialogDescription>Update the details of the medicine.</DialogDescription>
          </DialogHeader>
          <MedicineForm medicine={editingMedicine || undefined} onSubmit={handleUpdateMedicine} />
        </DialogContent>
      </Dialog>
    </div>
  )
}
