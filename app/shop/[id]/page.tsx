"use client"

import { useState } from "react"
import { use } from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowLeft, Minus, Plus, ShoppingBag } from "lucide-react"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { useCart } from "@/lib/cart-context"
import { toast } from "sonner"
import useSWR from "swr"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

const SIZES = ["S", "M", "L", "XL"]

export default function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const { data, isLoading } = useSWR(`/api/products/${id}`, fetcher)
  const product = data?.product
  const { addItem } = useCart()
  const [selectedSize, setSelectedSize] = useState<string | null>(null)

  if (isLoading) {
    return (
      <main className="min-h-screen bg-background text-foreground">
        <Navbar />
        <div className="flex items-center justify-center pt-32">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        </div>
      </main>
    )
  }

  if (!product) {
    return (
      <main className="min-h-screen bg-background text-foreground">
        <Navbar />
        <div className="flex flex-col items-center justify-center gap-4 pt-32">
          <p className="text-lg text-muted-foreground">Product not found</p>
          <Link href="/shop" className="text-sm font-medium text-primary underline underline-offset-4">
            Back to shop
          </Link>
        </div>
      </main>
    )
  }

  const handleAddToCart = () => {
    if (!selectedSize) {
      toast.error("Please select a size")
      return
    }
    addItem({
      productId: product._id,
      name: product.name,
      price: product.price,
      image: product.image,
      size: selectedSize,
    })
    toast.success("Added to cart")
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      <Navbar />
      <div className="mx-auto max-w-7xl px-6 pt-24 pb-16">
        <Link
          href="/shop"
          className="mb-8 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Shop
        </Link>

        <div className="grid gap-12 md:grid-cols-2">
          {/* Product Image */}
          <div className="relative aspect-[3/4] overflow-hidden rounded-lg bg-secondary">
            <Image
              src={product.image}
              alt={product.name}
              fill
              className="object-cover"
              priority
              sizes="(max-width: 768px) 100vw, 50vw"
            />
          </div>

          {/* Product Info */}
          <div className="flex flex-col justify-center">
            <span className="text-xs font-medium uppercase tracking-[0.3em] text-primary">
              {product.category}
            </span>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground md:text-4xl">
              {product.name}
            </h1>
            <p className="mt-4 text-2xl font-semibold text-foreground">
              ${product.price.toFixed(2)}
            </p>
            <p className="mt-6 leading-relaxed text-muted-foreground">
              {product.description}
            </p>

            {/* Size Selector */}
            <div className="mt-8">
              <span className="text-sm font-medium uppercase tracking-widest text-foreground">
                Size
              </span>
              <div className="mt-3 flex gap-3">
                {SIZES.map((size) => {
                  const available = product.sizes?.includes(size)
                  return (
                    <button
                      key={size}
                      disabled={!available}
                      onClick={() => setSelectedSize(size)}
                      className={`flex h-11 w-11 items-center justify-center text-xs font-medium transition-all ${
                        selectedSize === size
                          ? "bg-primary text-primary-foreground"
                          : available
                          ? "border border-border text-foreground hover:border-primary"
                          : "cursor-not-allowed border border-border/50 text-muted-foreground/30"
                      }`}
                    >
                      {size}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Stock */}
            <p className="mt-6 text-xs text-muted-foreground">
              {product.stock > 0
                ? `${product.stock} in stock`
                : "Out of stock"}
            </p>

            {/* Add to Cart */}
            <button
              onClick={handleAddToCart}
              disabled={product.stock <= 0}
              className="mt-6 flex items-center justify-center gap-2 bg-primary px-8 py-4 text-sm font-semibold uppercase tracking-widest text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ShoppingBag className="h-4 w-4" />
              Add to Cart
            </button>
          </div>
        </div>
      </div>
      <Footer />
    </main>
  )
}
