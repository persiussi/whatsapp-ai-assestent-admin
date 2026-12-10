'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiClient } from '@/lib/api';
import { HotelTenant } from '@/types/auth';
import {
  Building2,
  Plus,
  Eye,
  LogOut,
  Loader2,
  CheckCircle,
  XCircle,
  ExternalLink,
  Mail,
} from 'lucide-react';

interface ContactInquiry {
  id: string;
  project_type: string;
  full_name: string;
  work_email: string;
  company: string | null;
  project_scope: string;
  email_sent: boolean;
  status: 'NEW' | 'CONTACTED' | 'ARCHIVED';
  created_at: string;
}

export default function SuperAdminDashboardPage() {
  const router = useRouter();
  const [hotels, setHotels] = useState<HotelTenant[]>([]);
  const [inquiries, setInquiries] = useState<ContactInquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // New Hotel Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: '',
    slug: '',
    pmsType: 'INTERNAL',
    ownerUsername: '',
    ownerPassword: '',
    ownerPhoneNumber: '',
  });

  const fetchHotels = async () => {
    try {
      setLoading(true);
      const [hotelsRes, inquiriesRes] = await Promise.all([
        apiClient<{ hotels: HotelTenant[] }>('/api/v1/auth/super-admin/hotels'),
        apiClient<{ inquiries: ContactInquiry[] }>('/api/v1/auth/super-admin/inquiries'),
      ]);
      setHotels(hotelsRes.hotels);
      setInquiries(inquiriesRes.inquiries);
    } catch (err: any) {
      if (err.statusCode === 401 || err.statusCode === 403) {
        router.push('/super-admin/login');
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHotels();
  }, []);

  const handleImpersonate = async (hotelId: string) => {
    try {
      await apiClient(`/api/v1/auth/super-admin/impersonate/${hotelId}`, {
        method: 'POST',
      });
      // Redirect straight into the tenant dashboard with impersonation active
      router.push('/dashboard');
    } catch (err: any) {
      alert(`Impersonation failed: ${err.message}`);
    }
  };

  const handleCreateHotel = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await apiClient('/api/v1/auth/super-admin/hotels', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      setModalOpen(false);
      setForm({
        name: '',
        slug: '',
        pmsType: 'INTERNAL',
        ownerUsername: '',
        ownerPassword: '',
        ownerPhoneNumber: '',
      });
      fetchHotels();
    } catch (err: any) {
      alert(`Error creating hotel: ${err.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 sm:p-10">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-indigo-500/10 border border-indigo-500/20 rounded-2xl text-indigo-400">
              <Building2 className="w-7 h-7" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Platform Super Admin</h1>
              <p className="text-sm text-slate-400">Multi-tenant Hotel Directory & Audited Impersonation</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium shadow-lg shadow-indigo-600/30 transition"
            >
              <Plus className="w-5 h-5" />
              <span>Create Hotel</span>
            </button>
            <button
              onClick={async () => {
                await apiClient('/api/v1/auth/hotel/logout', { method: 'POST' });
                router.push('/super-admin/login');
              }}
              className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition"
              title="Logout"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>

        {error && (
          <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm">
            {error}
          </div>
        )}

        {/* Hotels Table */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl">
          <div className="p-6 border-b border-slate-800 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Active Tenants ({hotels.length})</h2>
          </div>

          {loading ? (
            <div className="p-12 flex justify-center text-slate-500">
              <Loader2 className="w-8 h-8 animate-spin" />
            </div>
          ) : hotels.length === 0 ? (
            <div className="p-12 text-center text-slate-500">
              No hotels configured yet. Click "Create Hotel" to provision your first tenant.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-800/50 text-slate-400 uppercase text-xs font-semibold">
                  <tr>
                    <th className="py-4 px-6">Hotel Name</th>
                    <th className="py-4 px-6">Slug</th>
                    <th className="py-4 px-6">PMS Type</th>
                    <th className="py-4 px-6">Status</th>
                    <th className="py-4 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {hotels.map((h) => (
                    <tr key={h.id} className="hover:bg-slate-800/30 transition">
                      <td className="py-4 px-6 font-medium text-white">{h.name}</td>
                      <td className="py-4 px-6 font-mono text-slate-400">{h.slug}</td>
                      <td className="py-4 px-6">
                        <span className="px-2.5 py-1 rounded-md bg-slate-800 border border-slate-700 text-xs font-semibold">
                          {h.pms_type}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        {h.is_active ? (
                          <span className="inline-flex items-center gap-1.5 text-emerald-400 text-xs font-medium">
                            <CheckCircle className="w-4 h-4" /> Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-rose-400 text-xs font-medium">
                            <XCircle className="w-4 h-4" /> Inactive
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-6 text-right">
                        <button
                          onClick={() => handleImpersonate(h.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 text-xs font-semibold transition"
                          title="View hotel as Owner (Audited 30m session)"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>View as Hotel Admin</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Contact Inquiries Table (Super Admin Only) */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl">
          <div className="p-6 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Mail className="w-5 h-5 text-indigo-400" />
              <h2 className="text-lg font-semibold">Contact Inquiries ({inquiries.length})</h2>
            </div>
          </div>

          {loading ? (
            <div className="p-12 flex justify-center text-slate-500">
              <Loader2 className="w-8 h-8 animate-spin" />
            </div>
          ) : inquiries.length === 0 ? (
            <div className="p-12 text-center text-slate-500">
              No contact inquiries submitted yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-800/50 text-slate-400 uppercase text-xs font-semibold">
                  <tr>
                    <th className="py-4 px-6">Contact</th>
                    <th className="py-4 px-6">Project Type</th>
                    <th className="py-4 px-6">Scope & Goals</th>
                    <th className="py-4 px-6">Auto-Email</th>
                    <th className="py-4 px-6">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {inquiries.map((inq) => (
                    <tr key={inq.id} className="hover:bg-slate-800/30 transition align-top">
                      <td className="py-4 px-6">
                        <div className="font-medium text-white">{inq.full_name}</div>
                        <div className="text-xs text-indigo-400">{inq.work_email}</div>
                        {inq.company && <div className="text-xs text-slate-400 mt-0.5">{inq.company}</div>}
                      </td>
                      <td className="py-4 px-6">
                        <span className="px-2.5 py-1 rounded-md bg-slate-800 border border-slate-700 text-xs font-medium text-slate-200">
                          {inq.project_type}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-slate-300 max-w-md whitespace-pre-wrap text-xs">
                        {inq.project_scope}
                      </td>
                      <td className="py-4 px-6">
                        {inq.email_sent ? (
                          <span className="inline-flex items-center gap-1 text-emerald-400 text-xs font-medium">
                            <CheckCircle className="w-4 h-4" /> Sent
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-amber-400 text-xs font-medium">
                            <XCircle className="w-4 h-4" /> Failed
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-6">
                        <select
                          value={inq.status}
                          onChange={async (e) => {
                            const nextStatus = e.target.value as ContactInquiry['status'];
                            await apiClient(`/api/v1/auth/super-admin/inquiries/${inq.id}/status`, {
                              method: 'PATCH',
                              body: JSON.stringify({ status: nextStatus }),
                            });
                            setInquiries((prev) =>
                              prev.map((item) => (item.id === inq.id ? { ...item, status: nextStatus } : item))
                            );
                          }}
                          className="px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        >
                          <option value="NEW">NEW</option>
                          <option value="CONTACTED">CONTACTED</option>
                          <option value="ARCHIVED">ARCHIVED</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Create Hotel Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-lg w-full space-y-5">
            <h3 className="text-xl font-bold">Create New Hotel Tenant</h3>

            <form onSubmit={handleCreateHotel} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Hotel Name</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="Grand Palace"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Slug (URL identifier)</label>
                  <input
                    type="text"
                    required
                    value={form.slug}
                    onChange={(e) => setForm({ ...form, slug: e.target.value.toLowerCase() })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="grand-palace"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">PMS Integration</label>
                <select
                  value={form.pmsType}
                  onChange={(e) => setForm({ ...form, pmsType: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="INTERNAL">Internal Engine</option>
                  <option value="EZEE">eZee Absolute</option>
                  <option value="STAAH">STAAH PMS</option>
                </select>
              </div>

              <div className="pt-2 border-t border-slate-800 space-y-3">
                <h4 className="text-xs uppercase font-bold tracking-wider text-indigo-400">Primary Owner Account</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Owner Username</label>
                    <input
                      type="text"
                      required
                      value={form.ownerUsername}
                      onChange={(e) => setForm({ ...form, ownerUsername: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      placeholder="owner_grand"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Owner Phone (SMS OTP)</label>
                    <input
                      type="text"
                      required
                      value={form.ownerPhoneNumber}
                      onChange={(e) => setForm({ ...form, ownerPhoneNumber: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      placeholder="+919876543210"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-slate-400 mb-1">Initial Password</label>
                  <input
                    type="password"
                    required
                    value={form.ownerPassword}
                    onChange={(e) => setForm({ ...form, ownerPassword: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="••••••••••••"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-sm font-medium transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium transition flex items-center gap-2"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>Provision Tenant</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
