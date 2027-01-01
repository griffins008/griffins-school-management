import { NextRequest, NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { getSession } from "@/lib/auth";
import { canAccessRole } from "@/lib/rbac";
import { prisma } from "@/lib/prisma";
import { parseUpdateStudentInput } from "@/lib/student-input";

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });
  if (!canAccessRole(session.role, ["ADMIN"])) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { id } = await params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const input = parseUpdateStudentInput(body);
  if (!input) {
    return NextResponse.json({ error: "Invalid student fields; enrollment changes require className and academicYear together" }, { status: 400 });
  }

  try {
    const student = await prisma.$transaction(async (tx) => {
      if (!await tx.student.findUnique({ where: { id }, select: { id: true } })) return null;

      const data: Prisma.StudentUpdateInput = {};
      if (input.admissionNo !== undefined) data.admissionNo = input.admissionNo;
      if (input.firstName !== undefined) data.firstName = input.firstName;
      if (input.lastName !== undefined) data.lastName = input.lastName;
      if (input.dateOfBirth !== undefined) data.dateOfBirth = new Date(`${input.dateOfBirth}T00:00:00.000Z`);
      if (input.status !== undefined) data.status = input.status;
      if (Object.keys(data).length) await tx.student.update({ where: { id }, data });

      if (input.enrollment) {
        const gradeLevel = await tx.gradeLevel.upsert({
          where: { name: input.enrollment.gradeName },
          update: {},
          create: { name: input.enrollment.gradeName },
        });
        const academicClass = await tx.academicClass.upsert({
          where: { name_gradeLevelId: { name: input.enrollment.className, gradeLevelId: gradeLevel.id } },
          update: {},
          create: { name: input.enrollment.className, gradeLevelId: gradeLevel.id },
        });
        await tx.enrollment.deleteMany({ where: { studentId: id, academicYear: input.enrollment.academicYear } });
        await tx.enrollment.create({
          data: {
            studentId: id,
            classId: academicClass.id,
            academicYear: input.enrollment.academicYear,
          },
        });
      }

      return tx.student.findUnique({ where: { id } });
    });

    return student
      ? NextResponse.json({ student })
      : NextResponse.json({ error: "Student not found" }, { status: 404 });
  } catch (error: unknown) {
    if (error && typeof error === "object" && "code" in error && error.code === "P2002") {
      return NextResponse.json({ error: "Admission number already exists" }, { status: 409 });
    }
    return NextResponse.json({ error: "Unable to update student" }, { status: 503 });
  }
}

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });
  if (!canAccessRole(session.role, ["ADMIN"])) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { id } = await params;
  try {
    const result = await prisma.$transaction(async (tx) => {
      const existing = await tx.student.findUnique({ where: { id }, select: { id: true } });
      if (!existing) return "not_found" as const;
      const invoices = await tx.invoice.findMany({ where: { studentId: id }, select: { id: true } });
      if (invoices.length) {
        const payments = await tx.payment.count({ where: { invoiceId: { in: invoices.map((invoice) => invoice.id) } } });
        if (payments) return "has_payments" as const;
      }
      await tx.guardianRelationship.deleteMany({ where: { studentId: id } });
      await tx.enrollment.deleteMany({ where: { studentId: id } });
      await tx.attendanceRecord.deleteMany({ where: { studentId: id } });
      await tx.gradeRecord.deleteMany({ where: { studentId: id } });
      await tx.assignmentSubmission.deleteMany({ where: { studentId: id } });
      await tx.invoice.deleteMany({ where: { studentId: id } });
      await tx.student.delete({ where: { id } });
      return "deleted" as const;
    });
    if (result === "has_payments") {
      return NextResponse.json({ error: "Student has payment history; deactivate the record instead of deleting it" }, { status: 409 });
    }
    return result === "deleted"
      ? NextResponse.json({ ok: true })
      : NextResponse.json({ error: "Student not found" }, { status: 404 });
  } catch (error: unknown) {
    if (error && typeof error === "object" && "code" in error && error.code === "P2025") {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }
    return NextResponse.json({ error: "Unable to delete student" }, { status: 503 });
  }
}
