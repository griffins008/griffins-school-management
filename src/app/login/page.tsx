"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, BookOpen, GraduationCap, KeyRound, LockKeyhole, Mail, ShieldCheck } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    if (response.ok) router.push("/dashboard");
    else {
      const body = await response.json().catch(() => null);
      setError(body?.error || "Sign-in failed.");
      setLoading(false);
    }
  }

  return (
    <main className="grid min-h-screen bg-white lg:grid-cols-[1fr_480px]">
      <section className="hidden flex-col justify-between bg-[linear-gradient(145deg,#15386f,#1d5ed8)] p-10 text-white lg:flex">
        <Link href="/" className="flex items-center gap-3 font-bold">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-white/15"><BookOpen size={20}/></span>
          Griffins School
        </Link>
        <div>
          <div className="grid h-14 w-14 place-items-center rounded-2xl bg-white/10"><GraduationCap size={28}/></div>
          <h1 className="mt-6 max-w-md text-4xl font-bold leading-tight">Every student. Every lesson. Every milestone.</h1>
          <p className="mt-5 max-w-lg leading-7 text-blue-100">A simple, connected view of your school community.</p>
        </div>
        <p className="text-sm text-blue-200">Secure role-based workspace</p>
      </section>
      <section className="grid place-items-center px-6 py-10">
        <form onSubmit={submit} className="w-full max-w-sm">
          <Link href="/" className="mb-10 inline-flex items-center gap-2 text-sm font-bold text-slate-500"><ArrowLeft size={16}/> Back to home</Link>
          <div className="mb-6 flex items-center gap-3 font-bold lg:hidden">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-600 text-white"><BookOpen size={20}/></span>Griffins
          </div>
          <h1 className="text-3xl font-bold text-slate-950">Welcome back</h1>
          <p className="mt-2 text-sm text-slate-500">Sign in with your Griffins account.</p>
          {error && <p role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{error}</p>}
          <label className="mt-8 block text-sm font-bold text-slate-700">Email
            <div className="relative mt-2">
              <Mail className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18}/>
              <input type="email" required autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="name@example.test" className="w-full rounded-xl border border-slate-200 bg-white px-10 py-3.5 text-sm font-semibold outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"/>
            </div>
          </label>
          <label className="mt-4 block text-sm font-bold text-slate-700">Password
            <div className="relative mt-2">
              <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18}/>
              <input type="password" required autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" className="w-full rounded-xl border border-slate-200 bg-white px-10 py-3.5 text-sm font-semibold outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"/>
            </div>
          </label>
          <button disabled={loading} className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#1d5ed8] py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-100 disabled:opacity-60">
            {loading ? "Signing in…" : <><KeyRound size={17}/> Sign in to dashboard</>}
          </button>
          <p className="mt-5 flex items-center justify-center gap-2 text-xs text-slate-400"><ShieldCheck size={14}/> Secure school account access</p>
        </form>
      </section>
    </main>
  );
}
