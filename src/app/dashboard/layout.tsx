import Link from "next/link";
import { requireSession } from "@/lib/auth";
import { BarChart3, Bell, BookOpen, CalendarDays, ClipboardCheck, GraduationCap, LayoutDashboard, MessageSquare, Settings, Users, WalletCards, Megaphone, LogOut } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import MobileDashboardMenu from "./mobile-dashboard-menu";

const links: Array<[string, string, LucideIcon]> = [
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
];

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await requireSession();
  return (
    <div className="min-h-screen bg-[#f4f7fb]">
      <aside className="fixed left-0 top-0 hidden h-screen w-64 border-r border-slate-200/80 bg-white px-4 py-5 md:block">
        <Link href="/" className="flex items-center gap-3 px-2 text-lg font-bold text-slate-900">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#1d5ed8] text-white"><BookOpen size={20}/></span>
          Griffins
        </Link>
        <nav className="mt-7 space-y-1">
          {links.map(([label, href, Icon]) => {
            const disabledForRole = session.role === "STUDENT" && (href === "/dashboard/staff" || href === "/dashboard/fees");
            if (disabledForRole) return null;
            return (
              <Link key={String(href)} href={String(href)} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-500 transition hover:bg-blue-50 hover:text-blue-700">
                <Icon size={18} strokeWidth={2}/>{String(label)}
              </Link>
            );
          })}
        </nav>
        <form action="/api/auth/logout" method="post" className="absolute bottom-5 left-4 right-4">
          <button className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-50"><LogOut size={16}/>Sign out</button>
        </form>
      </aside>
      <main className="md:ml-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200/80 bg-white/95 px-5 backdrop-blur md:px-8">
          <div className="flex items-center gap-3">
            <MobileDashboardMenu role={session.role} />
            <div>
              <h1 className="text-sm font-bold text-slate-800">School workspace</h1>
              <p className="text-xs text-slate-400">Academic year 2026</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button className="relative grid h-9 w-9 place-items-center rounded-full border border-slate-200 text-slate-500"><Bell size={17}/><span className="absolute right-1 top-1 h-2 w-2 rounded-full border-2 border-white bg-red-500"/></button>
            <div className="hidden text-right sm:block"><p className="text-sm font-bold text-slate-800">{session.name}</p><p className="text-xs font-semibold text-slate-400">{session.role}</p></div>
            <div className="grid h-9 w-9 place-items-center rounded-full bg-[#eaf2ff] text-sm font-bold text-blue-700">{session.name.split(" ").map((v) => v[0]).join("").slice(0,2)}</div>
          </div>
        </header>
        <div className="p-5 md:p-8">{children}</div>
      </main>
    </div>
  );
}
