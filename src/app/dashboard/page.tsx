'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiClient } from '@/lib/api';
import { UserSession } from '@/types/auth';
import {
  AlertTriangle,
  LogOut,
  Building,
  KeyRound,
  TrendingUp,
  Users,
  MessageSquare,
  CalendarCheck,
  FileCheck2,
  UtensilsCrossed,
  Clock,
  ShieldAlert,
  Loader2,
  CheckCircle2,
} from 'lucide-react';

export default function DashboardPage() {
  const router = useRouter();
  const [session, setSession] = useState<UserSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<string>('');

  useEffect(() => {
    async function loadSession() {
      try {
        const data = await apiClient<UserSession>('/api/v1/auth/hotel/me');
        setSession(data);

        // Default tab based on role
        if (data.role === 'KITCHEN') {
          setActiveTab('orders');
        } else if (data.role === 'FRONT_DESK') {
          setActiveTab('inbox');
        } else {
          setActiveTab('settings');
        }
      } catch (err: any) {
        router.push('/login');
      } finally {
        setLoading(false);
      }
    }

    loadSession();
  }, [router]);

  const handleLogout = async () => {
    try {
      await apiClient('/api/v1/auth/hotel/logout', { method: 'POST' });
    } catch {
      // Ignore error during logout
    } finally {
      if (session?.type === 'IMPERSONATION') {
        router.push('/super-admin');
      } else {
        router.push('/login');
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-500">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
      </div>
    );
  }

  if (!session) return null;

  const role = session.role || 'OWNER';
  const isImpersonating = session.type === 'IMPERSONATION';

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* 1. Persistent Impersonation Banner */}
      {isImpersonating && (
        <div className="bg-amber-500/20 border-b border-amber-500/40 text-amber-200 px-4 py-2.5 flex items-center justify-between text-sm animate-pulse">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-amber-400" />
            <span>
              <strong>Active Impersonation Session:</strong> Viewing Hotel{' '}
              <span className="font-mono underline font-semibold">{session.hotelId}</span> as Platform Super Admin.
            </span>
          </div>
          <button
            onClick={handleLogout}
            className="px-3 py-1 rounded-lg bg-amber-500 text-slate-950 text-xs font-bold hover:bg-amber-400 transition"
          >
            Exit Impersonation
          </button>
        </div>
      )}

      {/* 2. Top Header Navigation */}
      <header className="border-b border-slate-800 bg-slate-900/60 backdrop-blur-md px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400">
            <Building className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold flex items-center gap-2">
              Hotel WhatsApp Portal
              <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-slate-800 border border-slate-700 text-slate-300">
                {role}
              </span>
            </h1>
            <p className="text-xs text-slate-500 font-mono">Hotel ID: {session.hotelId}</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right hidden sm:block">
            <p className="text-xs font-medium text-slate-300">{session.userId}</p>
            <p className="text-[11px] text-slate-500 uppercase tracking-wider">{session.type}</p>
          </div>
          <button
            onClick={handleLogout}
            className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition"
            title="Log Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* 3. Main Dashboard Layout */}
      <div className="flex-1 flex flex-col md:flex-row">
        {/* Role-Specific Sidebar */}
        <aside className="w-full md:w-64 border-r border-slate-800 bg-slate-900/30 p-4 space-y-2">
          {/* OWNER Navigation: Settings, Keys, ROI, Staff */}
          {role === 'OWNER' && (
            <>
              <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider px-3 mb-2">
                Owner Controls
              </div>
              <button
                onClick={() => setActiveTab('settings')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                  activeTab === 'settings'
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                    : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'
                }`}
              >
                <KeyRound className="w-4 h-4" />
                <span>Hotel Settings & Keys</span>
              </button>

              <button
                onClick={() => setActiveTab('staff')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                  activeTab === 'staff'
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                    : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'
                }`}
              >
                <Users className="w-4 h-4" />
                <span>Staff Management</span>
              </button>

              <button
                onClick={() => setActiveTab('roi')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                  activeTab === 'roi'
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                    : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'
                }`}
              >
                <TrendingUp className="w-4 h-4" />
                <span>ROI & Direct Analytics</span>
              </button>
            </>
          )}

          {/* FRONT_DESK Navigation: Inbox, Bookings, KYC */}
          {(role === 'OWNER' || role === 'FRONT_DESK') && (
            <>
              <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider px-3 mt-4 mb-2">
                Front Desk Operations
              </div>
              <button
                onClick={() => setActiveTab('inbox')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                  activeTab === 'inbox'
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                    : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'
                }`}
              >
                <MessageSquare className="w-4 h-4" />
                <span>Live WhatsApp Inbox</span>
              </button>

              <button
                onClick={() => setActiveTab('bookings')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                  activeTab === 'bookings'
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                    : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'
                }`}
              >
                <CalendarCheck className="w-4 h-4" />
                <span>Bookings Calendar</span>
              </button>

              <button
                onClick={() => setActiveTab('kyc')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                  activeTab === 'kyc'
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                    : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'
                }`}
              >
                <FileCheck2 className="w-4 h-4" />
                <span>Guest KYC & OCR</span>
              </button>
            </>
          )}

          {/* KITCHEN Navigation: Live Order Board only */}
          {(role === 'OWNER' || role === 'KITCHEN') && (
            <>
              <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider px-3 mt-4 mb-2">
                Kitchen Management
              </div>
              <button
                onClick={() => setActiveTab('orders')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                  activeTab === 'orders'
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                    : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'
                }`}
              >
                <UtensilsCrossed className="w-4 h-4" />
                <span>Live KDS Order Board</span>
              </button>
            </>
          )}
        </aside>

        {/* Dynamic Main Workspace Content */}
        <main className="flex-1 p-6 md:p-8 bg-slate-900/10 overflow-y-auto">
          {activeTab === 'orders' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold">Kitchen Display System (KDS)</h2>
                  <p className="text-xs text-slate-400">Incoming room-service & dining WhatsApp orders</p>
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  Live Dispatch Active
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <span className="font-bold text-emerald-400">Room 302</span>
                    <span className="text-xs text-slate-500 flex items-center gap-1 font-mono">
                      <Clock className="w-3.5 h-3.5" /> 4 min ago
                    </span>
                  </div>
                  <ul className="text-sm space-y-2 text-slate-300">
                    <li className="flex justify-between">
                      <span>2x Club Sandwiches</span>
                      <span className="font-mono text-slate-400">₹600</span>
                    </li>
                    <li className="flex justify-between">
                      <span>1x Fresh Lime Soda</span>
                      <span className="font-mono text-slate-400">₹120</span>
                    </li>
                  </ul>
                  <button className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition">
                    Mark as Prepared
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'inbox' && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold">Live WhatsApp Guest Inbox</h2>
              <div className="p-8 rounded-2xl bg-slate-900 border border-slate-800 text-center text-slate-500">
                Connected to WhatsApp Business API via Webhook. Incoming guest conversations will appear here.
              </div>
            </div>
          )}

          {activeTab === 'bookings' && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold">Direct WhatsApp Bookings</h2>
              <div className="p-8 rounded-2xl bg-slate-900 border border-slate-800 text-center text-slate-500">
                Calendar and reservation bookings collected through WhatsApp automated bot flow.
              </div>
            </div>
          )}

          {activeTab === 'kyc' && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold">Guest KYC Document Approvals</h2>
              <div className="p-8 rounded-2xl bg-slate-900 border border-slate-800 text-center text-slate-500">
                Passports and Aadhaar cards captured via WhatsApp camera flow awaiting front desk approval.
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="space-y-6 max-w-3xl">
              <div>
                <h2 className="text-xl font-bold">Hotel Configuration & BYOK Credentials</h2>
                <p className="text-xs text-slate-400">Encrypted via AES-256-GCM before database write</p>
              </div>

              <div className="space-y-4">
                <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
                  <h3 className="font-semibold text-sm text-emerald-400">WhatsApp Business Cloud API (WABA)</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div>
                      <span className="text-slate-500 block mb-1">Phone Number ID</span>
                      <input
                        type="text"
                        disabled
                        value="1087263541829"
                        className="w-full p-2.5 bg-slate-800 border border-slate-700 rounded-lg text-slate-300 font-mono"
                      />
                    </div>
                    <div>
                      <span className="text-slate-500 block mb-1">WABA Account ID</span>
                      <input
                        type="text"
                        disabled
                        value="2938471029384"
                        className="w-full p-2.5 bg-slate-800 border border-slate-700 rounded-lg text-slate-300 font-mono"
                      />
                    </div>
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
                  <h3 className="font-semibold text-sm text-emerald-400">Payment Gateway (BYOPG)</h3>
                  <p className="text-xs text-slate-400">Direct guest settlement through Razorpay or Stripe.</p>
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    <span>Keys encrypted with AES-256-GCM master hardware vault.</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'staff' && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold">Hotel Sub-Role Staff Management</h2>
              <div className="p-8 rounded-2xl bg-slate-900 border border-slate-800 text-center text-slate-500">
                Create and manage FRONT_DESK and KITCHEN role logins with SMS 2FA.
              </div>
            </div>
          )}

          {activeTab === 'roi' && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold">Commission Saved & Direct Booking ROI</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800">
                  <span className="text-xs text-slate-400 uppercase font-semibold">OTA Commission Saved</span>
                  <p className="text-2xl font-bold text-emerald-400 mt-1">₹48,250</p>
                </div>
                <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800">
                  <span className="text-xs text-slate-400 uppercase font-semibold">Direct Bookings</span>
                  <p className="text-2xl font-bold text-white mt-1">34</p>
                </div>
                <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800">
                  <span className="text-xs text-slate-400 uppercase font-semibold">F&B Room Orders</span>
                  <p className="text-2xl font-bold text-indigo-400 mt-1">87</p>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
