import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ArrowUpRight, CalendarDays, CheckCircle2, Clock3, Users } from "lucide-react";

export default async function DashboardPage() {
  const session = await requireSession();
  const [studentCount, staffCount, classCount, outstandingInvoices] = await Promise.all([
    prisma.student.count(),
    prisma.staff.count(),
    prisma.academicClass.count(),
    session.role === "ADMIN"
      ? prisma.invoice.aggregate({ _sum: { amount: true }, where: { status: { not: "PAID" } } })
      : Promise.resolve(null),
  ]);
  const view = session.role === "ADMIN"
    ? {
        title: "Administration overview",
        stats: [
          ["Students", studentCount.toLocaleString(), "Live records"],
          ["Staff", staffCount.toLocaleString(), "Live records"],
          ["Classes", classCount.toLocaleString(), "Active classes"],
          ["Outstanding fees", `KES ${Number(outstandingInvoices?._sum.amount || 0).toLocaleString()}`, "Open invoices"],
        ],
      }
    : {
        title: session.role === "TEACHER" ? "Teacher workspace" : session.role === "STUDENT" ? "Student overview" : "Family overview",
        stats: [
          ["School students", studentCount.toLocaleString(), "Live records"],
          ["Staff", staffCount.toLocaleString(), "Live records"],
          ["Classes", classCount.toLocaleString(), "Active classes"],
          ["My role", session.role, "School workspace"],
        ],
      };
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-bold text-blue-600">Monday, 28 December</p>
          <h2 className="mt-1 text-3xl font-bold tracking-tight text-slate-950">{view.title}</h2>
          <p className="mt-2 text-sm text-slate-500">Here is what is happening across the school today.</p>
        </div>
        <button className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 shadow-sm">
          <CalendarDays size={16}/> Today
        </button>
      </div>
      <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {view.stats.map(([label, value, change], i) => <article key={label} className="rounded-2xl border border-slate-200/70 bg-white p-5 shadow-[0_8px_30px_rgba(15,23,42,0.03)]">
          <div className="flex items-center justify-between"><p className="text-sm font-semibold text-slate-500">{label}</p><span className={`grid h-9 w-9 place-items-center rounded-xl ${i % 2 ? "bg-amber-50 text-amber-600" : "bg-blue-50 text-blue-600"}`}>{i === 0 ? <Users size={17}/> : i === 1 ? <CheckCircle2 size={17}/> : i === 2 ? <Clock3 size={17}/> : <ArrowUpRight size={17}/>}</span></div>
          <p className="mt-4 text-3xl font-bold tracking-tight text-slate-950">{value}</p><p className="mt-2 text-xs font-bold text-emerald-600">{change}</p>
        </article>)}
      </div>
      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <article className="rounded-2xl border border-slate-200/70 bg-white p-6 shadow-[0_8px_30px_rgba(15,23,42,0.03)]">
          <div className="flex items-center justify-between"><h3 className="font-bold text-slate-900">Recent activity</h3><button className="text-xs font-bold text-blue-600">View all</button></div>
          <div className="mt-5 space-y-1">
            {[["Attendance submitted","Grade 8A • 12 minutes ago","bg-emerald-50 text-emerald-600"],["Invoice generated","Term 1 fee • 48 minutes ago","bg-blue-50 text-blue-600"],["Assignment published","Mathematics • 2 hours ago","bg-violet-50 text-violet-600"]].map(([title,detail,color]) =>
              <div key={title} className="flex items-center gap-3 border-b border-slate-100 py-3 last:border-0"><span className={`grid h-9 w-9 place-items-center rounded-xl ${color}`}><CheckCircle2 size={16}/></span><div><p className="text-sm font-bold text-slate-700">{title}</p><p className="mt-0.5 text-xs text-slate-400">{detail}</p></div></div>
            )}
          </div>
        </article>
        <article className="rounded-2xl border border-slate-200/70 bg-white p-6 shadow-[0_8px_30px_rgba(15,23,42,0.03)]">
          <div className="flex items-center justify-between"><h3 className="font-bold text-slate-900">Announcements</h3><button className="text-xs font-bold text-blue-600">Manage</button></div>
          <div className="mt-5 rounded-2xl bg-[linear-gradient(135deg,#edf5ff,#f7faff)] p-5">
            <div className="flex items-start justify-between"><div><p className="text-sm font-bold text-slate-900">Welcome back!</p><p className="mt-2 text-sm leading-6 text-slate-600">Classes resume on 12 January. Please review the term timetable and prepare for the opening assembly.</p></div><span className="rounded-full bg-white px-2.5 py-1 text-[10px] font-bold text-blue-600">ALL SCHOOL</span></div>
            <p className="mt-4 text-xs font-semibold text-slate-400">Published today at 8:20 AM</p>
          </div>
        </article>
      </div>
    </div>
  );
}
