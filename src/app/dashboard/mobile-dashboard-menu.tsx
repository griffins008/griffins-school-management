"use client";

import Link from "next/link";
import {
  BarChart3,
  BookOpen,
  CalendarDays,
  ClipboardCheck,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  Megaphone,
  MessageSquare,
  Settings,
  Users,
  WalletCards,
  X,
} from "lucide-react";
import { useState } from "react";
import type { Role } from "@/lib/auth";

const links = [
  ["Dashboard", "/dashboard", LayoutDashboard],
  ["Students", "/dashboard/students", GraduationCap],
  ["Staff", "/dashboard/staff", Users],
  ["Classes", "/dashboard/classes", BookOpen],
  ["Attendance", "/dashboard/attendance", ClipboardCheck],
  ["Grades", "/dashboard/grades", BarChart3],
  ["Fees", "/dashboard/fees", WalletCards],
  ["Assignments", "/dashboard/assignments", CalendarDays],
  ["Announcements", "/dashboard/announcements", Megaphone],
  ["Communication", "/dashboard/communication", MessageSquare],
  ["Settings", "/dashboard/settings", Settings],
] as const;

export default function MobileDashboardMenu({ role }: { role: Role }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200 text-slate-600 md:hidden"
        aria-label="Open navigation"
        aria-expanded={open}
      >
        <Menu size={18} />
      </button>
      {open && (
        <div className="fixed inset-0 z-50 md:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-slate-950/35 backdrop-blur-sm"
            onClick={() => setOpen(false)}
            aria-label="Close navigation"
          />
          <aside className="absolute inset-y-0 left-0 w-72 bg-white p-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-900">Griffins</span>
              <button type="button" onClick={() => setOpen(false)} className="grid h-9 w-9 place-items-center rounded-lg text-slate-500 hover:bg-slate-100" aria-label="Close navigation">
                <X size={18} />
              </button>
            </div>
            <nav className="mt-5 space-y-1">
              {links.map(([label, href, Icon]) => {
                if (role === "STUDENT" && (href === "/dashboard/staff" || href === "/dashboard/fees")) return null;
                return (
                  <Link key={href} href={href} onClick={() => setOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-500 hover:bg-blue-50 hover:text-blue-700">
                    <Icon size={18} />{label}
                  </Link>
                );
              })}
            </nav>
            <form action="/api/auth/logout" method="post" className="absolute bottom-5 left-4 right-4">
              <button className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 py-2.5 text-sm font-bold text-slate-600">
                <LogOut size={16} />Sign out
              </button>
            </form>
          </aside>
        </div>
      )}
    </>
  );
}
