"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { Navbar } from "@/components/navbar"
import { useCart } from "@/lib/cart-context"
import { useAuth } from "@/lib/auth-context"
import { toast } from "sonner"

export default function CheckoutPage() {
  const { items, total, clearCart } = useCart()
  const { user } = useAuth()
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    fullName: "",
    address: "",
    city: "",
    postalCode: "",
    country: "",
  })

  if (items.length === 0) {
    return (
      <main className="min-h-screen bg-background text-foreground">
        <Navbar />
        <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4 pt-16">
          <p className="text-lg text-muted-foreground">Your cart is empty</p>
          <Link href="/shop" className="text-sm font-medium text-primary underline underline-offset-4">
            Go shopping
          </Link>
        </div>
      </main>
    )
  }

  if (!user) {
    return (
      <main className="min-h-screen bg-background text-foreground">
        <Navbar />
        <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4 pt-16">
          <p className="text-lg text-muted-foreground">Please sign in to checkout</p>
          <Link href="/login" className="bg-primary px-8 py-3 text-sm font-semibold uppercase tracking-widest text-primary-foreground">
            Sign In
          </Link>
        </div>
      </main>
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((item) => ({
            productId: item.productId,
            name: item.name,
            price: item.price,
            quantity: item.quantity,
            size: item.size,
            image: item.image,
          })),
          shippingAddress: form,
        }),
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || "Order failed")
      }

      clearCart()
      toast.success("Order placed successfully!")
      router.push("/orders")
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong")
    } finally {
      setLoading(false)
    }
  }

  const updateField = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      <Navbar />
      <div className="mx-auto max-w-5xl px-6 pt-24 pb-16">
        <Link
          href="/cart"
          className="mb-8 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Cart
        </Link>

        <h1 className="mb-10 text-3xl font-bold tracking-tight text-foreground">Checkout</h1>

        <form onSubmit={handleSubmit} className="grid gap-12 md:grid-cols-2">
          {/* Shipping Form */}
          <div className="flex flex-col gap-5">
            <h2 className="text-sm font-semibold uppercase tracking-widest text-foreground">
              Shipping Address
            </h2>

            {[
              { id: "fullName", label: "Full Name", placeholder: "John Doe" },
              { id: "address", label: "Address", placeholder: "123 Main St" },
              { id: "city", label: "City", placeholder: "New York" },
              { id: "postalCode", label: "Postal Code", placeholder: "10001" },
              { id: "country", label: "Country", placeholder: "United States" },
            ].map((field) => (
              <div key={field.id} className="flex flex-col gap-2">
                <label htmlFor={field.id} className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
                  {field.label}
                </label>
                <input
                  id={field.id}
                  type="text"
                  required
                  value={form[field.id as keyof typeof form]}
                  onChange={(e) => updateField(field.id, e.target.value)}
                  className="border border-border bg-card px-4 py-3 text-sm text-foreground placeholder-muted-foreground outline-none transition-colors focus:border-primary"
                  placeholder={field.placeholder}
                />
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <div className="flex flex-col gap-6">
            <h2 className="text-sm font-semibold uppercase tracking-widest text-foreground">
              Order Summary
            </h2>

            <div className="flex flex-col gap-4">
              {items.map((item) => (
                <div key={`${item.productId}-${item.size}`} className="flex items-center gap-4">
                  <div className="relative h-16 w-12 flex-shrink-0 overflow-hidden rounded bg-secondary">
                    <Image src={item.image} alt={item.name} fill className="object-cover" sizes="48px" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-foreground">{item.name}</p>
                    <p className="text-xs text-muted-foreground">
                      Size: {item.size} / Qty: {item.quantity}
                    </p>
                  </div>
                  <span className="text-sm font-medium text-foreground">
                    ${(item.price * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>

            <div className="border-t border-border pt-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Subtotal</span>
                <span className="text-sm text-foreground">${total.toFixed(2)}</span>
              </div>
              <div className="mt-2 flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Shipping</span>
                <span className="text-sm text-foreground">Free</span>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
                <span className="text-base font-semibold text-foreground">Total</span>
                <span className="text-lg font-bold text-primary">${total.toFixed(2)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-4 w-full bg-primary px-8 py-4 text-sm font-semibold uppercase tracking-widest text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {loading ? "Placing Order..." : "Place Order"}
            </button>
          </div>
        </form>
      </div>
    </main>
  )
}
