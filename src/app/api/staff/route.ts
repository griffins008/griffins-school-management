import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { canAccessRole } from "@/lib/rbac";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });
  if (!canAccessRole(session.role, ["ADMIN", "TEACHER"])) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  try {
    const staff = await prisma.staff.findMany({
      orderBy: { employeeNo: "asc" },
      include: { user: { select: { active: true } } },
    });
    return NextResponse.json({ staff });
  } catch {
    return NextResponse.json({ error: "Staff database unavailable" }, { status: 503 });
  }
}

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });
  if (!canAccessRole(session.role, ["ADMIN"])) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  if (!body || typeof body !== "object") return NextResponse.json({ error: "Invalid request body" }, { status: 400 });

  const { employeeNo, firstName, lastName, department, position } = body as Record<string, unknown>;
  if (typeof employeeNo !== "string" || typeof firstName !== "string" || typeof lastName !== "string") {
    return NextResponse.json({ error: "employeeNo, firstName and lastName are required" }, { status: 400 });
  }
  if (!employeeNo.trim() || !firstName.trim() || !lastName.trim()) {
    return NextResponse.json({ error: "employeeNo, firstName and lastName are required" }, { status: 400 });
  }
  if ((department !== undefined && typeof department !== "string") || (position !== undefined && typeof position !== "string")) {
    return NextResponse.json({ error: "Invalid staff fields" }, { status: 400 });
  }

  try {
    const staff = await prisma.staff.create({
      data: {
        employeeNo: employeeNo.trim(),
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        department: typeof department === "string" ? department.trim() || null : null,
        position: typeof position === "string" ? position.trim() || null : null,
      },
    });
    return NextResponse.json({ staff }, { status: 201 });
  } catch (error: unknown) {
    if (error && typeof error === "object" && "code" in error && error.code === "P2002") {
      return NextResponse.json({ error: "Employee number already exists" }, { status: 409 });
    }
    return NextResponse.json({ error: "Unable to create staff member" }, { status: 503 });
  }
}
