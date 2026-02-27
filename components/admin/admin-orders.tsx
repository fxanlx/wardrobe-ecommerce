"use client"

import { toast } from "sonner"
import useSWR from "swr"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

const STATUSES = ["pending", "processing", "shipped", "delivered", "cancelled"]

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
  userId: string
  total: number
  status: string
  createdAt: string
  items: OrderItem[]
  shippingAddress: {
    fullName: string
    address: string
    city: string
    postalCode: string
    country: string
  }
}

export function AdminOrders() {
  const { data, mutate, isLoading } = useSWR("/api/orders", fetcher)
  const orders: Order[] = data?.orders || []

  const updateStatus = async (orderId: string, status: string) => {
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      })

      if (!res.ok) throw new Error("Failed to update")
      toast.success(`Order status updated to ${status}`)
      await mutate()
    } catch {
      toast.error("Failed to update order status")
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    )
  }

  if (orders.length === 0) {
    return (
      <div className="py-16 text-center text-muted-foreground">No orders yet.</div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-muted-foreground">{orders.length} orders</p>

      {orders.map((order) => (
        <div key={order._id} className="border border-border bg-card p-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div>
              <p className="text-xs text-muted-foreground">
                Order #{order._id.slice(-8).toUpperCase()}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {new Date(order.createdAt).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
              <p className="mt-2 text-sm text-foreground">
                Ship to: {order.shippingAddress.fullName}, {order.shippingAddress.city}, {order.shippingAddress.country}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <select
                value={order.status}
                onChange={(e) => updateStatus(order._id, e.target.value)}
                className="border border-border bg-card px-3 py-1.5 text-xs text-foreground outline-none focus:border-primary"
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s.charAt(0).toUpperCase() + s.slice(1)}
                  </option>
                ))}
              </select>
              <span
                className={`rounded-full px-3 py-1 text-xs font-medium uppercase ${
                  statusColors[order.status] || "bg-muted text-muted-foreground"
                }`}
              >
                {order.status}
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
            <div className="mt-2 flex items-center justify-between border-t border-border pt-2">
              <span className="text-sm font-semibold text-foreground">Total</span>
              <span className="text-sm font-bold text-primary">${order.total.toFixed(2)}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
