'use client';

import React, { useEffect, useState, useMemo, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  UserCheck,
  Plus,
  Pencil,
  Trash2,
  ShieldCheck,
  Store,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  X,
  ArrowRight,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useBranch } from '@/context/BranchContext';
import { api } from '@/lib/api';
import {
  StoreAdminAccount,
  readStoreAdmins,
  writeStoreAdmins,
} from '@/lib/branchesData';

interface AdminFormState {
  name: string;
  email: string;
  phone: string;
  password: string;
  branchCode: string;
  role: 'BRANCH_MANAGER' | 'BRANCH_STAFF';
  isActive: boolean;
}

const EMPTY_FORM: AdminFormState = {
  name: '',
  email: '',
  phone: '',
  password: 'Store@123',
  branchCode: '',
  role: 'BRANCH_MANAGER',
  isActive: true,
};

function StoreAdminsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectedBranch = searchParams.get('branch') || '';

  const { user, isAdmin, isStoreManager, loading: authLoading } = useAuth();
  const { branches } = useBranch();

  const [storeAdmins, setStoreAdmins] = useState<StoreAdminAccount[]>(() => readStoreAdmins());
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [modalOpen, setModalOpen] = useState(false);
  const [editingAdmin, setEditingAdmin] = useState<StoreAdminAccount | null>(null);
  const [form, setForm] = useState<AdminFormState>(EMPTY_FORM);
  const [showFormPassword, setShowFormPassword] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<StoreAdminAccount | null>(null);

  useEffect(() => {
    if (authLoading) return;
    if (!isAdmin) {
      router.push('/login');
      return;
    }
    if (isStoreManager && user?.branchCode) {
      router.replace(`/admin/store/${user.branchCode}`);
      return;
    }

    const loadRemoteAdmins = async () => {
      try {
        const res = await api.getStoreAdmins();
        if (res?.success && Array.isArray(res.storeAdmins) && res.storeAdmins.length > 0) {
          const localList = readStoreAdmins();
          const localByEmail = new Map(localList.map((a) => [a.email.toLowerCase(), a]));
          const mapped: StoreAdminAccount[] = res.storeAdmins.map((u: any) => {
            const emailLower = String(u.email || '').toLowerCase();
            const existingLocal = localByEmail.get(emailLower);
            return {
              _id: u._id,
              name: u.name,
              email: u.email,
              phone: u.phone,
              password: existingLocal?.password || 'Store@123',
              branchCode: u.branchCode || u.branchId?.branchCode || existingLocal?.branchCode || 'CCW-KL-07',
              role: u.role === 'BRANCH_STAFF' ? 'BRANCH_STAFF' : 'BRANCH_MANAGER',
              isActive: u.isActive !== false,
            };
          });
          setStoreAdmins(mapped);
          writeStoreAdmins(mapped);
        }
      } catch {
        // Fallback to local store admin assignments cleanly
      }
    };
    loadRemoteAdmins();
  }, [authLoading, isAdmin, isStoreManager, user, router]);

  useEffect(() => {
    if (preselectedBranch && branches.some((b) => b.branchCode === preselectedBranch.toUpperCase())) {
      const code = preselectedBranch.toUpperCase();
      const existing = storeAdmins.find((a) => a.branchCode === code);
      if (existing) {
        openEditModal(existing);
      } else {
        openAssignModal(code);
      }
    }
    // Run only when URL param changes cleanly
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preselectedBranch]);

  const openAssignModal = (branchCode?: string) => {
    const targetCode = branchCode || branches[0]?.branchCode || 'CCW-KL-07';
    const branch = branches.find((b) => b.branchCode === targetCode);
    setEditingAdmin(null);
    setErrorMsg('');
    setShowFormPassword(false);
    setForm({
      name: branch ? `${branch.shortName} Store Admin` : '',
      email: branch ? branch.email : '',
      phone: branch ? branch.rawPhone : '',
      password: 'Store@123',
      branchCode: targetCode,
      role: 'BRANCH_MANAGER',
      isActive: true,
    });
    setModalOpen(true);
  };

  const openEditModal = (adminAcc: StoreAdminAccount) => {
    setEditingAdmin(adminAcc);
    setErrorMsg('');
    setShowFormPassword(false);
    setForm({
      name: adminAcc.name,
      email: adminAcc.email,
      phone: adminAcc.phone,
      password: adminAcc.password,
      branchCode: adminAcc.branchCode,
      role: adminAcc.role,
      isActive: adminAcc.isActive,
    });
    setModalOpen(true);
  };

  const handleSaveAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg('');
    setFeedback('');

    const cleanCode = form.branchCode.toUpperCase().trim();
    const cleanEmail = form.email.toLowerCase().trim();
    const cleanPhone = form.phone.trim();

    if (!cleanCode || !form.name.trim() || !cleanEmail || !cleanPhone || form.password.trim().length < 6) {
      setErrorMsg('Please fill all fields. Password must be at least 6 characters.');
      setSaving(false);
      return;
    }

    try {
      let savedId = editingAdmin?._id || `admin_${Date.now()}`;
      const isMongoId = /^[0-9a-fA-F]{24}$/.test(savedId);

      try {
        if (editingAdmin && isMongoId) {
          const res = await api.updateStoreAdmin(savedId, {
            name: form.name.trim(),
            email: cleanEmail,
            phone: cleanPhone,
            password: form.password.trim(),
            branchCode: cleanCode,
            role: form.role,
            isActive: form.isActive,
          });
          if (res?.storeAdmin?._id) savedId = res.storeAdmin._id;
        } else if (!editingAdmin) {
          const res = await api.createStoreAdmin({
            name: form.name.trim(),
            email: cleanEmail,
            phone: cleanPhone,
            password: form.password.trim(),
            branchCode: cleanCode,
            role: form.role,
            isActive: form.isActive,
          });
          if (res?.storeAdmin?._id) savedId = res.storeAdmin._id;
        }
      } catch {
        // Offline / fallback persistence handled right below
      }

      const nextAccount: StoreAdminAccount = {
        _id: savedId,
        name: form.name.trim(),
        email: cleanEmail,
        phone: cleanPhone,
        password: form.password.trim(),
        branchCode: cleanCode,
        role: form.role,
        isActive: form.isActive,
        updatedAt: new Date().toISOString(),
      };

      const nextList = editingAdmin
        ? storeAdmins.map((a) => (a._id === editingAdmin._id ? nextAccount : a))
        : [...storeAdmins.filter((a) => a.email.toLowerCase() !== cleanEmail), nextAccount];

      setStoreAdmins(nextList);
      writeStoreAdmins(nextList);
      const branchLabel = branches.find((b) => b.branchCode === cleanCode)?.shortName || cleanCode;
      setFeedback(
        `${editingAdmin ? 'Updated' : 'Assigned'} "${nextAccount.name}" (${nextAccount.email}) to ${branchLabel}.`
      );
      setModalOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    if (/^[0-9a-fA-F]{24}$/.test(deleteTarget._id)) {
      await api.deleteStoreAdmin(deleteTarget._id).catch(() => null);
    }
    const nextList = storeAdmins.filter((a) => a._id !== deleteTarget._id);
    setStoreAdmins(nextList);
    writeStoreAdmins(nextList);
    setFeedback(`Removed admin login "${deleteTarget.name}" (${deleteTarget.email}).`);
    setDeleteTarget(null);
  };

  const assignedCount = useMemo(
    () =>
      branches.filter((b) =>
        storeAdmins.some((a) => a.branchCode === b.branchCode && a.isActive)
      ).length,
    [branches, storeAdmins]
  );

  if (authLoading || !isAdmin) {
    return (
      <div className="py-24 text-center space-y-3">
        <div className="w-10 h-10 border-4 border-brand-caramel border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs font-semibold text-brand-chocolate">Loading Store Admin assignments...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-3 xs:px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6 sm:space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-brand-chocolate/10">
        <div>
          <div className="flex items-center gap-2">
            <UserCheck className="w-5 h-5 sm:w-6 sm:h-6 text-brand-caramel shrink-0" />
            <h1 className="font-heading text-[clamp(1.25rem,3.2vw,1.875rem)] leading-tight text-brand-chocolate">
              Assign Branch Admins &amp; Login Credentials
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-brand-chocolate/70 mt-1">
            Assign a dedicated admin login to each of your {branches.length} branches. Store admins log into only their assigned branch panel.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => openAssignModal()}
            className="px-4 py-2.5 rounded-xl bg-brand-chocolate text-brand-gold text-xs font-bold hover:bg-brand-caramel hover:text-white transition-all shadow-sm flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Assign Store Admin</span>
          </button>
          <Link
            href="/admin"
            className="px-3.5 py-2.5 rounded-xl bg-white border border-brand-chocolate/20 text-brand-chocolate text-xs font-bold hover:bg-brand-cream flex items-center gap-1.5"
          >
            <ShieldCheck className="w-4 h-4 text-brand-caramel" />
            <span>Main Admin Panel</span>
          </Link>
        </div>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 text-xs">
        <div className="bg-white rounded-2xl p-4 border border-brand-chocolate/10 shadow-2xs">
          <span className="text-brand-chocolate/60 font-bold uppercase block">Total Branches</span>
          <strong className="font-heading text-2xl text-brand-chocolate mt-1 block">{branches.length}</strong>
        </div>
        <div className="bg-white rounded-2xl p-4 border border-brand-chocolate/10 shadow-2xs">
          <span className="text-brand-chocolate/60 font-bold uppercase block">Branches With Active Admin</span>
          <strong className="font-heading text-2xl text-emerald-700 mt-1 block">
            {assignedCount} / {branches.length}
          </strong>
        </div>
        <div className="col-span-2 sm:col-span-1 bg-white rounded-2xl p-4 border border-brand-chocolate/10 shadow-2xs">
          <span className="text-brand-chocolate/60 font-bold uppercase block">Total Assigned Logins</span>
          <strong className="font-heading text-2xl text-brand-caramel mt-1 block">{storeAdmins.length}</strong>
        </div>
      </div>

      {feedback && (
        <div className="p-3.5 sm:p-4 rounded-2xl bg-brand-peach text-brand-chocolate border border-brand-chocolate/15 text-xs sm:text-sm font-semibold flex items-center justify-between gap-2">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-brand-caramel shrink-0" />
            <span>{feedback}</span>
          </span>
          <button type="button" onClick={() => setFeedback('')} className="cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 7-Branch Assignment Matrix */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {branches.map((branch) => {
          const branchAdmins = storeAdmins.filter(
            (a) => a.branchCode.toUpperCase() === branch.branchCode.toUpperCase()
          );

          return (
            <div
              key={branch.branchCode}
              className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-5 border border-brand-chocolate/10 shadow-cake-soft flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                {/* Branch Header */}
                <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-brand-chocolate/10">
                  <div className="min-w-0">
                    <span className="px-2 py-0.5 rounded bg-brand-chocolate text-brand-gold text-[10px] font-bold uppercase">
                      {branch.branchCode}
                    </span>
                    <h2 className="font-heading text-base sm:text-lg font-bold text-brand-chocolate truncate mt-1">
                      {branch.shortName} Branch
                    </h2>
                  </div>

                  <Link
                    href={`/admin/store/${branch.branchCode}`}
                    className="px-2.5 py-1.5 rounded-xl bg-brand-cream hover:bg-brand-chocolate text-brand-chocolate hover:text-brand-gold text-[11px] font-bold transition-colors shrink-0 inline-flex items-center gap-1"
                  >
                    <Store className="w-3 h-3" />
                    <span>Panel</span>
                  </Link>
                </div>

                {/* Assigned Admins for This Branch */}
                {branchAdmins.length > 0 ? (
                  <div className="space-y-2.5">
                    {branchAdmins.map((acc) => {
                      const shown = Boolean(revealedIds[acc._id]);
                      return (
                        <div
                          key={acc._id}
                          className="p-3 rounded-2xl bg-brand-cream/45 border border-brand-chocolate/10 space-y-2 text-xs"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-brand-chocolate truncate">{acc.name}</span>
                            <span
                              className={`text-[9.5px] font-bold uppercase px-2 py-0.5 rounded-full shrink-0 ${
                                acc.isActive
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-red-100 text-red-700'
                              }`}
                            >
                              {acc.isActive ? 'Active' : 'Disabled'}
                            </span>
                          </div>

                          <div className="space-y-1 text-[11px] text-brand-chocolate/80">
                            <p className="flex items-center gap-1.5 truncate">
                              <Mail className="w-3 h-3 text-brand-caramel shrink-0" />
                              <span className="truncate font-medium">{acc.email}</span>
                            </p>
                            <p className="flex items-center gap-1.5">
                              <Phone className="w-3 h-3 text-brand-caramel shrink-0" />
                              <span>{acc.phone}</span>
                            </p>
                            <div className="flex items-center justify-between gap-2">
                              <span className="flex items-center gap-1.5">
                                <Lock className="w-3 h-3 text-brand-caramel shrink-0" />
                                <span className="font-mono font-bold">
                                  {shown ? acc.password : '••••••••'}
                                </span>
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  setRevealedIds((prev) => ({ ...prev, [acc._id]: !shown }))
                                }
                                className="text-[10px] font-bold text-brand-caramel hover:underline cursor-pointer"
                              >
                                {shown ? 'Hide' : 'Show'}
                              </button>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 pt-1.5 border-t border-brand-chocolate/10">
                            <button
                              type="button"
                              onClick={() => openEditModal(acc)}
                              className="flex-1 py-1.5 px-2.5 rounded-lg bg-white hover:bg-brand-peach border border-brand-chocolate/15 text-[11px] font-bold text-brand-chocolate flex items-center justify-center gap-1 cursor-pointer"
                            >
                              <Pencil className="w-3 h-3 text-brand-caramel" />
                              <span>Edit / Reassign</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(acc)}
                              className="py-1.5 px-2.5 rounded-lg bg-red-50 hover:bg-red-600 text-red-700 hover:text-white text-[11px] font-bold flex items-center justify-center cursor-pointer transition-colors"
                              aria-label={`Delete ${acc.name}`}
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="p-4 rounded-2xl bg-brand-cream/30 border border-dashed border-brand-chocolate/20 text-center space-y-1.5">
                    <p className="text-xs font-bold text-brand-chocolate/70">No Admin Assigned</p>
                    <p className="text-[11px] text-brand-chocolate/55">
                      Assign a login credential so this branch has its own admin.
                    </p>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => openAssignModal(branch.branchCode)}
                className="w-full py-2 px-3 rounded-xl bg-brand-peach/60 hover:bg-brand-chocolate text-brand-chocolate hover:text-brand-gold text-xs font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Assign Admin to {branch.shortName}</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          );
        })}
      </div>

      {/* Assign / Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-[110] bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md max-h-[90dvh] bg-white rounded-2xl sm:rounded-3xl shadow-2xl border border-brand-chocolate/15 flex flex-col overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-brand-chocolate/10 flex items-center justify-between bg-brand-cream/40 shrink-0">
              <h2 className="font-heading text-lg font-bold text-brand-chocolate">
                {editingAdmin ? 'Edit Store Admin Assignment' : 'Assign Branch Admin Login'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-full hover:bg-brand-peach text-brand-chocolate cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveAssignment} className="p-5 overflow-y-auto space-y-3.5 text-xs sm:text-sm">
              {errorMsg && (
                <div className="p-3 rounded-xl bg-red-50 text-red-700 border border-red-200 text-xs font-semibold">
                  {errorMsg}
                </div>
              )}

              <div>
                <label className="text-xs font-bold text-brand-chocolate block mb-1">
                  Assigned Branch *
                </label>
                <select
                  value={form.branchCode}
                  onChange={(e) => setForm({ ...form, branchCode: e.target.value })}
                  required
                  className="w-full px-3 py-2.5 rounded-xl border border-brand-chocolate/20 text-xs font-bold text-brand-chocolate bg-white"
                >
                  {branches.map((b) => (
                    <option key={b.branchCode} value={b.branchCode}>
                      {b.shortName} ({b.branchCode})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-brand-chocolate block mb-1">
                  Admin Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Suresh Nair"
                  className="w-full px-3 py-2.5 rounded-xl border border-brand-chocolate/20 text-xs text-brand-chocolate"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-brand-chocolate block mb-1">
                    Login Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="branch@chefscakeworld.com"
                    className="w-full px-3 py-2.5 rounded-xl border border-brand-chocolate/20 text-xs text-brand-chocolate"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-brand-chocolate block mb-1">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="9847960677"
                    className="w-full px-3 py-2.5 rounded-xl border border-brand-chocolate/20 text-xs text-brand-chocolate"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-brand-chocolate block mb-1">
                  Login Password *
                </label>
                <div className="relative">
                  <input
                    type={showFormPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    className="w-full pl-3 pr-9 py-2.5 rounded-xl border border-brand-chocolate/20 text-xs font-mono text-brand-chocolate"
                  />
                  <button
                    type="button"
                    onClick={() => setShowFormPassword((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-chocolate/50 hover:text-brand-chocolate cursor-pointer"
                  >
                    {showFormPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-2 text-xs font-bold text-brand-chocolate cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                    className="accent-brand-chocolate"
                  />
                  <span>Active (Can sign in to assigned store panel)</span>
                </label>
              </div>

              <div className="pt-3 border-t border-brand-chocolate/10 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-brand-chocolate/20 text-xs font-bold text-brand-chocolate hover:bg-brand-cream cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-brand-chocolate text-brand-gold text-xs font-bold hover:bg-brand-caramel hover:text-white cursor-pointer disabled:opacity-50"
                >
                  {saving ? 'Saving...' : editingAdmin ? 'Save Assignment' : 'Assign Login'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-[110] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setDeleteTarget(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm bg-white rounded-3xl p-6 shadow-2xl border border-brand-chocolate/15 space-y-4 text-center"
          >
            <div className="w-12 h-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>
            <h3 className="font-heading text-lg font-bold text-brand-chocolate">
              Remove {deleteTarget.name}?
            </h3>
            <p className="text-xs text-brand-chocolate/75">
              This will revoke admin login access for <strong>{deleteTarget.email}</strong>.
            </p>
            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="flex-1 py-2.5 rounded-xl border border-brand-chocolate/20 text-xs font-bold text-brand-chocolate hover:bg-brand-cream cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer"
              >
                Remove
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminStoreAdminsPage() {
  return (
    <Suspense
      fallback={
        <div className="py-24 text-center">
          <div className="w-10 h-10 border-4 border-brand-caramel border-t-transparent rounded-full animate-spin mx-auto" />
        </div>
      }
    >
      <StoreAdminsContent />
    </Suspense>
  );
}
