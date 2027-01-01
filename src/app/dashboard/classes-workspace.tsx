"use client";

import { Plus, Search, X } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";

type AcademicClass = {
  id: string;
  name: string;
  gradeLevel: { name: string };
  _count: { enrollments: number };
  timetable: Array<{ classroom: { name: string } | null; subject: { name: string } }>;
};

export default function ClassesWorkspace({ canManage }: { canManage: boolean }) {
  const [classes, setClasses] = useState<AcademicClass[]>([]);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function refresh() {
    const response = await fetch("/api/classes", { cache: "no-store" });
    if (response.ok) {
      const body = await response.json();
      setClasses(body.classes);
      setError("");
    } else {
      setError("Could not load classes.");
    }
  }

  useEffect(() => { void refresh(); }, []);

  async function createClass(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/classes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.get("name"),
        gradeLevel: form.get("gradeLevel"),
      }),
    });
    setSaving(false);
    if (response.ok) {
      setOpen(false);
      await refresh();
    } else {
      const body = await response.json().catch(() => null);
      setError(body?.error || "Could not create class.");
    }
  }

  const filtered = classes.filter((item) =>
    `${item.gradeLevel.name} ${item.name}`.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="text-sm font-bold text-blue-600">Academic structure</p><h2 className="mt-1 text-3xl font-bold text-slate-950">Classes & Timetable</h2></div>
        {canManage && <button onClick={() => setOpen(true)} className="flex items-center gap-2 rounded-xl bg-[#1d5ed8] px-4 py-2.5 text-sm font-bold text-white"><Plus size={16}/> Add class</button>}
      </div>
      {error && <div role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{error}</div>}
      <div className="mt-6 rounded-2xl border border-slate-200/70 bg-white p-3"><div className="relative"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={17}/><input value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Search classes" placeholder="Search classes…" className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none"/></div></div>
      <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((item) => (
          <article key={item.id} className="rounded-2xl border border-slate-200/70 bg-white p-5">
            <p className="text-xs font-bold uppercase text-blue-600">{item.gradeLevel.name}</p>
            <h3 className="mt-2 text-xl font-bold text-slate-900">{item.name}</h3>
            <p className="mt-3 text-sm text-slate-500">{item._count.enrollments} enrolled students</p>
            <p className="mt-2 text-sm text-slate-500">{item.timetable.length} timetable entries</p>
            {item.timetable.slice(0, 3).map((entry, index) => <p key={index} className="mt-2 text-xs text-slate-500">{entry.subject.name}{entry.classroom ? ` • ${entry.classroom.name}` : ""}</p>)}
          </article>
        ))}
      </div>
      {open && <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/35 p-4"><form onSubmit={createClass} className="w-full max-w-md rounded-2xl bg-white p-6"><div className="flex items-center justify-between"><h3 className="text-xl font-bold">Add class</h3><button type="button" onClick={() => setOpen(false)} aria-label="Close"><X size={18}/></button></div><div className="mt-5 grid gap-4"><label className="text-sm font-bold">Grade level<input name="gradeLevel" required defaultValue="Grade 8" className="mt-2 w-full rounded-xl border px-3 py-2.5"/></label><label className="text-sm font-bold">Class name<input name="name" required placeholder="8A" className="mt-2 w-full rounded-xl border px-3 py-2.5"/></label></div><div className="mt-6 flex justify-end gap-3"><button type="button" onClick={() => setOpen(false)} className="rounded-xl border px-4 py-2.5">Cancel</button><button disabled={saving} className="rounded-xl bg-blue-600 px-4 py-2.5 text-white">{saving ? "Saving…" : "Add class"}</button></div></form></div>}
    </section>
  );
}
