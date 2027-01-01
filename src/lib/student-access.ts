import type { Prisma } from "@prisma/client";
import type { Role } from "./auth";

export function getStudentScope(role: Role, userId: string): Prisma.StudentWhereInput | undefined {
  switch (role) {
    case "ADMIN":
      return undefined;
    case "TEACHER":
      return {
        enrollments: {
          some: {
            class: {
              formTeacher: {
                is: { userId },
              },
            },
          },
        },
      };
    case "PARENT":
      return {
        guardians: {
          some: {
            parent: {
              is: { userId },
            },
          },
        },
      };
    case "STUDENT":
      return { userId };
  }
}
