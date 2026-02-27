"use client"

import { useState } from "react"
import Image from "next/image"
import { Plus, Pencil, Trash2, X } from "lucide-react"
import { toast } from "sonner"
import useSWR from "swr"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

const CATEGORIES = ["tops", "bottoms", "outerwear", "accessories"]
const SIZES = ["S", "M", "L", "XL"]

interface Product {
  _id: string
  name: string
  price: number
  image: string
  category: string
  sizes: string[]
  description: string
  stock: number
  featured: boolean
}

const emptyForm = {
  name: "",
  price: 0,
  image: "",
  category: "tops",
  sizes: ["S", "M", "L", "XL"],
  description: "",
  stock: 0,
  featured: false,
}

export function AdminProducts() {
  const { data, mutate, isLoading } = useSWR("/api/products", fetcher)
  const products: Product[] = data?.products || []
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)

  const openCreate = () => {
    setEditingId(null)
    setForm(emptyForm)
    setShowForm(true)
  }

  const openEdit = (product: Product) => {
    setEditingId(product._id)
    setForm({
      name: product.name,
      price: product.price,
      image: product.image,
      category: product.category,
      sizes: product.sizes,
      description: product.description,
      stock: product.stock,
      featured: product.featured,
    })
    setShowForm(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)

    try {
      const url = editingId ? `/api/products/${editingId}` : "/api/products"
      const method = editingId ? "PUT" : "POST"

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || "Failed to save product")
      }

      toast.success(editingId ? "Product updated" : "Product created")
      setShowForm(false)
      setEditingId(null)
      setForm(emptyForm)
      await mutate()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Error saving product")
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this product?")) return

    try {
      const res = await fetch(`/api/products/${id}`, { method: "DELETE" })
      if (!res.ok) throw new Error("Delete failed")
      toast.success("Product deleted")
      await mutate()
    } catch {
      toast.error("Failed to delete product")
    }
  }

  const toggleSize = (size: string) => {
    setForm((prev) => ({
      ...prev,
      sizes: prev.sizes.includes(size)
        ? prev.sizes.filter((s) => s !== size)
        : [...prev.sizes, size],
    }))
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    )
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{products.length} products</p>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 bg-primary px-5 py-2.5 text-xs font-semibold uppercase tracking-widest text-primary-foreground transition-opacity hover:opacity-90"
        >
          <Plus className="h-4 w-4" />
          Add Product
        </button>
      </div>

      {/* Product Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-6">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto border border-border bg-background p-6">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-lg font-bold text-foreground">
                {editingId ? "Edit Product" : "New Product"}
              </h2>
              <button onClick={() => setShowForm(false)} className="text-muted-foreground hover:text-foreground">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium uppercase tracking-widest text-muted-foreground">Name</label>
                <input
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  required
                  className="border border-border bg-card px-3 py-2.5 text-sm text-foreground outline-none focus:border-primary"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium uppercase tracking-widest text-muted-foreground">Price</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={form.price}
                    onChange={(e) => setForm((p) => ({ ...p, price: parseFloat(e.target.value) || 0 }))}
                    required
                    className="border border-border bg-card px-3 py-2.5 text-sm text-foreground outline-none focus:border-primary"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium uppercase tracking-widest text-muted-foreground">Stock</label>
                  <input
                    type="number"
                    min="0"
                    value={form.stock}
                    onChange={(e) => setForm((p) => ({ ...p, stock: parseInt(e.target.value) || 0 }))}
                    required
                    className="border border-border bg-card px-3 py-2.5 text-sm text-foreground outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium uppercase tracking-widest text-muted-foreground">Image URL</label>
                <input
                  value={form.image}
                  onChange={(e) => setForm((p) => ({ ...p, image: e.target.value }))}
                  required
                  placeholder="https://..."
                  className="border border-border bg-card px-3 py-2.5 text-sm text-foreground outline-none focus:border-primary"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium uppercase tracking-widest text-muted-foreground">Category</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                  className="border border-border bg-card px-3 py-2.5 text-sm text-foreground outline-none focus:border-primary"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat.charAt(0).toUpperCase() + cat.slice(1)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium uppercase tracking-widest text-muted-foreground">Sizes</label>
                <div className="flex gap-2">
                  {SIZES.map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => toggleSize(size)}
                      className={`h-9 w-9 text-xs font-medium transition-all ${
                        form.sizes.includes(size)
                          ? "bg-primary text-primary-foreground"
                          : "border border-border text-muted-foreground hover:border-primary"
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium uppercase tracking-widest text-muted-foreground">Description</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                  required
                  rows={3}
                  className="border border-border bg-card px-3 py-2.5 text-sm text-foreground outline-none focus:border-primary"
                />
              </div>

              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => setForm((p) => ({ ...p, featured: e.target.checked }))}
                  className="accent-primary"
                />
                <span className="text-sm text-foreground">Featured product</span>
              </label>

              <button
                type="submit"
                disabled={saving}
                className="mt-2 bg-primary px-6 py-3 text-sm font-semibold uppercase tracking-widest text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                {saving ? "Saving..." : editingId ? "Update Product" : "Create Product"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Product List */}
      {products.length === 0 ? (
        <div className="py-16 text-center text-muted-foreground">
          No products yet. Add your first product above.
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {products.map((product) => (
            <div
              key={product._id}
              className="flex items-center gap-4 border border-border bg-card p-4"
            >
              <div className="relative h-16 w-12 flex-shrink-0 overflow-hidden rounded bg-secondary">
                <Image src={product.image} alt={product.name} fill className="object-cover" sizes="48px" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-medium text-foreground">{product.name}</h3>
                  {product.featured && (
                    <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary">
                      Featured
                    </span>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">
                  {product.category} / ${product.price.toFixed(2)} / Stock: {product.stock}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => openEdit(product)}
                  className="flex h-8 w-8 items-center justify-center text-muted-foreground transition-colors hover:text-primary"
                  aria-label={`Edit ${product.name}`}
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  onClick={() => handleDelete(product._id)}
                  className="flex h-8 w-8 items-center justify-center text-muted-foreground transition-colors hover:text-destructive"
                  aria-label={`Delete ${product.name}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
