import { NextRequest, NextResponse } from "next/server";
import { signSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { verifyPassword } from "@/lib/password";

export async function POST(request: NextRequest) {
  let email: unknown;
  let password: unknown;
  try {
    ({ email, password } = await request.json() as { email: unknown; password: unknown });
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
    return NextResponse.json({ error: "Email and password are required" }, { status: 400 });
  }

  let user;
  try {
    user = await prisma.user.findUnique({
      where: { email: email.trim().toLowerCase() },
      include: { role: true },
    });
  } catch {
    return NextResponse.json({ error: "Authentication database unavailable" }, { status: 503 });
  }
  if (!user || !user.active || !(await verifyPassword(password, user.password))) {
    return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
  }

  const session = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role.name,
    expiresAt: Date.now() + 8 * 60 * 60 * 1000,
  };
  const encoded = signSession(session);
  const response = NextResponse.json({ user: { id: session.id, name: session.name, email: session.email, role: session.role } });
  response.cookies.set("griffins_session", encoded, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 8 });
  return response;
}
