import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { canAccessRole } from "@/lib/rbac";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });

  try {
    const classes = await prisma.academicClass.findMany({
      include: {
        gradeLevel: true,
        _count: { select: { enrollments: true } },
        timetable: { include: { classroom: true, subject: true } },
      },
      orderBy: [{ gradeLevel: { name: "asc" } }, { name: "asc" }],
    });
    return NextResponse.json({ classes });
  } catch {
    return NextResponse.json({ error: "Classes database unavailable" }, { status: 503 });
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

  const { name, gradeLevel, formTeacherId } = body as Record<string, unknown>;
  if (typeof name !== "string" || typeof gradeLevel !== "string" || !name.trim() || !gradeLevel.trim()) {
    return NextResponse.json({ error: "name and gradeLevel are required" }, { status: 400 });
  }
  if (formTeacherId !== undefined && typeof formTeacherId !== "string") {
    return NextResponse.json({ error: "Invalid formTeacherId" }, { status: 400 });
  }

  try {
    const level = await prisma.gradeLevel.upsert({
      where: { name: gradeLevel.trim() },
      update: {},
      create: { name: gradeLevel.trim() },
    });
    const academicClass = await prisma.academicClass.create({
      data: {
        name: name.trim(),
        gradeLevelId: level.id,
        formTeacherId: typeof formTeacherId === "string" && formTeacherId ? formTeacherId : null,
      },
      include: { gradeLevel: true, formTeacher: true, _count: { select: { enrollments: true } } },
    });
    return NextResponse.json({ class: academicClass }, { status: 201 });
  } catch (error: unknown) {
    if (error && typeof error === "object" && "code" in error && error.code === "P2002") {
      return NextResponse.json({ error: "This class already exists" }, { status: 409 });
    }
    return NextResponse.json({ error: "Unable to create class" }, { status: 503 });
  }
}
