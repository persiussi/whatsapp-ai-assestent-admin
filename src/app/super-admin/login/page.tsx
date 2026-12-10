'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiClient } from '@/lib/api';
import { Shield, Key, Lock, ArrowRight, Loader2, CheckCircle2 } from 'lucide-react';

export default function SuperAdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('admin@platform.local');
  const [password, setPassword] = useState('ChangeMe@12345');
  const [totpCode, setTotpCode] = useState('');
  const [requiresTotp, setRequiresTotp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Enrollment modal state
  const [enrollmentModal, setEnrollmentModal] = useState<{
    qrDataUrl: string;
    manualKey: string;
  } | null>(null);
  const [confirmCode, setConfirmCode] = useState('');
  const [confirmLoading, setConfirmLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await apiClient<{
        authenticated?: boolean;
        requiresTotpEnrollment?: boolean;
        requiresTotp?: boolean;
        qrDataUrl?: string;
        manualKey?: string;
      }>('/api/v1/auth/super-admin/login', {
        method: 'POST',
        body: JSON.stringify({
          email,
          password,
          totpCode: totpCode.trim() || undefined,
        }),
      });

      if (res.requiresTotpEnrollment && res.qrDataUrl && res.manualKey) {
        setEnrollmentModal({
          qrDataUrl: res.qrDataUrl,
          manualKey: res.manualKey,
        });
        return;
      }

      if (res.authenticated) {
        router.push('/super-admin');
      }
    } catch (err: any) {
      if (err.data?.requiresTotp) {
        setRequiresTotp(true);
        setError('Please enter your 6-digit Authenticator code.');
      } else {
        setError(err.message || 'Login failed');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmTotp = async (e: React.FormEvent) => {
    e.preventDefault();
    setConfirmLoading(true);
    setError(null);

    try {
      await apiClient('/api/v1/auth/super-admin/enroll-totp/confirm', {
        method: 'POST',
        body: JSON.stringify({
          email,
          totpCode: confirmCode.trim(),
        }),
      });

      setEnrollmentModal(null);
      setRequiresTotp(true);
      setTotpCode(confirmCode.trim());
      setError(null);
      alert('2FA successfully configured! You can now log in.');
    } catch (err: any) {
      setError(err.message || 'Invalid code');
    } finally {
      setConfirmLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-slate-950 text-slate-100">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl relative">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 bg-indigo-500/10 border border-indigo-500/20 rounded-2xl text-indigo-400">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold">Super Admin</h1>
            <p className="text-sm text-slate-400">Platform Management Console</p>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-slate-800/80 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="admin@platform.local"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Password
            </label>
            <div className="relative">
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-800/80 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="••••••••••••"
              />
              <Lock className="w-5 h-5 text-slate-500 absolute right-3 top-3.5" />
            </div>
          </div>

          {requiresTotp && (
            <div className="pt-2 animate-fadeIn">
              <label className="block text-xs font-semibold text-indigo-400 uppercase tracking-wider mb-2">
                6-Digit Authenticator Code (TOTP)
              </label>
              <div className="relative">
                <input
                  type="text"
                  maxLength={6}
                  required
                  value={totpCode}
                  onChange={(e) => setTotpCode(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-slate-800 border-2 border-indigo-500/60 text-center text-2xl tracking-widest text-indigo-200 font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="123456"
                />
                <Key className="w-5 h-5 text-indigo-400 absolute right-3 top-4" />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-4 flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 font-medium text-white shadow-lg shadow-indigo-600/30 transition disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                <span>Sign In</span>
                <ArrowRight className="w-5 h-5" />
              </>
            )}
          </button>
        </form>

        {/* TOTP Enrollment Modal */}
        {enrollmentModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-sm w-full space-y-4 text-center">
              <div className="inline-flex p-3 bg-indigo-500/10 rounded-2xl text-indigo-400">
                <Shield className="w-8 h-8" />
              </div>
              <h2 className="text-xl font-bold">Enroll 2FA Authenticator</h2>
              <p className="text-xs text-slate-400">
                Scan this QR code with Google Authenticator, 1Password, or Authy.
              </p>

              <div className="p-3 bg-white rounded-2xl inline-block shadow-inner">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={enrollmentModal.qrDataUrl}
                  alt="TOTP QR Code"
                  className="w-48 h-48 mx-auto"
                />
              </div>

              <div className="bg-slate-800 p-2.5 rounded-xl text-xs font-mono text-slate-300 break-all select-all">
                Manual Key: <span className="text-indigo-400 font-bold">{enrollmentModal.manualKey}</span>
              </div>

              <form onSubmit={handleConfirmTotp} className="space-y-3">
                <input
                  type="text"
                  maxLength={6}
                  required
                  placeholder="Enter 6-digit code"
                  value={confirmCode}
                  onChange={(e) => setConfirmCode(e.target.value)}
                  className="w-full text-center py-2.5 px-3 rounded-xl bg-slate-800 border border-slate-700 text-lg tracking-widest font-mono text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />

                <button
                  type="submit"
                  disabled={confirmLoading}
                  className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium flex items-center justify-center gap-2 transition"
                >
                  {confirmLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Confirm & Activate 2FA</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
