import Link from "next/link";
import { ArrowRight, BarChart3, Bell, BookOpen, CalendarDays, ShieldCheck, Users } from "lucide-react";
import type { LucideIcon } from "lucide-react";

export default function LandingPage() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#f7f9fc]">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-8">
        <Link href="/" className="flex items-center gap-3 text-lg font-bold text-slate-900">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-[#1d5ed8] text-white shadow-lg shadow-blue-200">
            <BookOpen size={22} strokeWidth={2.4} />
          </span>
          Griffins
        </Link>
        <div className="hidden items-center gap-8 text-sm font-semibold text-slate-600 sm:flex">
          <a href="#features">Features</a>
          <a href="#roles">For every role</a>
        </div>
        <Link href="/login" className="rounded-xl bg-[#1d5ed8] px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-blue-200">
          Sign in
        </Link>
      </nav>

      <section className="mx-auto grid max-w-7xl items-center gap-12 px-6 pb-16 pt-12 lg:grid-cols-[0.92fr_1.08fr] lg:px-8 lg:pb-24 lg:pt-16">
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white px-3.5 py-2 text-xs font-bold uppercase tracking-[0.16em] text-blue-700 shadow-sm">
            <ShieldCheck size={15} /> Smart school operations
          </div>
          <h1 className="mt-7 max-w-xl text-5xl font-bold leading-[1.05] tracking-tight text-slate-950 sm:text-6xl">
            Learning runs better when everyone is <span className="text-[#1d5ed8]">connected.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">
            One calm, connected workspace for attendance, academics, fees, communication, and the people who make school work.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link href="/login" className="inline-flex items-center gap-2 rounded-xl bg-[#1d5ed8] px-6 py-3.5 text-sm font-bold text-white shadow-xl shadow-blue-200">
              Explore the platform <ArrowRight size={17} />
            </Link>
            <Link href="#features" className="rounded-xl border border-slate-200 bg-white px-6 py-3.5 text-sm font-bold text-slate-700 shadow-sm">
              View features
            </Link>
          </div>
        </div>

        <div className="relative">
          <div className="absolute -inset-10 rounded-full bg-blue-100/60 blur-3xl" />
          <div className="relative rotate-[1deg] rounded-[28px] border border-slate-200 bg-white p-3 shadow-[0_30px_80px_rgba(30,64,175,0.16)]">
            <div className="overflow-hidden rounded-[20px] border border-slate-100 bg-[#f8fafc]">
              <div className="flex h-14 items-center justify-between border-b border-slate-100 bg-white px-5">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-red-300" /><span className="h-2.5 w-2.5 rounded-full bg-amber-300" /><span className="h-2.5 w-2.5 rounded-full bg-emerald-300" />
                </div>
                <div className="flex items-center gap-3"><Bell size={16} className="text-slate-400" /><div className="h-7 w-7 rounded-full bg-blue-100" /></div>
              </div>
              <div className="grid grid-cols-[130px_1fr]">
                <aside className="border-r border-slate-100 bg-white p-3">
                  {([
                    ["Overview", BarChart3],
                    ["Students", Users],
                    ["Classes", BookOpen],
                    ["Calendar", CalendarDays],
                  ] as Array<[string, LucideIcon]>).map(([label, Icon], i) => (
                    <div key={String(label)} className={`mt-1 flex items-center gap-2 rounded-lg px-3 py-2.5 text-xs font-bold ${i === 0 ? "bg-blue-50 text-blue-700" : "text-slate-400"}`}>
                      <Icon size={14} />{String(label)}
                    </div>
                  ))}
                </aside>
                <div className="p-5">
                  <p className="text-xs font-bold text-slate-400">MONDAY, 28 DECEMBER</p>
                  <p className="mt-1 text-xl font-bold text-slate-900">Good morning, Amina</p>
                  <div className="mt-5 grid grid-cols-3 gap-3">
                    {[["1,248","Students"],["94.2%","Attendance"],["KES 1.8M","Fees due"]].map(([value,label]) =>
                      <div key={label} className="rounded-xl border border-slate-100 bg-white p-3 shadow-sm"><p className="text-lg font-bold text-slate-900">{value}</p><p className="mt-1 text-[10px] font-semibold text-slate-400">{label}</p></div>
                    )}
                  </div>
                  <div className="mt-4 grid grid-cols-[1.35fr_0.65fr] gap-3">
                    <div className="h-32 rounded-xl border border-slate-100 bg-white p-4"><p className="text-xs font-bold">Attendance overview</p><div className="mt-5 flex h-14 items-end gap-2">{[55,75,62,88,72,92,84].map((h,i)=><span key={i} className="flex-1 rounded-t bg-blue-500" style={{height:`${h}%`,opacity:.35+i*.08}} />)}</div></div>
                    <div className="h-32 rounded-xl bg-[#172a52] p-4 text-white"><p className="text-xs text-blue-200">Next event</p><p className="mt-5 text-sm font-bold">Parent meeting</p><p className="mt-2 text-[10px] text-blue-200">14 January • 9:00</p></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="border-y border-slate-200 bg-white py-10">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-6 md:grid-cols-4 lg:px-8">
          {[["1,248","Active students"],["86","Teaching staff"],["94.2%","Average attendance"],["24","Active classes"]].map(([value,label]) =>
            <div key={label}><p className="text-3xl font-bold text-slate-900">{value}</p><p className="mt-1 text-sm font-semibold text-slate-500">{label}</p></div>
          )}
        </div>
      </section>
    </main>
  );
}
