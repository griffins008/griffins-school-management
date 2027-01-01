import type { Role } from "./auth";

export function canAccessRole(userRole: Role, allowed: Role[]) {
  return allowed.includes(userRole);
}

export function canAccessSection(userRole: Role, section: string) {
  if (section === "staff" || section === "fees") return userRole !== "STUDENT";
  return true;
}
