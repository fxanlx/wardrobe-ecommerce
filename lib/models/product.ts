import mongoose, { Schema, type Document, type Model } from "mongoose"

export interface IProduct extends Document {
  _id: mongoose.Types.ObjectId
  name: string
  price: number
  image: string
  category: string
  sizes: string[]
  description: string
  stock: number
  featured: boolean
  createdAt: Date
  updatedAt: Date
}

const ProductSchema = new Schema<IProduct>(
  {
    name: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    image: { type: String, required: true },
    category: {
      type: String,
      required: true,
      enum: ["tops", "bottoms", "outerwear", "accessories"],
    },
    sizes: {
      type: [String],
      required: true,
      enum: ["S", "M", "L", "XL"],
    },
    description: { type: String, required: true },
    stock: { type: Number, required: true, min: 0, default: 0 },
    featured: { type: Boolean, default: false },
  },
  { timestamps: true }
)

export const Product: Model<IProduct> =
  mongoose.models.Product || mongoose.model<IProduct>("Product", ProductSchema)
