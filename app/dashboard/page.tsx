"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

type User = {
  username: string
  role: "admin" | "biller"
}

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

type CartItem = {
  medicine: Medicine
  quantity: number
}

type Transaction = {
  id: string
  date: string
  items: CartItem[]
  subtotal: number
  tax: number
  total: number
  paymentMethod: string
  customerName?: string
}

export default function DashboardPage() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [medicines, setMedicines] = useState<Medicine[]>([])
  const [transactions, setTransactions] = useState<Transaction[]>([])

  useEffect(() => {
    const userData = localStorage.getItem("user")
    if (userData) {
      setUser(JSON.parse(userData))
    }

    const storedMedicines = localStorage.getItem("medicines")
    if (storedMedicines) {
      setMedicines(JSON.parse(storedMedicines))
    }

    const storedTransactions = localStorage.getItem("transactions")
    if (storedTransactions) {
      setTransactions(JSON.parse(storedTransactions))
    }
  }, [])

  // Calculate metrics
  const totalSales = transactions.reduce((sum, t) => sum + t.total, 0)
  const totalItemsSold = transactions.reduce((sum, t) => sum + t.items.reduce((s, i) => s + i.quantity, 0), 0)
  const lowStockItems = medicines.filter((m) => m.stock <= m.minStock && m.stock > 0)
  const outOfStockItems = medicines.filter((m) => m.stock === 0)
  const totalProducts = medicines.length

  // Get recent transactions
  const recentTransactions = [...transactions]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5)

  // Calculate today's sales
  const today = new Date().toDateString()
  const todaySales = transactions
    .filter((t) => new Date(t.date).toDateString() === today)
    .reduce((sum, t) => sum + t.total, 0)

  const getExpiringSoonItems = () => {
    const today = new Date()
    const thirtyDaysFromNow = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000)
    return medicines.filter((m) => {
      const expiryDate = new Date(m.expiryDate)
      return expiryDate >= today && expiryDate <= thirtyDaysFromNow
    })
  }

  const expiringSoonItems = getExpiringSoonItems()

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-slate-600">Welcome back, {user?.username}</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Total Sales</CardTitle>
            <svg className="w-5 h-5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">${totalSales.toFixed(2)}</div>
            <p className="text-xs text-emerald-600 mt-1">Today: ${todaySales.toFixed(2)}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Items Sold</CardTitle>
            <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
              />
            </svg>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">{totalItemsSold}</div>
            <p className="text-xs text-slate-500 mt-1">{transactions.length} transactions</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Low Stock Items</CardTitle>
            <svg className="w-5 h-5 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">{lowStockItems.length}</div>
            <p className="text-xs text-red-600 mt-1">Out of stock: {outOfStockItems.length}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Total Products</CardTitle>
            <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
              />
            </svg>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">{totalProducts}</div>
            <p className="text-xs text-slate-500 mt-1">{medicines.filter((m) => m.stock > 0).length} in stock</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Transactions */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Transactions</CardTitle>
          </CardHeader>
          <CardContent>
            {recentTransactions.length === 0 ? (
              <div className="py-8 text-center text-slate-500">No transactions yet</div>
            ) : (
              <div className="space-y-3">
                {recentTransactions.map((transaction) => (
                  <div key={transaction.id} className="p-3 bg-slate-50 rounded-lg">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <div className="font-medium text-sm text-slate-900">
                          {transaction.customerName || "Walk-in Customer"}
                        </div>
                        <div className="text-xs text-slate-500">{new Date(transaction.date).toLocaleString()}</div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-emerald-600">${transaction.total.toFixed(2)}</div>
                        <Badge variant="outline" className="mt-1 text-xs">
                          {transaction.paymentMethod}
                        </Badge>
                      </div>
                    </div>
                    <div className="text-xs text-slate-500">
                      {transaction.items.length} item(s) • {transaction.items.reduce((s, i) => s + i.quantity, 0)} qty
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Low Stock and Expiry Alerts */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              Stock & Expiry Alerts
              {(lowStockItems.length > 0 || expiringSoonItems.length > 0) && (
                <Badge className="bg-orange-500 text-white">{lowStockItems.length + expiringSoonItems.length}</Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {lowStockItems.length === 0 && outOfStockItems.length === 0 && expiringSoonItems.length === 0 ? (
              <div className="py-8 text-center text-slate-500">No alerts at this time</div>
            ) : (
              <div className="space-y-3 max-h-[300px] overflow-y-auto">
                {outOfStockItems.map((medicine) => (
                  <div key={medicine.id} className="p-3 bg-red-50 border border-red-200 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium text-sm text-slate-900">{medicine.name}</div>
                        <div className="text-xs text-slate-500">{medicine.genericName}</div>
                      </div>
                      <Badge className="bg-red-500 text-white">Out of Stock</Badge>
                    </div>
                  </div>
                ))}
                {lowStockItems.map((medicine) => (
                  <div key={medicine.id} className="p-3 bg-orange-50 border border-orange-200 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium text-sm text-slate-900">{medicine.name}</div>
                        <div className="text-xs text-slate-500">{medicine.genericName}</div>
                      </div>
                      <div className="text-right">
                        <Badge className="bg-orange-500 text-white">Low Stock</Badge>
                        <div className="text-xs text-slate-600 mt-1">
                          {medicine.stock} / {medicine.minStock}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                {expiringSoonItems.map((medicine) => {
                  const daysUntilExpiry = Math.floor(
                    (new Date(medicine.expiryDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24),
                  )
                  return (
                    <div key={medicine.id} className="p-3 bg-amber-50 border border-amber-200 rounded-lg">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-medium text-sm text-slate-900">{medicine.name}</div>
                          <div className="text-xs text-slate-500">{medicine.genericName}</div>
                        </div>
                        <div className="text-right">
                          <Badge className="bg-amber-500 text-white">Expiring Soon</Badge>
                          <div className="text-xs text-slate-600 mt-1">{daysUntilExpiry} days left</div>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-4">
          <button
            onClick={() => router.push("/billing")}
            className="flex-1 min-w-[200px] bg-emerald-600 hover:bg-emerald-700 text-white py-4 px-6 rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
              />
            </svg>
            Start Billing
          </button>
          {user?.role === "admin" && (
            <button
              onClick={() => router.push("/medicines")}
              className="flex-1 min-w-[200px] bg-blue-600 hover:bg-blue-700 text-white py-4 px-6 rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"
                />
              </svg>
              Manage Medicines
            </button>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
