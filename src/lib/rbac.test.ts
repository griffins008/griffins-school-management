import { describe, expect, it } from "vitest";
import { canAccessRole, canAccessSection } from "./rbac";

describe("role access", () => {
  it("allows administrator operations", () => {
    expect(canAccessRole("ADMIN", ["ADMIN"])).toBe(true);
  });
  it("denies student administrator operations", () => {
    expect(canAccessRole("STUDENT", ["ADMIN"])).toBe(false);
  });
  it("allows staff directories for teachers", () => {
    expect(canAccessRole("TEACHER", ["ADMIN", "TEACHER"])).toBe(true);
  });
  it("denies student access to staff and fees", () => {
    expect(canAccessSection("STUDENT", "staff")).toBe(false);
    expect(canAccessSection("STUDENT", "fees")).toBe(false);
  });
  it("allows administrator access to all sections", () => {
    expect(canAccessSection("ADMIN", "staff")).toBe(true);
    expect(canAccessSection("ADMIN", "fees")).toBe(true);
  });
});
