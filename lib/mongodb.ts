import mongoose from "mongoose"

const MONGODB_URI = process.env.MONGODB_URI

interface MongooseCache {
  conn: typeof mongoose | null
  promise: Promise<typeof mongoose> | null
  lastFailedAt: number
}

declare global {
  // eslint-disable-next-line no-var
  var mongoose: MongooseCache | undefined
}

const cached: MongooseCache = global.mongoose || {
  conn: null,
  promise: null,
  lastFailedAt: 0,
}

if (!global.mongoose) {
  global.mongoose = cached
}

// Cooldown period: don't retry MongoDB for 60 seconds after a failure
const RETRY_COOLDOWN_MS = 60_000

export async function connectDB() {
  if (!MONGODB_URI) {
    throw new Error("MONGODB_URI is not defined")
  }

  if (cached.conn) {
    return cached.conn
  }

  // If we recently failed, don't retry - immediately throw to trigger fallback
  if (cached.lastFailedAt && Date.now() - cached.lastFailedAt < RETRY_COOLDOWN_MS) {
    throw new Error("MongoDB connection recently failed - using fallback data")
  }

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(MONGODB_URI, {
        bufferCommands: false,
        serverSelectionTimeoutMS: 5000,
        connectTimeoutMS: 5000,
      })
      .catch((err) => {
        cached.promise = null
        cached.lastFailedAt = Date.now()
        throw err
      })
  }

  cached.conn = await cached.promise
  return cached.conn
}
