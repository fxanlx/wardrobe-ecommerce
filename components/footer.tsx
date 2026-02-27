import Link from "next/link"

export function Footer() {
  return (
    <footer className="border-t border-border bg-background">
      <div className="mx-auto max-w-7xl px-6 py-12">
        <div className="flex flex-col items-center gap-8 md:flex-row md:justify-between">
          <div>
            <span className="text-xl font-bold tracking-wider text-foreground">
              WARDROBE<span className="text-primary">+</span>
            </span>
            <p className="mt-2 text-sm text-muted-foreground">
              Modern streetwear. Minimal design.
            </p>
          </div>

          <div className="flex gap-8">
            <Link href="/shop" className="text-sm text-muted-foreground transition-colors hover:text-primary">
              Shop
            </Link>
            <Link href="/cart" className="text-sm text-muted-foreground transition-colors hover:text-primary">
              Cart
            </Link>
            <Link href="/orders" className="text-sm text-muted-foreground transition-colors hover:text-primary">
              Orders
            </Link>
          </div>
        </div>

        <div className="mt-8 border-t border-border pt-8 text-center">
          <p className="text-xs text-muted-foreground">
            {'© 2026 WARDROBE+. All rights reserved.'}
          </p>
        </div>
      </div>
    </footer>
  )
}
