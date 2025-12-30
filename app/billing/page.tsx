"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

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

type User = {
  username: string
  role: "admin" | "biller"
}

export default function BillingPage() {
  const [medicines, setMedicines] = useState<Medicine[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [cart, setCart] = useState<CartItem[]>([])
  const [customerName, setCustomerName] = useState("")
  const [paymentMethod, setPaymentMethod] = useState("cash")
  const [user, setUser] = useState<User | null>(null)
  const [taxRate, setTaxRate] = useState(0.085)

  useEffect(() => {
    const stored = localStorage.getItem("medicines")
    if (stored) {
      setMedicines(JSON.parse(stored))
    }

    const userData = localStorage.getItem("user")
    if (userData) {
      setUser(JSON.parse(userData))
    }

    const settings = localStorage.getItem("storeSettings")
    if (settings) {
      const parsedSettings = JSON.parse(settings)
      setTaxRate(parsedSettings.taxRate / 100)
    }
  }, [])

  const filteredMedicines = medicines.filter(
    (m) =>
      m.stock > 0 &&
      (m.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        m.genericName?.toLowerCase().includes(searchTerm.toLowerCase())),
  )

  const addToCart = (medicine: Medicine) => {
    const existingItem = cart.find((item) => item.medicine.id === medicine.id)

    if (existingItem) {
      if (existingItem.quantity < medicine.stock) {
        setCart(
          cart.map((item) => (item.medicine.id === medicine.id ? { ...item, quantity: item.quantity + 1 } : item)),
        )
      }
    } else {
      setCart([...cart, { medicine, quantity: 1 }])
    }
  }

  const updateQuantity = (medicineId: string, newQuantity: number) => {
    const item = cart.find((item) => item.medicine.id === medicineId)
    if (!item) return

    if (newQuantity <= 0) {
      removeFromCart(medicineId)
    } else if (newQuantity <= item.medicine.stock) {
      setCart(cart.map((item) => (item.medicine.id === medicineId ? { ...item, quantity: newQuantity } : item)))
    }
  }

  const removeFromCart = (medicineId: string) => {
    setCart(cart.filter((item) => item.medicine.id !== medicineId))
  }

  const subtotal = cart.reduce((sum, item) => sum + item.medicine.price * item.quantity, 0)
  const tax = subtotal * taxRate
  const total = subtotal + tax

  const handleCheckout = () => {
    if (cart.length === 0) return

    const transaction: Transaction = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      items: cart,
      subtotal,
      tax,
      total,
      paymentMethod,
      customerName: customerName || undefined,
      billerUsername: user?.username,
    }

    const existingTransactions = JSON.parse(localStorage.getItem("transactions") || "[]")
    localStorage.setItem("transactions", JSON.stringify([...existingTransactions, transaction]))

    const updatedMedicines = medicines.map((medicine) => {
      const cartItem = cart.find((item) => item.medicine.id === medicine.id)
      if (cartItem) {
        return { ...medicine, stock: medicine.stock - cartItem.quantity }
      }
      return medicine
    })

    setMedicines(updatedMedicines)
    localStorage.setItem("medicines", JSON.stringify(updatedMedicines))

    setCart([])
    setCustomerName("")
    setSearchTerm("")

    alert(`Payment successful! Total: $${total.toFixed(2)}`)
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Billing & Sales</h1>
        <p className="text-slate-600">Create new sale and process payments</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Search Medicine</CardTitle>
            </CardHeader>
            <CardContent>
              <Input
                placeholder="Type medicine name to search..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full"
                autoFocus
              />
            </CardContent>
          </Card>

          {searchTerm && (
            <div className="bg-white rounded-lg shadow">
              <div className="max-h-[500px] overflow-y-auto">
                {filteredMedicines.length === 0 ? (
                  <div className="p-8 text-center text-slate-500">No medicines found</div>
                ) : (
                  <div className="divide-y divide-slate-200">
                    {filteredMedicines.map((medicine) => {
                      const inCart = cart.find((item) => item.medicine.id === medicine.id)
                      return (
                        <div
                          key={medicine.id}
                          className="p-4 hover:bg-slate-50 flex items-center justify-between cursor-pointer"
                          onClick={() => addToCart(medicine)}
                        >
                          <div className="flex-1">
                            <div className="font-medium text-slate-900">{medicine.name}</div>
                            <div className="text-sm text-slate-500">{medicine.genericName}</div>
                            <div className="text-xs text-slate-400 mt-1">
                              Stock: {medicine.stock} | Batch: {medicine.batchNumber}
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-lg font-bold text-emerald-600">${medicine.price.toFixed(2)}</div>
                            {inCart && (
                              <Badge className="bg-blue-500 text-white mt-1">In Cart: {inCart.quantity}</Badge>
                            )}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Cart</span>
                <Badge variant="outline">{cart.length} items</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {cart.length === 0 ? (
                <div className="py-8 text-center text-slate-500">
                  <svg
                    className="w-12 h-12 mx-auto mb-3 text-slate-300"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
                    />
                  </svg>
                  <p className="text-sm">Cart is empty</p>
                </div>
              ) : (
                <div className="space-y-3 max-h-[300px] overflow-y-auto">
                  {cart.map((item) => (
                    <div key={item.medicine.id} className="p-3 bg-slate-50 rounded-lg">
                      <div className="flex justify-between items-start mb-2">
                        <div className="flex-1">
                          <div className="font-medium text-sm text-slate-900">{item.medicine.name}</div>
                          <div className="text-xs text-slate-500">${item.medicine.price.toFixed(2)} each</div>
                        </div>
                        <button
                          onClick={() => removeFromCart(item.medicine.id)}
                          className="text-red-500 hover:text-red-700"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M6 18L18 6M6 6l12 12"
                            />
                          </svg>
                        </button>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => updateQuantity(item.medicine.id, item.quantity - 1)}
                            className="w-7 h-7 flex items-center justify-center bg-white rounded border border-slate-300 hover:bg-slate-100"
                          >
                            -
                          </button>
                          <input
                            type="number"
                            value={item.quantity}
                            onChange={(e) => updateQuantity(item.medicine.id, Number.parseInt(e.target.value))}
                            className="w-12 text-center border border-slate-300 rounded py-1"
                            min="1"
                            max={item.medicine.stock}
                          />
                          <button
                            onClick={() => updateQuantity(item.medicine.id, item.quantity + 1)}
                            className="w-7 h-7 flex items-center justify-center bg-white rounded border border-slate-300 hover:bg-slate-100"
                            disabled={item.quantity >= item.medicine.stock}
                          >
                            +
                          </button>
                        </div>
                        <div className="font-bold text-emerald-600">
                          ${(item.medicine.price * item.quantity).toFixed(2)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Checkout</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Customer Name (Optional)</label>
                <Input
                  placeholder="Enter customer name"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Payment Method</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setPaymentMethod("cash")}
                    className={`py-2 px-4 rounded-lg border-2 font-medium transition-colors ${
                      paymentMethod === "cash"
                        ? "border-emerald-600 bg-emerald-50 text-emerald-700"
                        : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                    }`}
                  >
                    Cash
                  </button>
                  <button
                    onClick={() => setPaymentMethod("card")}
                    className={`py-2 px-4 rounded-lg border-2 font-medium transition-colors ${
                      paymentMethod === "card"
                        ? "border-emerald-600 bg-emerald-50 text-emerald-700"
                        : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                    }`}
                  >
                    Card
                  </button>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">Subtotal</span>
                  <span className="font-medium text-slate-900">${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">Tax ({(taxRate * 100).toFixed(1)}%)</span>
                  <span className="font-medium text-slate-900">${tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-lg font-bold pt-2 border-t border-slate-200">
                  <span className="text-slate-900">Total</span>
                  <span className="text-emerald-600">${total.toFixed(2)}</span>
                </div>
              </div>

              <Button
                onClick={handleCheckout}
                disabled={cart.length === 0}
                className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 h-12 text-lg font-semibold"
              >
                Complete Payment
              </Button>

              {cart.length > 0 && (
                <Button
                  onClick={() => setCart([])}
                  variant="outline"
                  className="w-full text-red-600 border-red-300 hover:bg-red-50"
                >
                  Clear Cart
                </Button>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
