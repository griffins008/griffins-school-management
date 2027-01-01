"use client";

import { Plus, Search, Trash2, X } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";

type Staff = {
  id: string;
  employeeNo: string;
  firstName: string;
  lastName: string;
  department: string | null;
  position: string | null;
};

export default function StaffWorkspace({ canManage }: { canManage: boolean }) {
  const [staff, setStaff] = useState<Staff[]>([]);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function refresh() {
    const response = await fetch("/api/staff", { cache: "no-store" });
    if (response.ok) {
      const body = await response.json();
      setStaff(body.staff);
      setError("");
    } else {
      setError("Could not load staff records.");
    }
  }

  useEffect(() => { void refresh(); }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/staff", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        employeeNo: form.get("employeeNo"),
        firstName: form.get("firstName"),
        lastName: form.get("lastName"),
        department: form.get("department"),
        position: form.get("position"),
      }),
    });
    setSaving(false);
    if (response.ok) {
      setOpen(false);
      await refresh();
    } else {
      const body = await response.json().catch(() => null);
      setError(body?.error || "Could not add staff member.");
    }
  }

  async function removeStaff(id: string) {
    if (!window.confirm("Delete this staff record?")) return;
    const response = await fetch(`/api/staff/${id}`, { method: "DELETE" });
    if (response.ok) await refresh();
    else setError("Could not delete the staff member.");
  }

  const filtered = staff.filter((member) =>
    `${member.firstName} ${member.lastName} ${member.employeeNo} ${member.department || ""} ${member.position || ""}`
      .toLowerCase()
      .includes(query.toLowerCase())
  );

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="text-sm font-bold text-blue-600">People records</p><h2 className="mt-1 text-3xl font-bold text-slate-950">Staff</h2></div>
        {canManage && <button onClick={() => setOpen(true)} className="flex items-center gap-2 rounded-xl bg-[#1d5ed8] px-4 py-2.5 text-sm font-bold text-white"><Plus size={16}/> Add staff</button>}
      </div>
      {error && <div role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{error}</div>}
      <div className="mt-6 rounded-2xl border border-slate-200/70 bg-white p-3"><div className="relative"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={17}/><input value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Search staff" placeholder="Search staff…" className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none"/></div></div>
      <div className="mt-4 overflow-x-auto rounded-2xl border border-slate-200/70 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-slate-50/70 text-xs uppercase text-slate-400"><tr><th className="px-5 py-4">Staff</th><th className="px-5 py-4">Employee</th><th className="px-5 py-4">Department</th><th className="px-5 py-4">Position</th><th /></tr></thead>
          <tbody>{filtered.map((member) => <tr key={member.id} className="border-b last:border-0"><td className="px-5 py-4 font-bold text-slate-800">{member.firstName} {member.lastName}</td><td className="px-5 py-4 text-slate-600">{member.employeeNo}</td><td className="px-5 py-4 text-slate-600">{member.department || "—"}</td><td className="px-5 py-4 text-slate-600">{member.position || "—"}</td><td className="px-5 py-4 text-right">{canManage && <button onClick={() => void removeStaff(member.id)} aria-label={`Delete ${member.firstName}`} className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600"><Trash2 size={15}/></button>}</td></tr>)}</tbody>
        </table>
      </div>
      {open && <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/35 p-4"><form onSubmit={submit} className="w-full max-w-md rounded-2xl bg-white p-6"><div className="flex items-center justify-between"><h3 className="text-xl font-bold">Add staff</h3><button type="button" onClick={() => setOpen(false)} aria-label="Close"><X size={18}/></button></div><div className="mt-5 grid gap-4 sm:grid-cols-2"><label className="text-sm font-bold">First name<input name="firstName" required className="mt-2 w-full rounded-xl border px-3 py-2.5"/></label><label className="text-sm font-bold">Last name<input name="lastName" required className="mt-2 w-full rounded-xl border px-3 py-2.5"/></label><label className="text-sm font-bold">Employee number<input name="employeeNo" required className="mt-2 w-full rounded-xl border px-3 py-2.5"/></label><label className="text-sm font-bold">Department<input name="department" className="mt-2 w-full rounded-xl border px-3 py-2.5"/></label><label className="text-sm font-bold sm:col-span-2">Position<input name="position" className="mt-2 w-full rounded-xl border px-3 py-2.5"/></label></div><div className="mt-6 flex justify-end gap-3"><button type="button" onClick={() => setOpen(false)} className="rounded-xl border px-4 py-2.5">Cancel</button><button disabled={saving} className="rounded-xl bg-blue-600 px-4 py-2.5 text-white">{saving ? "Saving…" : "Add staff"}</button></div></form></div>}
    </section>
  );
}
