import { NextResponse } from "next/server"
import { connectDB } from "@/lib/mongodb"
import { Product } from "@/lib/models/product"
import { productSchema } from "@/lib/validations"
import { getSession } from "@/lib/auth"
import { sampleProducts } from "@/lib/sample-data"

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const category = searchParams.get("category")
  const featured = searchParams.get("featured")
  const size = searchParams.get("size")

  try {
    await connectDB()
    const filter: Record<string, unknown> = {}
    if (category) filter.category = category
    if (featured === "true") filter.featured = true
    if (size) filter.sizes = size

    const products = await Product.find(filter).sort({ createdAt: -1 }).lean()
    return NextResponse.json({ products })
  } catch {
    // Fallback to sample data when DB is unavailable
    let filtered = [...sampleProducts]
    if (category) filtered = filtered.filter((p) => p.category === category)
    if (featured === "true") filtered = filtered.filter((p) => p.featured)
    if (size) filtered = filtered.filter((p) => p.sizes.includes(size))
    return NextResponse.json({ products: filtered })
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSession()
    if (!session || session.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const parsed = productSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0].message },
        { status: 400 }
      )
    }

    await connectDB()
    const product = await Product.create(parsed.data)

    return NextResponse.json({ product }, { status: 201 })
  } catch (error) {
    console.error("Product create error:", error)
    return NextResponse.json({ error: "Database unavailable. Please check your MongoDB connection." }, { status: 503 })
  }
}
