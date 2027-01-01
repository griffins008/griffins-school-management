import { describe, expect, it } from "vitest";
import { parseCreateStudentInput, parseUpdateStudentInput } from "./student-input";

const validStudent = {
  firstName: "Aisha",
  lastName: "Kamau",
  admissionNo: "ADM-2027-024",
  dateOfBirth: "2013-05-12",
  className: "Grade 8A",
  academicYear: "2027",
};

describe("student input validation", () => {
  it("requires a real date of birth and explicit academic year", () => {
    expect(parseCreateStudentInput(validStudent)).toEqual({
      firstName: "Aisha",
      lastName: "Kamau",
      admissionNo: "ADM-2027-024",
      dateOfBirth: "2013-05-12",
      enrollment: { gradeName: "Grade 8", className: "8A", academicYear: "2027" },
    });
    expect(parseCreateStudentInput({ ...validStudent, dateOfBirth: "2013-02-30" })).toBeNull();
    expect(parseCreateStudentInput({ ...validStudent, academicYear: undefined })).toBeNull();
  });

  it("rejects malformed class and academic year values", () => {
    expect(parseCreateStudentInput({ ...validStudent, className: "Grade 8" })).toBeNull();
    expect(parseCreateStudentInput({ ...validStudent, academicYear: "2026-2027" })).toBeNull();
  });

  it("requires class and year together when changing enrollment", () => {
    expect(parseUpdateStudentInput({ className: "Grade 8A" })).toBeNull();
    expect(parseUpdateStudentInput({ academicYear: "2027" })).toBeNull();
    expect(parseUpdateStudentInput({ className: "Grade 8A", academicYear: "2027" })).toEqual({
      enrollment: { gradeName: "Grade 8", className: "8A", academicYear: "2027" },
    });
  });

  it("rejects derived attendance as an editable student field", () => {
    expect(parseUpdateStudentInput({ attendance: "100%" })).toBeNull();
  });
});
