import { PrismaClient, RoleName, InvoiceStatus, AttendanceStatus } from "@prisma/client";
import { hashPassword } from "../src/lib/password";

const prisma = new PrismaClient();

async function main() {
  if (process.env.NODE_ENV === "production") {
    throw new Error("Refusing to seed demo accounts in production.");
  }
  const demoPassword = process.env.SEED_DEMO_PASSWORD;
  if (!demoPassword || demoPassword.length < 12) {
    throw new Error("SEED_DEMO_PASSWORD must be set to at least 12 characters.");
  }
  const hashedPassword = await hashPassword(demoPassword);
  const roles = await Promise.all(Object.values(RoleName).map(name =>
    prisma.role.upsert({ where: { name }, update: {}, create: { name } })
  ));
  const adminRole = roles.find((r) => r.name === "ADMIN")!;
  const teacherRole = roles.find((r) => r.name === "TEACHER")!;
  const studentRole = roles.find((r) => r.name === "STUDENT")!;
  const parentRole = roles.find((r) => r.name === "PARENT")!;

  await prisma.user.upsert({
    where: { email: "admin@example.test" },
    update: { password: hashedPassword, active: true },
    create: { email: "admin@example.test", name: "Demo Administrator", password: hashedPassword, roleId: adminRole.id }
  });
  const teacherUser = await prisma.user.upsert({
    where: { email: "teacher@example.test" },
    update: { password: hashedPassword, active: true },
    create: { email: "teacher@example.test", name: "Demo Teacher", password: hashedPassword, roleId: teacherRole.id }
  });
  const studentUser = await prisma.user.upsert({
    where: { email: "student@example.test" },
    update: { password: hashedPassword, active: true },
    create: { email: "student@example.test", name: "Demo Student", password: hashedPassword, roleId: studentRole.id }
  });
  const parentUser = await prisma.user.upsert({
    where: { email: "parent@example.test" },
    update: { password: hashedPassword, active: true },
    create: { email: "parent@example.test", name: "Demo Parent", password: hashedPassword, roleId: parentRole.id }
  });

  const staff = await prisma.staff.upsert({
    where: { employeeNo: "DEMO-001" }, update: {},
    create: { employeeNo: "DEMO-001", firstName: "Demo", lastName: "Teacher", department: "Science", position: "Teacher", userId: teacherUser.id }
  });
  const grade = await prisma.gradeLevel.upsert({ where: { name: "Grade 8" }, update: {}, create: { name: "Grade 8" } });
  const classroom = await prisma.classroom.upsert({ where: { name: "Room 101" }, update: {}, create: { name: "Room 101", capacity: 32 } });
  const klass = await prisma.academicClass.upsert({
    where: { name_gradeLevelId: { name: "8A", gradeLevelId: grade.id } },
    update: {},
    create: { name: "8A", gradeLevelId: grade.id, formTeacherId: staff.id }
  });
  const subject = await prisma.subject.upsert({
    where: { code: "MATH8" }, update: {},
    create: { name: "Mathematics", code: "MATH8", classId: klass.id }
  });
  await prisma.timetableEntry.createMany({
    skipDuplicates: true,
    data: [
      { classId: klass.id, classroomId: classroom.id, subjectId: subject.id, dayOfWeek: 1, startsAt: "08:00", endsAt: "09:00" },
      { classId: klass.id, classroomId: classroom.id, subjectId: subject.id, dayOfWeek: 3, startsAt: "10:00", endsAt: "11:00" }
    ]
  });
  const student = await prisma.student.upsert({
    where: { admissionNo: "DEMO-2027-001" }, update: {},
    create: { admissionNo: "DEMO-2027-001", firstName: "Demo", lastName: "Student", dateOfBirth: new Date("2013-05-12"), userId: studentUser.id }
  });
  await prisma.enrollment.upsert({
    where: { studentId_classId_academicYear: { studentId: student.id, classId: klass.id, academicYear: "2026" } },
    update: {},
    create: { studentId: student.id, classId: klass.id, academicYear: "2026" }
  });
  await prisma.attendanceRecord.upsert({
    where: { studentId_date: { studentId: student.id, date: new Date("2026-12-28T00:00:00Z") } },
    update: {},
    create: { studentId: student.id, date: new Date("2026-12-28T00:00:00Z"), status: AttendanceStatus.PRESENT }
  });
  const assessment = await prisma.assessment.create({ data: { name: "Algebra Quiz", subjectId: subject.id, maxScore: 100, date: new Date("2026-12-20") } });
  await prisma.gradeRecord.upsert({
    where: { studentId_assessmentId: { studentId: student.id, assessmentId: assessment.id } },
    update: {},
    create: { studentId: student.id, assessmentId: assessment.id, score: 92 }
  });
  await prisma.assignment.create({ data: { title: "Linear equations practice", description: "Complete exercises 1–20.", dueDate: new Date("2027-01-05"), subjectId: subject.id, teacherId: staff.id } });
  const parent = await prisma.parent.upsert({
    where: { id: "seed-parent" }, update: {},
    create: { id: "seed-parent", firstName: "Demo", lastName: "Parent", userId: parentUser.id }
  });
  await prisma.guardianRelationship.upsert({
    where: { studentId_parentId: { studentId: student.id, parentId: parent.id } }, update: {},
    create: { studentId: student.id, parentId: parent.id, relation: "Mother" }
  });
  const fee = await prisma.fee.create({ data: { name: "Term 1 Tuition", amount: 45000, academicYear: "2026" } });
  await prisma.invoice.create({ data: { studentId: student.id, feeId: fee.id, amount: 45000, dueDate: new Date("2027-01-31"), status: InvoiceStatus.ISSUED } });
  await prisma.announcement.create({ data: { title: "Welcome back!", body: "Classes resume on 12 January. Please review the term timetable.", audience: "ALL" } });
  console.log("Seed data created.");
}

main().finally(() => prisma.$disconnect());
