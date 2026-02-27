"use client"

import Link from "next/link"
import { useAuth } from "@/lib/auth-context"
import { useCart } from "@/lib/cart-context"
import { ShoppingBag, User, Menu, X, LogOut, LayoutDashboard } from "lucide-react"
import { useState } from "react"

export function Navbar() {
  const { user, logout } = useAuth()
  const { itemCount } = useCart()
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b border-border bg-background/80 backdrop-blur-md">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <Link href="/" className="text-xl font-bold tracking-wider text-foreground">
          WARDROBE<span className="text-primary">+</span>
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          <Link
            href="/shop"
            className="text-sm font-medium uppercase tracking-widest text-muted-foreground transition-colors hover:text-primary"
          >
            Shop
          </Link>
          <Link
            href="/shop?category=tops"
            className="text-sm font-medium uppercase tracking-widest text-muted-foreground transition-colors hover:text-primary"
          >
            Tops
          </Link>
          <Link
            href="/shop?category=bottoms"
            className="text-sm font-medium uppercase tracking-widest text-muted-foreground transition-colors hover:text-primary"
          >
            Bottoms
          </Link>
          <Link
            href="/shop?category=outerwear"
            className="text-sm font-medium uppercase tracking-widest text-muted-foreground transition-colors hover:text-primary"
          >
            Outerwear
          </Link>
        </div>

        <div className="flex items-center gap-4">
          <Link
            href="/cart"
            className="relative text-muted-foreground transition-colors hover:text-primary"
            aria-label="Shopping cart"
          >
            <ShoppingBag className="h-5 w-5" />
            {itemCount > 0 && (
              <span className="absolute -top-2 -right-2 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                {itemCount}
              </span>
            )}
          </Link>

          {user ? (
            <div className="hidden items-center gap-3 md:flex">
              {user.role === "admin" && (
                <Link
                  href="/admin"
                  className="text-muted-foreground transition-colors hover:text-primary"
                  aria-label="Admin dashboard"
                >
                  <LayoutDashboard className="h-5 w-5" />
                </Link>
              )}
              <Link
                href="/orders"
                className="text-muted-foreground transition-colors hover:text-primary"
                aria-label="My orders"
              >
                <User className="h-5 w-5" />
              </Link>
              <button
                onClick={logout}
                className="text-muted-foreground transition-colors hover:text-primary"
                aria-label="Logout"
              >
                <LogOut className="h-5 w-5" />
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="hidden text-sm font-medium uppercase tracking-widest text-muted-foreground transition-colors hover:text-primary md:block"
            >
              Login
            </Link>
          )}

          <button
            className="text-muted-foreground md:hidden"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {menuOpen && (
        <div className="border-t border-border bg-background md:hidden">
          <div className="flex flex-col gap-4 px-6 py-6">
            <Link href="/shop" className="text-sm font-medium uppercase tracking-widest text-muted-foreground" onClick={() => setMenuOpen(false)}>
              Shop
            </Link>
            <Link href="/shop?category=tops" className="text-sm font-medium uppercase tracking-widest text-muted-foreground" onClick={() => setMenuOpen(false)}>
              Tops
            </Link>
            <Link href="/shop?category=bottoms" className="text-sm font-medium uppercase tracking-widest text-muted-foreground" onClick={() => setMenuOpen(false)}>
              Bottoms
            </Link>
            <Link href="/shop?category=outerwear" className="text-sm font-medium uppercase tracking-widest text-muted-foreground" onClick={() => setMenuOpen(false)}>
              Outerwear
            </Link>
            {user ? (
              <>
                {user.role === "admin" && (
                  <Link href="/admin" className="text-sm font-medium uppercase tracking-widest text-muted-foreground" onClick={() => setMenuOpen(false)}>
                    Admin
                  </Link>
                )}
                <Link href="/orders" className="text-sm font-medium uppercase tracking-widest text-muted-foreground" onClick={() => setMenuOpen(false)}>
                  My Orders
                </Link>
                <button
                  onClick={() => { logout(); setMenuOpen(false) }}
                  className="text-left text-sm font-medium uppercase tracking-widest text-muted-foreground"
                >
                  Logout
                </button>
              </>
            ) : (
              <Link href="/login" className="text-sm font-medium uppercase tracking-widest text-muted-foreground" onClick={() => setMenuOpen(false)}>
                Login
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
