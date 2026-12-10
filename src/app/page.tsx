import Link from 'next/link';
import { Building2, ShieldCheck, KeyRound, ArrowRight } from 'lucide-react';

export default function HomePage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-6 bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 text-white">
      <div className="max-w-2xl w-full text-center space-y-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm font-medium">
          <Building2 className="w-4 h-4" />
          Multi-Tenant Hotel WhatsApp Platform
        </div>
        
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">
          Hotel WhatsApp SaaS Suite
        </h1>
        <p className="text-slate-400 text-lg">
          Automated bookings, RAG FAQ answers, live food ordering, and front-desk takeover.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-6 text-left">
          <Link
            href="/login"
            className="p-6 rounded-2xl bg-slate-800/60 border border-slate-700/60 hover:border-emerald-500/50 hover:bg-slate-800 transition group"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-emerald-500/10 rounded-xl text-emerald-400">
                <KeyRound className="w-6 h-6" />
              </div>
              <ArrowRight className="w-5 h-5 text-slate-500 group-hover:text-emerald-400 group-hover:translate-x-1 transition" />
            </div>
            <h3 className="font-semibold text-lg text-white">Hotel Staff Portal</h3>
            <p className="text-sm text-slate-400 mt-1">
              Two-step SMS OTP verification for Owner, Front Desk, and Kitchen staff.
            </p>
          </Link>

          <Link
            href="/super-admin/login"
            className="p-6 rounded-2xl bg-slate-800/60 border border-slate-700/60 hover:border-indigo-500/50 hover:bg-slate-800 transition group"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-indigo-500/10 rounded-xl text-indigo-400">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <ArrowRight className="w-5 h-5 text-slate-500 group-hover:text-indigo-400 group-hover:translate-x-1 transition" />
            </div>
            <h3 className="font-semibold text-lg text-white">Super Admin Console</h3>
            <p className="text-sm text-slate-400 mt-1">
              Platform administration, TOTP 2FA enrollment, and tenant impersonation.
            </p>
          </Link>
        </div>
      </div>
    </main>
  );
}
