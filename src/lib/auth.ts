import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createHmac, timingSafeEqual } from "node:crypto";

export type Role = "ADMIN" | "TEACHER" | "STUDENT" | "PARENT";

export type Session = { id: string; name: string; email: string; role: Role; expiresAt: number };

function getAuthSecret() {
  if (process.env.AUTH_SECRET) return process.env.AUTH_SECRET;
  if (process.env.NODE_ENV === "production") {
    throw new Error("AUTH_SECRET must be configured in production");
  }
  return "local-demo-change-before-production-2026";
}

export function signSession(session: Session) {
  const payload = Buffer.from(JSON.stringify(session)).toString("base64url");
  const signature = createHmac("sha256", getAuthSecret())
    .update(payload)
    .digest("base64url");
  return `${payload}.${signature}`;
}

export function verifySession(value: string): Session | null {
  const [payload, signature, extra] = value.split(".");
  if (!payload || !signature || extra) return null;
  let secret: string;
  try {
    secret = getAuthSecret();
  } catch {
    return null;
  }
  const expected = createHmac("sha256", secret)
    .update(payload)
    .digest("base64url");
  const actualBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);
  if (actualBuffer.length !== expectedBuffer.length || !timingSafeEqual(actualBuffer, expectedBuffer)) return null;
  try {
    const session = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as Partial<Session>;
    if (
      typeof session.name !== "string"
      || typeof session.email !== "string"
      || typeof session.id !== "string"
      || typeof session.expiresAt !== "number"
      || typeof session.role !== "string"
      || !["ADMIN", "TEACHER", "STUDENT", "PARENT"].includes(session.role)
    ) return null;
    if (session.expiresAt <= Date.now()) return null;
    return session as Session;
  } catch {
    return null;
  }
}

export async function getSession(): Promise<Session | null> {
  const store = await cookies();
  const value = store.get("griffins_session")?.value;
  if (!value) return null;
  return verifySession(value);
}

export async function requireSession(roles?: Role[]) {
  const session = await getSession();
  if (!session) redirect("/login");
  if (roles && !roles.includes(session.role)) redirect("/dashboard");
  return session;
}
