import { NextResponse } from "next/server"
import { getSession } from "@/lib/auth"
import { connectDB } from "@/lib/mongodb"
import { User } from "@/lib/models/user"

export async function GET() {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ user: null })
  }

  try {
    await connectDB()
    const user = await User.findById(session.userId).select("name email role").lean()
    if (user) {
      return NextResponse.json({
        user: {
          id: session.userId,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      })
    }
  } catch {
    // DB unavailable, return session data only
  }

  return NextResponse.json({
    user: {
      id: session.userId,
      name: session.email.split("@")[0],
      email: session.email,
      role: session.role,
    },
  })
}
