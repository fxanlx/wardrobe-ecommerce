"use client"

import Image from "next/image"
import Link from "next/link"

interface ProductCardProps {
  id: string
  name: string
  price: number
  image: string
  category: string
}

export function ProductCard({ id, name, price, image, category }: ProductCardProps) {
  return (
    <Link href={`/shop/${id}`} className="group block">
      <div className="relative aspect-[3/4] overflow-hidden rounded-lg bg-secondary">
        <Image
          src={image}
          alt={name}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-105"
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
        />
        <div className="absolute inset-0 bg-black/0 transition-colors duration-300 group-hover:bg-black/10" />
      </div>
      <div className="mt-4 flex flex-col gap-1">
        <span className="text-[10px] font-medium uppercase tracking-widest text-primary">
          {category}
        </span>
        <h3 className="text-sm font-medium text-foreground transition-colors group-hover:text-primary">
          {name}
        </h3>
        <p className="text-sm text-muted-foreground">
          ${price.toFixed(2)}
        </p>
      </div>
    </Link>
  )
}
