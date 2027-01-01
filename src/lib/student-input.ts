type EnrollmentInput = {
  gradeName: string;
  className: string;
  academicYear: string;
};

export type CreateStudentInput = {
  firstName: string;
  lastName: string;
  admissionNo: string;
  dateOfBirth: string;
  enrollment: EnrollmentInput;
};

export type UpdateStudentInput = {
  firstName?: string;
  lastName?: string;
  admissionNo?: string;
  dateOfBirth?: string;
  status?: "ACTIVE" | "INACTIVE";
  enrollment?: EnrollmentInput;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function nonEmptyString(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function isDateOfBirth(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime())
    && date.toISOString().slice(0, 10) === value
    && date.getTime() <= Date.now();
}

function parseEnrollment(className: unknown, academicYear: unknown): EnrollmentInput | null {
  const normalizedClassName = nonEmptyString(className);
  const normalizedAcademicYear = nonEmptyString(academicYear);
  if (!normalizedClassName || !normalizedAcademicYear || !/^\d{4}$/.test(normalizedAcademicYear)) return null;

  const match = /^Grade\s+(\d+)([A-Za-z])$/i.exec(normalizedClassName);
  if (!match) return null;
  const grade = Number(match[1]);
  if (!Number.isSafeInteger(grade) || grade < 1) return null;

  return {
    gradeName: `Grade ${grade}`,
    className: `${grade}${match[2].toUpperCase()}`,
    academicYear: normalizedAcademicYear,
  };
}

export function parseCreateStudentInput(value: unknown): CreateStudentInput | null {
  if (!isRecord(value)) return null;
  const allowedFields = new Set(["firstName", "lastName", "admissionNo", "dateOfBirth", "className", "academicYear"]);
  if (Object.keys(value).some((field) => !allowedFields.has(field))) return null;

  const firstName = nonEmptyString(value.firstName);
  const lastName = nonEmptyString(value.lastName);
  const admissionNo = nonEmptyString(value.admissionNo);
  const dateOfBirth = nonEmptyString(value.dateOfBirth);
  const enrollment = parseEnrollment(value.className, value.academicYear);
  if (!firstName || !lastName || !admissionNo || !dateOfBirth || !isDateOfBirth(dateOfBirth) || !enrollment) return null;

  return { firstName, lastName, admissionNo, dateOfBirth, enrollment };
}

export function parseUpdateStudentInput(value: unknown): UpdateStudentInput | null {
  if (!isRecord(value)) return null;
  const allowedFields = new Set(["firstName", "lastName", "admissionNo", "dateOfBirth", "status", "className", "academicYear"]);
  if (Object.keys(value).some((field) => !allowedFields.has(field)) || Object.keys(value).length === 0) return null;

  const update: UpdateStudentInput = {};
  for (const field of ["firstName", "lastName", "admissionNo"] as const) {
    if (Object.hasOwn(value, field)) {
      const fieldValue = nonEmptyString(value[field]);
      if (!fieldValue) return null;
      update[field] = fieldValue;
    }
  }

  if (Object.hasOwn(value, "dateOfBirth")) {
    const dateOfBirth = nonEmptyString(value.dateOfBirth);
    if (!dateOfBirth || !isDateOfBirth(dateOfBirth)) return null;
    update.dateOfBirth = dateOfBirth;
  }

  if (Object.hasOwn(value, "status")) {
    if (value.status !== "ACTIVE" && value.status !== "INACTIVE") return null;
    update.status = value.status;
  }

  const hasClass = Object.hasOwn(value, "className");
  const hasAcademicYear = Object.hasOwn(value, "academicYear");
  if (hasClass !== hasAcademicYear) return null;
  if (hasClass) {
    const enrollment = parseEnrollment(value.className, value.academicYear);
    if (!enrollment) return null;
    update.enrollment = enrollment;
  }

  return update;
}
