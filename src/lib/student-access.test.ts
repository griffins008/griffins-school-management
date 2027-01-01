import { describe, expect, it } from "vitest";
import { getStudentScope } from "./student-access";

describe("student access scope", () => {
  it("allows administrators to query all students", () => {
    expect(getStudentScope("ADMIN", "admin-id")).toBeUndefined();
  });

  it("limits teachers to students in their assigned classes", () => {
    expect(getStudentScope("TEACHER", "teacher-id")).toEqual({
      enrollments: {
        some: {
          class: {
            formTeacher: {
              is: { userId: "teacher-id" },
            },
          },
        },
      },
    });
  });

  it("limits parents to students linked to their account", () => {
    expect(getStudentScope("PARENT", "parent-id")).toEqual({
      guardians: {
        some: {
          parent: {
            is: { userId: "parent-id" },
          },
        },
      },
    });
  });

  it("limits students to their own record", () => {
    expect(getStudentScope("STUDENT", "student-user-id")).toEqual({
      userId: "student-user-id",
    });
  });
});
