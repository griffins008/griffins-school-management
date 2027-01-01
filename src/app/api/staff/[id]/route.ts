import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { canAccessRole } from "@/lib/rbac";
import { prisma } from "@/lib/prisma";

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });
  if (!canAccessRole(session.role, ["ADMIN"])) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { id } = await params;

  const deleted = await prisma.$transaction(async (tx) => {
    const staff = await tx.staff.findUnique({ where: { id } });
    if (!staff) return null;
    await tx.academicClass.updateMany({ where: { formTeacherId: id }, data: { formTeacherId: null } });
    await tx.assignment.deleteMany({ where: { teacherId: id } });
    await tx.staff.update({ where: { id }, data: { userId: null } });
    return tx.staff.delete({ where: { id } });
  }).catch(() => null);

  return deleted
    ? NextResponse.json({ ok: true })
    : NextResponse.json({ error: "Staff member not found" }, { status: 404 });
}
