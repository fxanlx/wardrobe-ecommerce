"use client"

import Image from "next/image"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { ProductCard } from "@/components/product-card"
import useSWR from "swr"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

function HeroSection() {
  return (
    <section className="relative flex h-screen items-center justify-center overflow-hidden">
      <Image
        src="/images/hero.jpg"
        alt="WARDROBE+ streetwear fashion"
        fill
        className="object-cover"
        priority
      />
      <div className="absolute inset-0 bg-black/60" />
      <div className="relative z-10 flex flex-col items-center gap-6 px-6 text-center">
        <span className="text-xs font-medium uppercase tracking-[0.3em] text-primary">
          New Collection 2026
        </span>
        <h1 className="max-w-3xl text-balance text-5xl font-bold leading-tight tracking-tight text-foreground md:text-7xl">
          Redefine Your{" "}
          <span className="text-primary">Style</span>
        </h1>
        <p className="max-w-lg text-pretty text-base text-muted-foreground md:text-lg">
          Premium streetwear designed for those who refuse to blend in. Minimal design, maximum impact.
        </p>
        <Link
          href="/shop"
          className="mt-4 flex items-center gap-2 bg-primary px-8 py-3 text-sm font-semibold uppercase tracking-widest text-primary-foreground transition-opacity hover:opacity-90"
        >
          Shop Now
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </section>
  )
}

function FeaturedSection() {
  const { data } = useSWR("/api/products?featured=true", fetcher)
  const products = data?.products || []

  return (
    <section className="mx-auto max-w-7xl px-6 py-24">
      <div className="mb-12 flex items-end justify-between">
        <div>
          <span className="text-xs font-medium uppercase tracking-[0.3em] text-primary">
            Curated
          </span>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-foreground md:text-4xl">
            Featured Pieces
          </h2>
        </div>
        <Link
          href="/shop"
          className="hidden items-center gap-2 text-sm font-medium uppercase tracking-widest text-muted-foreground transition-colors hover:text-primary md:flex"
        >
          View All
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {products.length === 0 ? (
        <div className="flex flex-col items-center gap-4 py-16 text-center">
          <p className="text-muted-foreground">No featured products yet.</p>
          <Link href="/shop" className="text-sm font-medium text-primary underline underline-offset-4">
            Browse all products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
          {products.slice(0, 4).map((product: { _id: string; name: string; price: number; image: string; category: string }) => (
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
    </section>
  )
}

function CategorySection() {
  const categories = [
    { name: "Tops", slug: "tops" },
    { name: "Bottoms", slug: "bottoms" },
    { name: "Outerwear", slug: "outerwear" },
    { name: "Accessories", slug: "accessories" },
  ]

  return (
    <section className="border-y border-border bg-card">
      <div className="mx-auto max-w-7xl px-6 py-24">
        <div className="mb-12">
          <span className="text-xs font-medium uppercase tracking-[0.3em] text-primary">
            Collections
          </span>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-foreground md:text-4xl">
            Shop by Category
          </h2>
        </div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {categories.map((cat) => (
            <Link
              key={cat.slug}
              href={`/shop?category=${cat.slug}`}
              className="group flex items-center justify-center border border-border bg-background px-6 py-12 transition-all hover:border-primary hover:bg-primary/5"
            >
              <span className="text-sm font-semibold uppercase tracking-widest text-muted-foreground transition-colors group-hover:text-primary">
                {cat.name}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

export default function HomePage() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <Navbar />
      <HeroSection />
      <FeaturedSection />
      <CategorySection />
      <Footer />
    </main>
  )
}
