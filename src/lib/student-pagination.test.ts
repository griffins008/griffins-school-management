import { describe, expect, it } from "vitest";
import { MAX_STUDENT_PAGE_SIZE, STUDENT_PAGE_SIZE, parseStudentPagination } from "./student-pagination";

describe("student pagination", () => {
  it("uses the default page and page size", () => {
    expect(parseStudentPagination(new URLSearchParams())).toEqual({ page: 1, pageSize: STUDENT_PAGE_SIZE });
  });

  it("rejects invalid page values", () => {
    expect(parseStudentPagination(new URLSearchParams("page=0"))).toBeNull();
    expect(parseStudentPagination(new URLSearchParams("page=1.5"))).toBeNull();
    expect(parseStudentPagination(new URLSearchParams("pageSize=0"))).toBeNull();
  });

  it("caps requested page sizes", () => {
    expect(parseStudentPagination(new URLSearchParams("pageSize=500"))).toEqual({
      page: 1,
      pageSize: MAX_STUDENT_PAGE_SIZE,
    });
  });
});
