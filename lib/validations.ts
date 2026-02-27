import { z } from "zod"

export const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
})

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
})

export const productSchema = z.object({
  name: z.string().min(1, "Product name is required"),
  price: z.number().min(0, "Price must be positive"),
  image: z.string().url("Must be a valid URL"),
  category: z.enum(["tops", "bottoms", "outerwear", "accessories"]),
  sizes: z.array(z.enum(["S", "M", "L", "XL"])).min(1, "At least one size required"),
  description: z.string().min(1, "Description is required"),
  stock: z.number().int().min(0, "Stock must be non-negative"),
  featured: z.boolean().optional(),
})

export const orderSchema = z.object({
  items: z.array(
    z.object({
      productId: z.string(),
      name: z.string(),
      price: z.number(),
      quantity: z.number().int().min(1),
      size: z.string(),
      image: z.string(),
    })
  ).min(1, "Order must have at least one item"),
  shippingAddress: z.object({
    fullName: z.string().min(1, "Full name is required"),
    address: z.string().min(1, "Address is required"),
    city: z.string().min(1, "City is required"),
    postalCode: z.string().min(1, "Postal code is required"),
    country: z.string().min(1, "Country is required"),
  }),
})
