export const STUDENT_PAGE_SIZE = 25;
export const MAX_STUDENT_PAGE_SIZE = 100;

export type StudentPagination = {
  page: number;
  pageSize: number;
};

export function parseStudentPagination(params: URLSearchParams): StudentPagination | null {
  const pageValue = params.get("page");
  const pageSizeValue = params.get("pageSize");
  const page = pageValue === null ? 1 : Number(pageValue);
  const requestedPageSize = pageSizeValue === null ? STUDENT_PAGE_SIZE : Number(pageSizeValue);

  if (!Number.isSafeInteger(page) || page < 1 || !Number.isSafeInteger(requestedPageSize) || requestedPageSize < 1) {
    return null;
  }

  return { page, pageSize: Math.min(requestedPageSize, MAX_STUDENT_PAGE_SIZE) };
}
