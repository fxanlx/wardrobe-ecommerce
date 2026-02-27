import { NextResponse } from "next/server"
import { connectDB } from "@/lib/mongodb"
import { User } from "@/lib/models/user"
import { registerSchema } from "@/lib/validations"
import { signToken, setSessionCookie } from "@/lib/auth"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const parsed = registerSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0].message },
        { status: 400 }
      )
    }

    await connectDB()

    const existingUser = await User.findOne({ email: parsed.data.email })
    if (existingUser) {
      return NextResponse.json({ error: "Email already exists" }, { status: 409 })
    }

    // Use dynamic import for bcryptjs to avoid edge runtime issues
    const bcrypt = await import("bcryptjs")
    const hashedPassword = await bcrypt.hash(parsed.data.password, 12)

    const user = await User.create({
      name: parsed.data.name,
      email: parsed.data.email,
      password: hashedPassword,
    })

    const token = await signToken({
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
    })

    await setSessionCookie(token)

    return NextResponse.json({
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
      },
    })
  } catch (error) {
    console.error("Register error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
