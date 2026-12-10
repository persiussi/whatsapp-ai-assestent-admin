'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { apiClient } from '@/lib/api';
import {
  Hotel,
  Lock,
  User,
  ArrowRight,
  Loader2,
  Smartphone,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';

export default function HotelLoginPage() {
  const router = useRouter();

  // Stage 1 vs Stage 2
  const [stage, setStage] = useState<1 | 2>(1);

  // Form inputs
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');

  // Challenge data from step-1
  const [challengeId, setChallengeId] = useState<string | null>(null);
  const [maskedPhone, setMaskedPhone] = useState<string>('');
  const [countdown, setCountdown] = useState<number>(300); // 5 minutes

  // UI status
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 5-minute countdown timer for OTP
  useEffect(() => {
    if (stage !== 2 || countdown <= 0) return;
    const interval = setInterval(() => {
      setCountdown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [stage, countdown]);

  const formatCountdown = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Stage 1: Username & Password
  const handleStep1 = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await apiClient<{
        challengeId: string;
        maskedPhone: string;
        expiresInSeconds: number;
      }>('/api/v1/auth/hotel/login/step-1', {
        method: 'POST',
        body: JSON.stringify({ username, password }),
      });

      setChallengeId(res.challengeId);
      setMaskedPhone(res.maskedPhone);
      setCountdown(res.expiresInSeconds || 300);
      setStage(2);
    } catch (err: any) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  // Stage 2: OTP Verification
  const handleStep2 = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!challengeId) return;

    setLoading(true);
    setError(null);

    try {
      await apiClient('/api/v1/auth/hotel/login/step-2', {
        method: 'POST',
        body: JSON.stringify({
          challengeId,
          otp: otp.trim(),
        }),
      });

      // Successful login -> Redirect to role-aware dashboard
      router.push('/dashboard');
    } catch (err: any) {
      setError(err.message || 'OTP verification failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-slate-950 text-slate-100">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl relative">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl text-emerald-400">
            <Hotel className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold">Hotel Staff Login</h1>
            <p className="text-sm text-slate-400">
              {stage === 1 ? 'Step 1 of 2: Identity Credentials' : 'Step 2 of 2: 2FA SMS Code'}
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm">
            {error}
          </div>
        )}

        {stage === 1 ? (
          <form onSubmit={handleStep1} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Username
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-slate-800/80 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="e.g. owner_grand"
                />
                <User className="w-5 h-5 text-slate-500 absolute right-3 top-3.5" />
              </div>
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
                  className="w-full px-4 py-3 rounded-xl bg-slate-800/80 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="••••••••••••"
                />
                <Lock className="w-5 h-5 text-slate-500 absolute right-3 top-3.5" />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-4 flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 font-medium text-white shadow-lg shadow-emerald-600/30 transition disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  <span>Request SMS Verification</span>
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </form>
        ) : (
          <form onSubmit={handleStep2} className="space-y-5 animate-fadeIn">
            <div className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60 flex items-center gap-3">
              <div className="p-2 bg-emerald-500/10 rounded-xl text-emerald-400">
                <Smartphone className="w-5 h-5" />
              </div>
              <div className="text-xs">
                <p className="text-slate-300">OTP code dispatched to registered mobile:</p>
                <p className="font-mono font-bold text-white tracking-wider mt-0.5">{maskedPhone}</p>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-xs font-semibold text-emerald-400 uppercase tracking-wider">
                  6-Digit SMS Code
                </label>
                <span className={`text-xs font-mono font-semibold ${countdown < 60 ? 'text-rose-400' : 'text-slate-400'}`}>
                  Expires in {formatCountdown(countdown)}
                </span>
              </div>
              <input
                type="text"
                maxLength={6}
                required
                autoFocus
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                className="w-full py-3.5 px-4 rounded-xl bg-slate-800 border-2 border-emerald-500/60 text-center text-3xl tracking-widest text-emerald-300 font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500"
                placeholder="000000"
              />
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => {
                  setStage(1);
                  setOtp('');
                }}
                className="flex-1 py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-medium transition flex items-center justify-center gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Change Login</span>
              </button>

              <button
                type="submit"
                disabled={loading || countdown <= 0}
                className="flex-[2] py-3.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-medium shadow-lg shadow-emerald-600/30 transition flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <ShieldCheck className="w-5 h-5" />
                    <span>Verify & Enter</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
