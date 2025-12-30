"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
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
  billerUsername?: string
}

export default function SalesReportPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [filteredTransactions, setFilteredTransactions] = useState<Transaction[]>([])
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")
  const [billerFilter, setBillerFilter] = useState("all")

  useEffect(() => {
    const stored = localStorage.getItem("transactions")
    if (stored) {
      const allTransactions = JSON.parse(stored)
      setTransactions(allTransactions)
      setFilteredTransactions(allTransactions)
    }
  }, [])

  useEffect(() => {
    let filtered = [...transactions]

    if (startDate) {
      filtered = filtered.filter((t) => new Date(t.date) >= new Date(startDate))
    }

    if (endDate) {
      const endDateTime = new Date(endDate)
      endDateTime.setHours(23, 59, 59, 999)
      filtered = filtered.filter((t) => new Date(t.date) <= endDateTime)
    }

    if (billerFilter !== "all") {
      filtered = filtered.filter((t) => t.billerUsername === billerFilter)
    }

    setFilteredTransactions(filtered)
  }, [transactions, startDate, endDate, billerFilter])

  const billers = Array.from(new Set(transactions.map((t) => t.billerUsername).filter(Boolean)))

  const totalSales = filteredTransactions.reduce((sum, t) => sum + t.total, 0)
  const totalTransactions = filteredTransactions.length
  const totalItemsSold = filteredTransactions.reduce((sum, t) => sum + t.items.reduce((s, i) => s + i.quantity, 0), 0)
  const averageTransaction = totalTransactions > 0 ? totalSales / totalTransactions : 0

  const exportToCSV = () => {
    const headers = [
      "Date",
      "Transaction ID",
      "Customer",
      "Biller",
      "Items",
      "Subtotal",
      "Tax",
      "Total",
      "Payment Method",
    ]
    const rows = filteredTransactions.map((t) => [
      new Date(t.date).toLocaleString(),
      t.id,
      t.customerName || "Walk-in",
      t.billerUsername || "N/A",
      t.items.length,
      t.subtotal.toFixed(2),
      t.tax.toFixed(2),
      t.total.toFixed(2),
      t.paymentMethod,
    ])

    const csvContent = [headers, ...rows].map((row) => row.join(",")).join("\n")
    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `sales-report-${new Date().toISOString().split("T")[0]}.csv`
    link.click()
  }

  return (
    <div className="p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Sales Report</h1>
          <p className="text-slate-600">View and analyze sales data</p>
        </div>
        <Button onClick={exportToCSV} className="bg-emerald-600 hover:bg-emerald-700">
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
          Export CSV
        </Button>
      </div>

      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Start Date</Label>
              <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>End Date</Label>
              <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Biller</Label>
              <Select value={billerFilter} onValueChange={setBillerFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="All Billers" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Billers</SelectItem>
                  {billers.map((biller) => (
                    <SelectItem key={biller} value={biller || ""}>
                      {biller}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          {(startDate || endDate || billerFilter !== "all") && (
            <Button
              variant="outline"
              onClick={() => {
                setStartDate("")
                setEndDate("")
                setBillerFilter("all")
              }}
              className="mt-4"
            >
              Clear Filters
            </Button>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Total Sales</CardTitle>
            <svg className="w-5 h-5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">${totalSales.toFixed(2)}</div>
            <p className="text-xs text-slate-500 mt-1">{totalTransactions} transactions</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Avg Transaction</CardTitle>
            <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z"
              />
            </svg>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">${averageTransaction.toFixed(2)}</div>
            <p className="text-xs text-slate-500 mt-1">Per transaction</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Items Sold</CardTitle>
            <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
            <p className="text-xs text-slate-500 mt-1">Total quantity</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Transactions</CardTitle>
            <svg className="w-5 h-5 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">{totalTransactions}</div>
            <p className="text-xs text-slate-500 mt-1">Completed sales</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Transaction History</CardTitle>
        </CardHeader>
        <CardContent>
          {filteredTransactions.length === 0 ? (
            <div className="py-12 text-center">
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
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
              <h3 className="text-lg font-semibold text-slate-900 mb-2">No transactions found</h3>
              <p className="text-slate-600">Try adjusting your filters or date range</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase">Date & Time</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase">Customer</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase">Biller</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase">Items</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase">Payment</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-slate-600 uppercase">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {filteredTransactions.map((transaction) => (
                    <tr key={transaction.id} className="hover:bg-slate-50">
                      <td className="px-6 py-4 text-sm text-slate-900">
                        {new Date(transaction.date).toLocaleString()}
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-900">
                        {transaction.customerName || "Walk-in Customer"}
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-900">{transaction.billerUsername || "N/A"}</td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-slate-900">{transaction.items.length} item(s)</div>
                        <div className="text-xs text-slate-500">
                          {transaction.items.reduce((s, i) => s + i.quantity, 0)} qty
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <Badge variant="outline">{transaction.paymentMethod}</Badge>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="font-bold text-emerald-600">${transaction.total.toFixed(2)}</div>
                        <div className="text-xs text-slate-500">Tax: ${transaction.tax.toFixed(2)}</div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
