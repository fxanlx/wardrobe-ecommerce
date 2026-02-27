"use client"

import Link from "next/link"
import { Package, ArrowLeft } from "lucide-react"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { useAuth } from "@/lib/auth-context"
import useSWR from "swr"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

const statusColors: Record<string, string> = {
  pending: "bg-yellow-500/10 text-yellow-500",
  processing: "bg-blue-500/10 text-blue-400",
  shipped: "bg-primary/10 text-primary",
  delivered: "bg-green-500/10 text-green-400",
  cancelled: "bg-destructive/10 text-destructive",
}

interface OrderItem {
  name: string
  quantity: number
  price: number
  size: string
}

interface Order {
  _id: string
  total: number
  status: string
  createdAt: string
  items: OrderItem[]
}

export default function OrdersPage() {
  const { user, loading: authLoading } = useAuth()
  const { data, isLoading } = useSWR(user ? "/api/orders" : null, fetcher)
  const orders: Order[] = data?.orders || []

  if (authLoading) {
    return (
      <main className="min-h-screen bg-background text-foreground">
        <Navbar />
        <div className="flex items-center justify-center pt-32">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        </div>
      </main>
    )
  }

  if (!user) {
    return (
      <main className="min-h-screen bg-background text-foreground">
        <Navbar />
        <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4 pt-16">
          <p className="text-lg text-muted-foreground">Please sign in to view your orders</p>
          <Link href="/login" className="bg-primary px-8 py-3 text-sm font-semibold uppercase tracking-widest text-primary-foreground">
            Sign In
          </Link>
        </div>
        <Footer />
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      <Navbar />
      <div className="mx-auto max-w-4xl px-6 pt-24 pb-16">
        <Link
          href="/"
          className="mb-8 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>

        <h1 className="mb-10 text-3xl font-bold tracking-tight text-foreground">My Orders</h1>

        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          </div>
        ) : orders.length === 0 ? (
          <div className="flex flex-col items-center gap-6 py-16">
            <Package className="h-16 w-16 text-muted-foreground/30" />
            <div className="text-center">
              <p className="text-lg text-muted-foreground">No orders yet</p>
              <p className="mt-1 text-sm text-muted-foreground">Your order history will appear here.</p>
            </div>
            <Link
              href="/shop"
              className="bg-primary px-8 py-3 text-sm font-semibold uppercase tracking-widest text-primary-foreground"
            >
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            {orders.map((order) => (
              <div key={order._id} className="border border-border bg-card p-6">
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">
                      Order #{order._id.slice(-8).toUpperCase()}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {new Date(order.createdAt).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium uppercase ${
                        statusColors[order.status] || "bg-muted text-muted-foreground"
                      }`}
                    >
                      {order.status}
                    </span>
                    <span className="text-sm font-semibold text-primary">
                      ${order.total.toFixed(2)}
                    </span>
                  </div>
                </div>

                <div className="mt-4 border-t border-border pt-4">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between py-1">
                      <span className="text-sm text-muted-foreground">
                        {item.name} (Size: {item.size}) x{item.quantity}
                      </span>
                      <span className="text-sm text-foreground">
                        ${(item.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <Footer />
    </main>
  )
}
