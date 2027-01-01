import { requireSession } from "@/lib/auth";
import { Plus, Search } from "lucide-react";
import StudentsWorkspace from "../students-workspace";
import StaffWorkspace from "../staff-workspace";
import ClassesWorkspace from "../classes-workspace";

const titles: Record<string, string> = {
  students: "Students", staff: "Staff", classes: "Classes & Timetable", attendance: "Attendance",
  grades: "Grades & Report Cards", fees: "Fee Management", assignments: "Assignments",
  announcements: "Announcements", communication: "Parent Communication", settings: "Settings",
};

export default async function SectionPage({ params }: { params: Promise<{ section: string }> }) {
  const session = await requireSession();
  const { section } = await params;
  const deniedSections: Record<string, string[]> = {
    staff: ["STUDENT"],
    fees: ["STUDENT"],
  };
  if (deniedSections[section]?.includes(session.role)) {
    return <InfoGrid title="Access denied" items={[["Restricted area","Your role does not have access to this section."]]} />;
  }
  const title = titles[section] || "Workspace";

  if (section === "students") return <StudentsWorkspace canManage={session.role === "ADMIN"} />;
  if (section === "staff") return <StaffWorkspace canManage={session.role === "ADMIN"} />;
  if (section === "classes") return <ClassesWorkspace canManage={session.role === "ADMIN"} />;
  if (section === "attendance") return <TablePage title={title} headers={["Student","Mon","Tue","Wed","Thu","Fri"]} rows={[["Demo Student A","P","P","P","P","P"],["Demo Student B","P","P","A","P","P"]]} />;
  if (section === "grades") return <TablePage title={title} headers={["Assessment","Subject","Score","Max","Grade"]} rows={[["Algebra Quiz","Mathematics","92","100","A"],["Atomic Structure","Science","88","100","A-"]]} />;
  if (section === "fees") return <TablePage title={title} headers={["Student","Invoice","Amount","Due","Status"]} rows={[["Demo Student A","Term 1 Tuition","KES 45,000","31 Jan 2027","Issued"],["Demo Student B","Term 1 Tuition","KES 45,000","31 Jan 2027","Paid"]]} />;
  if (section === "assignments") return <InfoGrid title={title} items={[["Linear equations practice","Mathematics • Due 5 Jan"],["Lab report: states of matter","Science • Due 8 Jan"],["Short story analysis","English • Due 10 Jan"]]} />;
  if (section === "announcements") return <InfoGrid title={title} items={[["Welcome back!","All school • Published today"],["Parent-teacher meeting","Parents • 14 January"],["Inter-house sports day","Students • 20 January"]]} />;
  if (section === "communication") return <InfoGrid title={title} items={[["Demo Parent","Fee reminder • Replied 2h ago"],["Demo Staff","New enrollment document • 1d ago"]]} />;
  return <InfoGrid title={title} items={[["Profile","School and account preferences"],["Notifications","Email and in-app alerts"],["Security","Role and session controls"]]} />;
}

function TablePage({ title, headers, rows }: { title: string; headers: string[]; rows: string[][] }) {
  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="text-sm font-bold text-blue-600">School workspace</p><h2 className="mt-1 text-3xl font-bold text-slate-950">{title}</h2></div>
        <button className="flex items-center gap-2 rounded-xl bg-[#1d5ed8] px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-blue-100"><Plus size={16}/> Add new</button>
      </div>
      <div className="mt-6 flex items-center gap-3 rounded-2xl border border-slate-200/70 bg-white p-3 shadow-[0_8px_30px_rgba(15,23,42,0.03)]">
        <div className="relative flex-1"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={17}/><input aria-label={`Search ${title}`} placeholder={`Search ${title.toLowerCase()}…`} className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-50"/></div>
        <button className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-600">Filter</button>
      </div>
      <div className="mt-4 overflow-x-auto rounded-2xl border border-slate-200/70 bg-white shadow-[0_8px_30px_rgba(15,23,42,0.03)]">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-100 bg-slate-50/70 text-xs uppercase tracking-wide text-slate-400"><tr>{headers.map((h) => <th key={h} className="px-5 py-4 font-bold">{h}</th>)}</tr></thead>
          <tbody>{rows.map((row, i) => <tr key={i} className="border-b border-slate-100 last:border-0 hover:bg-blue-50/30">{row.map((cell, j) => <td key={j} className="px-5 py-4 text-slate-600">{j === 0 ? <div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-full bg-blue-100 text-xs font-bold text-blue-700">{cell.split(" ").map((v)=>v[0]).join("").slice(0,2)}</span><span className="font-bold text-slate-800">{cell}</span></div> : cell}</td>)}</tr>)}</tbody>
        </table>
      </div>
    </section>
  );
}

function InfoGrid({ title, items }: { title: string; items: string[][] }) {
  return (
    <section>
      <div><p className="text-sm font-bold text-blue-600">School workspace</p><h2 className="mt-1 text-3xl font-bold text-slate-950">{title}</h2></div>
      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {items.map(([name, detail], i) =>
          <article key={name} className="group rounded-2xl border border-slate-200/70 bg-white p-5 shadow-[0_8px_30px_rgba(15,23,42,0.03)] transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-lg">
            <div className="flex items-start justify-between">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-blue-50 text-sm font-bold text-blue-700">{String(i + 1).padStart(2,"0")}</div>
              <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-600">ACTIVE</span>
            </div>
            <p className="mt-5 font-bold text-slate-900">{name}</p><p className="mt-2 text-sm leading-6 text-slate-500">{detail}</p>
            <button className="mt-4 text-xs font-bold text-blue-600 opacity-70 group-hover:opacity-100">Open details →</button>
          </article>
        )}
      </div>
    </section>
  );
}
