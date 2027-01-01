import { NextRequest, NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { getSession } from "@/lib/auth";
import { canAccessRole } from "@/lib/rbac";
import { prisma } from "@/lib/prisma";
import { parseStudentPagination } from "@/lib/student-pagination";
import { getStudentScope } from "@/lib/student-access";
import { parseCreateStudentInput } from "@/lib/student-input";

async function listStudents(where: Prisma.StudentWhereInput | undefined, page: number, pageSize: number) {
  const findRecords = (requestedPage: number) => prisma.student.findMany({
    where,
    skip: (requestedPage - 1) * pageSize,
    take: pageSize,
    select: {
      id: true,
      admissionNo: true,
      firstName: true,
      lastName: true,
      status: true,
      enrollments: {
        select: { class: { select: { name: true, gradeLevel: { select: { name: true } } } } },
        orderBy: { academicYear: "desc" },
        take: 1,
      },
    },
    orderBy: { admissionNo: "asc" },
  });
  const [initialRecords, total] = await Promise.all([
    findRecords(page),
    prisma.student.count({ where }),
  ]);
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(page, totalPages);
  const records = currentPage === page ? initialRecords : await findRecords(currentPage);

  const attendanceGroups = records.length
    ? await prisma.attendanceRecord.groupBy({
        by: ["studentId", "status"],
        where: { studentId: { in: records.map((record) => record.id) } },
        _count: { _all: true },
      })
    : [];
  const attendanceByStudent = new Map<string, { present: number; total: number }>();
  for (const group of attendanceGroups) {
    const counts = attendanceByStudent.get(group.studentId) ?? { present: 0, total: 0 };
    counts.total += group._count._all;
    if (group.status === "PRESENT") counts.present += group._count._all;
    attendanceByStudent.set(group.studentId, counts);
  }

  const students = records.map((record) => {
    const enrollment = record.enrollments[0];
    const attendanceCounts = attendanceByStudent.get(record.id);
    const attendance = attendanceCounts?.total
      ? `${Math.round((attendanceCounts.present / attendanceCounts.total) * 100)}%`
      : "0%";
    return {
      id: record.id,
      admissionNo: record.admissionNo,
      firstName: record.firstName,
      lastName: record.lastName,
      className: enrollment ? `Grade ${enrollment.class.gradeLevel.name.replace("Grade ", "")}${enrollment.class.name}` : "Unassigned",
      status: record.status === "ACTIVE" ? "ACTIVE" : "INACTIVE",
      attendance,
    };
  });

  return { students, page: currentPage, pageSize, total, totalPages };
}

export async function GET(request: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });
  const accessScope = getStudentScope(session.role, session.id);

  const pagination = parseStudentPagination(request.nextUrl.searchParams);
  if (!pagination) return NextResponse.json({ error: "Invalid pagination parameters" }, { status: 400 });

  const searchTerms = request.nextUrl.searchParams.get("q")?.trim().split(/\s+/).filter(Boolean) ?? [];
  const searchWhere: Prisma.StudentWhereInput | undefined = searchTerms.length
    ? {
        AND: searchTerms.map((term) => ({
          OR: [
            { firstName: { contains: term, mode: "insensitive" } },
            { lastName: { contains: term, mode: "insensitive" } },
            { admissionNo: { contains: term, mode: "insensitive" } },
            { enrollments: { some: { class: { name: { contains: term, mode: "insensitive" } } } } },
            { enrollments: { some: { class: { gradeLevel: { name: { contains: term, mode: "insensitive" } } } } } },
          ],
        })),
      }
    : undefined;
  const where: Prisma.StudentWhereInput | undefined = accessScope && searchWhere
    ? { AND: [accessScope, searchWhere] }
    : accessScope ?? searchWhere;

  try {
    return NextResponse.json(await listStudents(where, pagination.page, pagination.pageSize));
  } catch {
    return NextResponse.json({ error: "Student database unavailable" }, { status: 503 });
  }
}

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });
  if (!canAccessRole(session.role, ["ADMIN"])) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const input = parseCreateStudentInput(body);
  if (!input) {
    return NextResponse.json({
      error: "firstName, lastName, admissionNo, dateOfBirth, className and a four-digit academicYear are required",
    }, { status: 400 });
  }

  try {
    const student = await prisma.$transaction(async (tx) => {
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
      const createdStudent = await tx.student.create({
        data: {
          firstName: input.firstName,
          lastName: input.lastName,
          admissionNo: input.admissionNo,
          dateOfBirth: new Date(`${input.dateOfBirth}T00:00:00.000Z`),
        },
      });
      await tx.enrollment.create({
        data: {
          studentId: createdStudent.id,
          classId: academicClass.id,
          academicYear: input.enrollment.academicYear,
        },
      });
      return createdStudent;
    });

    return NextResponse.json({ student }, { status: 201 });
  } catch (error: unknown) {
    if (error && typeof error === "object" && "code" in error && error.code === "P2002") {
      return NextResponse.json({ error: "Admission number already exists" }, { status: 409 });
    }
    return NextResponse.json({ error: "Unable to create student" }, { status: 503 });
  }
}
