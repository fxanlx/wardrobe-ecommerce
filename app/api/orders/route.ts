import { NextResponse } from "next/server"
import { connectDB } from "@/lib/mongodb"
import { Order } from "@/lib/models/order"
import { orderSchema } from "@/lib/validations"
import { getSession } from "@/lib/auth"

export async function GET() {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    await connectDB()

    const filter = session.role === "admin" ? {} : { userId: session.userId }
    const orders = await Order.find(filter).sort({ createdAt: -1 }).lean()

    return NextResponse.json({ orders })
  } catch (error) {
    console.error("Orders GET error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const parsed = orderSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0].message },
        { status: 400 }
      )
    }

    await connectDB()

    const total = parsed.data.items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    )

    const order = await Order.create({
      userId: session.userId,
      items: parsed.data.items,
      total,
      shippingAddress: parsed.data.shippingAddress,
    })

    return NextResponse.json({ order }, { status: 201 })
  } catch (error) {
    console.error("Order create error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
