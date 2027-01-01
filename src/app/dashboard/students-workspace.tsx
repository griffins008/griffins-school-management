"use client";

import { Plus, Search, Trash2, X } from "lucide-react";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { STUDENT_PAGE_SIZE } from "@/lib/student-pagination";

type Student = {
  id: string;
  admissionNo: string;
  firstName: string;
  lastName: string;
  className: string;
  status: "ACTIVE" | "INACTIVE";
  attendance: string;
};

export default function StudentsWorkspace({ canManage }: { canManage: boolean }) {
  const [students, setStudents] = useState<Student[]>([]);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const refresh = useCallback(async (targetPage: number, searchTerm: string, signal?: AbortSignal) => {
    const params = new URLSearchParams({
      page: String(targetPage),
      pageSize: String(STUDENT_PAGE_SIZE),
    });
    if (searchTerm.trim()) params.set("q", searchTerm.trim());

    setLoading(true);
    try {
      const response = await fetch(`/api/students?${params}`, { cache: "no-store", signal });
      const body = await response.json().catch(() => null);
      if (!response.ok) {
        setError(body?.error || "Could not load student records.");
        return;
      }
      setStudents(body.students);
      setPage(body.page);
      setTotal(body.total);
      setTotalPages(body.totalPages);
      setError("");
    } catch (loadError) {
      if (!(loadError instanceof DOMException && loadError.name === "AbortError")) {
        setError("Could not load student records.");
      }
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => void refresh(page, query, controller.signal), query ? 250 : 0);
    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [page, query, refresh]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/students", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: form.get("firstName"),
          lastName: form.get("lastName"),
          admissionNo: form.get("admissionNo"),
          dateOfBirth: form.get("dateOfBirth"),
          className: form.get("className"),
          academicYear: form.get("academicYear"),
        }),
      });
      if (response.ok) {
        setOpen(false);
        setPage(1);
        await refresh(1, query);
      } else {
        const body = await response.json().catch(() => null);
        setError(body?.error || "Could not add the student.");
      }
    } catch {
      setError("Could not add the student.");
    } finally {
      setSaving(false);
    }
  }

  async function removeStudent(id: string) {
    if (!window.confirm("Delete this student record?")) return;
    const response = await fetch(`/api/students/${id}`, { method: "DELETE" });
    if (response.ok) await refresh(page, query);
    else setError("Could not delete the student.");
  }

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="text-sm font-bold text-blue-600">Student records</p><h2 className="mt-1 text-3xl font-bold text-slate-950">Students</h2></div>
        {canManage && <button onClick={() => setOpen(true)} className="flex items-center gap-2 rounded-xl bg-[#1d5ed8] px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-blue-100"><Plus size={16}/> Add student</button>}
      </div>
      {error && <div role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{error}</div>}
      <div className="mt-6 rounded-2xl border border-slate-200/70 bg-white p-3 shadow-[0_8px_30px_rgba(15,23,42,0.03)]">
        <div className="relative"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={17}/><input value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} aria-label="Search students" placeholder="Search by name, admission number, or class…" className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-50"/></div>
      </div>
      <div className="mt-4 overflow-x-auto rounded-2xl border border-slate-200/70 bg-white shadow-[0_8px_30px_rgba(15,23,42,0.03)]">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-100 bg-slate-50/70 text-xs uppercase tracking-wide text-slate-400"><tr><th className="px-5 py-4">Student</th><th className="px-5 py-4">Admission</th><th className="px-5 py-4">Class</th><th className="px-5 py-4">Status</th><th className="px-5 py-4">Attendance</th><th className="px-5 py-4"/></tr></thead>
          <tbody>{students.map((student) => (
            <tr key={student.id} className="border-b border-slate-100 last:border-0 hover:bg-blue-50/30">
              <td className="px-5 py-4"><div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-full bg-blue-100 text-xs font-bold text-blue-700">{student.firstName[0]}{student.lastName[0]}</span><span className="font-bold text-slate-800">{student.firstName} {student.lastName}</span></div></td>
              <td className="px-5 py-4 text-slate-600">{student.admissionNo}</td><td className="px-5 py-4 text-slate-600">{student.className}</td>
              <td className="px-5 py-4"><span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-600">{student.status}</span></td><td className="px-5 py-4 text-slate-600">{student.attendance}</td>
              <td className="px-5 py-4 text-right">{canManage && <button onClick={() => void removeStudent(student.id)} className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600" aria-label={`Delete ${student.firstName}`}><Trash2 size={15}/></button>}</td>
            </tr>
          ))}
            {!students.length && <tr><td colSpan={6} className="px-5 py-8 text-center text-sm text-slate-500">{loading ? "Loading students…" : "No students found."}</td></tr>}
          </tbody>
        </table>
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-slate-500">
        <p>Showing {total ? (page - 1) * STUDENT_PAGE_SIZE + 1 : 0}–{Math.min(page * STUDENT_PAGE_SIZE, total)} of {total} students</p>
        <div className="flex gap-2">
          <button type="button" disabled={page <= 1 || loading} onClick={() => setPage((current) => current - 1)} className="rounded-lg border border-slate-200 px-3 py-2 font-semibold disabled:cursor-not-allowed disabled:opacity-50">Previous</button>
          <button type="button" disabled={page >= totalPages || loading} onClick={() => setPage((current) => current + 1)} className="rounded-lg border border-slate-200 px-3 py-2 font-semibold disabled:cursor-not-allowed disabled:opacity-50">Next</button>
        </div>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/35 p-4 backdrop-blur-sm">
          <form onSubmit={submit} className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between"><div><p className="text-xs font-bold uppercase tracking-wide text-blue-600">New record</p><h3 className="mt-1 text-xl font-bold text-slate-900">Add student</h3></div><button type="button" onClick={() => setOpen(false)} className="grid h-9 w-9 place-items-center rounded-lg text-slate-400 hover:bg-slate-100"><X size={18}/></button></div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="text-sm font-bold text-slate-700">First name<input name="firstName" required className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2.5 font-normal outline-none focus:border-blue-400"/></label>
              <label className="text-sm font-bold text-slate-700">Last name<input name="lastName" required className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2.5 font-normal outline-none focus:border-blue-400"/></label>
              <label className="text-sm font-bold text-slate-700">Admission number<input name="admissionNo" required placeholder="ADM-2027-024" className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2.5 font-normal outline-none focus:border-blue-400"/></label>
              <label className="text-sm font-bold text-slate-700">Date of birth<input name="dateOfBirth" type="date" required max={new Date().toISOString().slice(0, 10)} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2.5 font-normal outline-none focus:border-blue-400"/></label>
              <label className="text-sm font-bold text-slate-700">Class<input name="className" required placeholder="Grade 8A" pattern="Grade [0-9]+[A-Za-z]" title="Use a grade and class letter, for example Grade 8A" className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2.5 font-normal outline-none focus:border-blue-400"/></label>
              <label className="text-sm font-bold text-slate-700">Academic year<input name="academicYear" required inputMode="numeric" pattern="[0-9]{4}" placeholder="2027" title="Enter a four-digit year" className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2.5 font-normal outline-none focus:border-blue-400"/></label>
            </div>
            <div className="mt-6 flex justify-end gap-3"><button type="button" onClick={() => setOpen(false)} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-600">Cancel</button><button disabled={saving} className="rounded-xl bg-[#1d5ed8] px-4 py-2.5 text-sm font-bold text-white disabled:opacity-60">{saving ? "Saving…" : "Add student"}</button></div>
          </form>
        </div>
      )}
    </section>
  );
}
