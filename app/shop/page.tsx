"use client"

import { Suspense, useState } from "react"
import { useSearchParams } from "next/navigation"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { ProductCard } from "@/components/product-card"
import useSWR from "swr"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

const CATEGORIES = ["all", "tops", "bottoms", "outerwear", "accessories"]
const SIZES = ["S", "M", "L", "XL"]

function ShopContent() {
  const searchParams = useSearchParams()
  const initialCategory = searchParams.get("category") || "all"
  const [category, setCategory] = useState(initialCategory)
  const [selectedSize, setSelectedSize] = useState<string | null>(null)

  const params = new URLSearchParams()
  if (category !== "all") params.set("category", category)
  if (selectedSize) params.set("size", selectedSize)

  const { data, isLoading } = useSWR(`/api/products?${params.toString()}`, fetcher)
  const products = data?.products || []

  return (
    <>
      <div className="mb-12">
        <span className="text-xs font-medium uppercase tracking-[0.3em] text-primary">
          Collection
        </span>
        <h1 className="mt-2 text-4xl font-bold tracking-tight text-foreground md:text-5xl">
          All Products
        </h1>
      </div>

      {/* Filters */}
      <div className="mb-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-4 py-2 text-xs font-medium uppercase tracking-widest transition-all ${
                category === cat
                  ? "bg-primary text-primary-foreground"
                  : "border border-border text-muted-foreground hover:border-primary hover:text-primary"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-2">
          {SIZES.map((size) => (
            <button
              key={size}
              onClick={() => setSelectedSize(selectedSize === size ? null : size)}
              className={`h-9 w-9 text-xs font-medium transition-all ${
                selectedSize === size
                  ? "bg-primary text-primary-foreground"
                  : "border border-border text-muted-foreground hover:border-primary hover:text-primary"
              }`}
            >
              {size}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-24">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        </div>
      ) : products.length === 0 ? (
        <div className="flex flex-col items-center gap-4 py-24 text-center">
          <p className="text-lg text-muted-foreground">No products found</p>
          <button
            onClick={() => { setCategory("all"); setSelectedSize(null) }}
            className="text-sm font-medium text-primary underline underline-offset-4"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-4">
          {products.map((product: { _id: string; name: string; price: number; image: string; category: string }) => (
            <ProductCard
              key={product._id}
              id={product._id}
              name={product.name}
              price={product.price}
              image={product.image}
              category={product.category}
            />
          ))}
        </div>
      )}
    </>
  )
}

function ShopFallback() {
  return (
    <>
      <div className="mb-12">
        <span className="text-xs font-medium uppercase tracking-[0.3em] text-primary">
          Collection
        </span>
        <h1 className="mt-2 text-4xl font-bold tracking-tight text-foreground md:text-5xl">
          All Products
        </h1>
      </div>
      <div className="flex items-center justify-center py-24">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    </>
  )
}

export default function ShopPage() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <Navbar />
      <div className="mx-auto max-w-7xl px-6 pt-24 pb-16">
        <Suspense fallback={<ShopFallback />}>
          <ShopContent />
        </Suspense>
      </div>
      <Footer />
    </main>
  )
}
