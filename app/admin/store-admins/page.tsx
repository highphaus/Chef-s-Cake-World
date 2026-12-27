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
  Users,
  KeyRound,
  AlertCircle,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useBranch } from '@/context/BranchContext';
import { api } from '@/lib/api';
import {
  StoreAdminAccount,
  readStoreAdmins,
  writeStoreAdmins,
} from '@/lib/branchesData';

const PERMISSION_OPTIONS: { key: string; label: string; description: string }[] = [
  { key: 'manage_orders', label: 'Manage Orders', description: 'View, edit, and update order status' },
  { key: 'delete_orders', label: 'Delete Orders', description: 'Remove orders and WhatsApp logs' },
  { key: 'manage_products', label: 'Products & Stock', description: 'Add/edit cakes and store stock' },
  { key: 'manage_branches', label: 'Manage Branches', description: 'Edit branch hours, phone, and PINs' },
  { key: 'manage_custom_cakes', label: 'Custom Cake Quotes', description: 'Review & quote custom cake requests' },
  { key: 'assign_store_admins', label: 'Assign Store Staff', description: 'Assign Store Managers & Branch Staff' },
  { key: 'manage_settings', label: 'System Settings', description: 'Modify global store settings' },
];

const DEFAULT_ROLE_PERMISSIONS: Record<string, string[]> = {
  ADMIN: [
    'manage_orders',
    'delete_orders',
    'manage_products',
    'manage_branches',
    'manage_custom_cakes',
    'assign_store_admins',
  ],
  BRANCH_MANAGER: [
    'manage_orders',
    'delete_orders',
    'manage_products',
    'manage_branches',
    'manage_custom_cakes',
  ],
  BRANCH_STAFF: ['manage_orders'],
  DELIVERY_STAFF: ['manage_orders'],
};

const ROLE_LABELS: Record<string, string> = {
  SUPER_ADMIN: 'Super Admin',
  ADMIN: 'Central Admin',
  BRANCH_MANAGER: 'Store Manager',
  BRANCH_STAFF: 'Branch Staff',
  DELIVERY_STAFF: 'Delivery Staff',
};

interface AdminFormState {
  name: string;
  email: string;
  phone: string;
  password: string;
  branchCode: string;
  role: 'ADMIN' | 'BRANCH_MANAGER' | 'BRANCH_STAFF' | 'DELIVERY_STAFF';
  permissions: string[];
  isActive: boolean;
}

const EMPTY_FORM: AdminFormState = {
  name: '',
  email: '',
  phone: '',
  password: '',
  branchCode: '',
  role: 'BRANCH_MANAGER',
  permissions: DEFAULT_ROLE_PERMISSIONS.BRANCH_MANAGER,
  isActive: true,
};

function StoreAdminsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectedBranch = searchParams.get('branch') || '';

  const { user, isSuperAdmin, isAdmin, isStoreManager, hasPermission, loading: authLoading } = useAuth();
  const { branches } = useBranch();

  const [storeAdmins, setStoreAdmins] = useState<StoreAdminAccount[]>(() => readStoreAdmins());
  const [customers, setCustomers] = useState<any[]>([]);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [modalOpen, setModalOpen] = useState(false);
  const [editingAdmin, setEditingAdmin] = useState<StoreAdminAccount | null>(null);
  const [form, setForm] = useState<AdminFormState>(EMPTY_FORM);
  const [showFormPassword, setShowFormPassword] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<StoreAdminAccount | null>(null);

  const canManageAdmins = isSuperAdmin || hasPermission('assign_store_admins');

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

    const loadData = async () => {
      const [adminsRes, customersRes] = await Promise.all([
        api.getStoreAdmins().catch(() => null),
        api.getCustomers().catch(() => null),
      ]);

      if (adminsRes?.success && Array.isArray(adminsRes.storeAdmins) && adminsRes.storeAdmins.length > 0) {
        const localList = readStoreAdmins();
        const localByEmail = new Map(localList.map((a) => [a.email.toLowerCase(), a]));
        const mapped: StoreAdminAccount[] = adminsRes.storeAdmins.map((u: any) => {
          const emailLower = String(u.email || '').toLowerCase();
          const existingLocal = localByEmail.get(emailLower);
          return {
            _id: u._id,
            name: u.name,
            email: u.email,
            phone: u.phone,
            password: existingLocal?.password || 'Protected (set new to update)',
            branchCode: u.branchCode || u.branchId?.branchCode || existingLocal?.branchCode || '',
            role: (u.role || 'BRANCH_MANAGER') as StoreAdminAccount['role'],
            permissions: Array.isArray(u.permissions)
              ? u.permissions
              : DEFAULT_ROLE_PERMISSIONS[u.role] || [],
            isActive: u.isActive !== false,
          };
        });
        setStoreAdmins(mapped);
        writeStoreAdmins(mapped);
      }

      if (customersRes?.success && Array.isArray(customersRes.customers)) {
        setCustomers(customersRes.customers);
      }
    };

    loadData();
  }, [authLoading, isAdmin, isStoreManager, user, router]);

  useEffect(() => {
    if (preselectedBranch && branches.some((b) => b.branchCode === preselectedBranch.toUpperCase())) {
      const code = preselectedBranch.toUpperCase();
      const existing = storeAdmins.find((a) => a.branchCode === code);
      if (existing) {
        openEditModal(existing);
      } else {
        openAssignModal(code, 'BRANCH_MANAGER');
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preselectedBranch]);

  const openAssignModal = (
    branchCode?: string,
    defaultRole: AdminFormState['role'] = 'BRANCH_MANAGER',
    prefillUser?: { name?: string; email?: string; phone?: string }
  ) => {
    const targetCode =
      defaultRole === 'ADMIN' ? branchCode || '' : branchCode || branches[0]?.branchCode || 'CCW-KL-07';
    const branch = branches.find((b) => b.branchCode === targetCode);
    setEditingAdmin(null);
    setErrorMsg('');
    setShowFormPassword(false);
    setForm({
      name: prefillUser?.name || (defaultRole === 'ADMIN' ? '' : branch ? `${branch.shortName} Store Manager` : ''),
      email: prefillUser?.email || (defaultRole === 'ADMIN' ? '' : branch ? branch.email : ''),
      phone: prefillUser?.phone || (defaultRole === 'ADMIN' ? '' : branch ? branch.rawPhone : ''),
      password: prefillUser ? '' : 'Store@123',
      branchCode: targetCode,
      role: defaultRole,
      permissions: [...(DEFAULT_ROLE_PERMISSIONS[defaultRole] || [])],
      isActive: true,
    });
    setModalOpen(true);
  };

  const openEditModal = (adminAcc: StoreAdminAccount) => {
    setEditingAdmin(adminAcc);
    setErrorMsg('');
    setShowFormPassword(false);
    const editableRole: AdminFormState['role'] =
      adminAcc.role === 'ADMIN' ||
      adminAcc.role === 'BRANCH_MANAGER' ||
      adminAcc.role === 'BRANCH_STAFF' ||
      adminAcc.role === 'DELIVERY_STAFF'
        ? adminAcc.role
        : 'BRANCH_MANAGER';
    setForm({
      name: adminAcc.name,
      email: adminAcc.email,
      phone: adminAcc.phone,
      password: adminAcc.password.startsWith('Protected') ? '' : adminAcc.password,
      branchCode: adminAcc.branchCode || '',
      role: editableRole,
      permissions: Array.isArray(adminAcc.permissions) && adminAcc.permissions.length > 0
        ? adminAcc.permissions
        : [...(DEFAULT_ROLE_PERMISSIONS[editableRole] || [])],
      isActive: adminAcc.isActive,
    });
    setModalOpen(true);
  };

  const togglePermission = (permKey: string) => {
    setForm((prev) => ({
      ...prev,
      permissions: prev.permissions.includes(permKey)
        ? prev.permissions.filter((p) => p !== permKey)
        : [...prev.permissions, permKey],
    }));
  };

  const handleSaveAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg('');
    setFeedback('');

    const cleanCode = form.branchCode.toUpperCase().trim();
    const cleanEmail = form.email.toLowerCase().trim();
    const cleanPhone = form.phone.trim();
    const cleanPass = form.password.trim();

    if (!form.name.trim() || !cleanEmail || !cleanPhone) {
      setErrorMsg('Please enter name, email, and phone number.');
      setSaving(false);
      return;
    }

    if ((form.role === 'BRANCH_MANAGER' || form.role === 'BRANCH_STAFF') && !cleanCode) {
      setErrorMsg('Please select an assigned branch for Store Manager or Branch Staff.');
      setSaving(false);
      return;
    }

    if (!editingAdmin && cleanPass.length > 0 && cleanPass.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      setSaving(false);
      return;
    }

    try {
      let savedId = editingAdmin?._id || `admin_${Date.now()}`;
      const isMongoId = /^[0-9a-fA-F]{24}$/.test(savedId);
      let backendSynced = false;

      try {
        if (editingAdmin && isMongoId) {
          const res = await api.updateStoreAdmin(savedId, {
            name: form.name.trim(),
            email: cleanEmail,
            phone: cleanPhone,
            ...(cleanPass.length >= 6 ? { password: cleanPass } : {}),
            branchCode: cleanCode,
            role: form.role,
            permissions: form.permissions,
            isActive: form.isActive,
          });
          if (res?.storeAdmin?._id) {
            savedId = res.storeAdmin._id;
            backendSynced = true;
          }
        } else {
          const res = await api.createStoreAdmin({
            name: form.name.trim(),
            email: cleanEmail,
            phone: cleanPhone,
            ...(cleanPass.length >= 6 ? { password: cleanPass } : {}),
            branchCode: cleanCode,
            role: form.role,
            permissions: form.permissions,
            isActive: form.isActive,
          });
          if (res?.storeAdmin?._id) {
            savedId = res.storeAdmin._id;
            backendSynced = true;
          }
        }
      } catch (apiErr: any) {
        const msg = String(apiErr?.message || '');
        const isNetworkOffline =
          msg.includes('Backend service unavailable') ||
          msg.includes('Unable to reach server') ||
          msg.includes('Request timed out');
        if (!isNetworkOffline) {
          setErrorMsg(msg || 'Server rejected assignment. Please check permissions and details.');
          setSaving(false);
          return;
        }
      }

      const nextAccount: StoreAdminAccount = {
        _id: savedId,
        name: form.name.trim(),
        email: cleanEmail,
        phone: cleanPhone,
        password: cleanPass || editingAdmin?.password || 'Protected (set new to update)',
        branchCode: cleanCode,
        role: form.role,
        permissions: form.permissions,
        isActive: form.isActive,
        updatedAt: new Date().toISOString(),
      };

      const nextList = editingAdmin
        ? storeAdmins.map((a) => (a._id === editingAdmin._id ? nextAccount : a))
        : [...storeAdmins.filter((a) => a.email.toLowerCase() !== cleanEmail), nextAccount];

      setStoreAdmins(nextList);
      writeStoreAdmins(nextList);
      setCustomers((prev) => prev.filter((c) => String(c.email || '').toLowerCase() !== cleanEmail));
      const branchLabel = cleanCode
        ? branches.find((b) => b.branchCode === cleanCode)?.shortName || cleanCode
        : 'All Branches';
      setFeedback(
        `${editingAdmin ? 'Updated' : 'Assigned'} "${nextAccount.name}" as ${ROLE_LABELS[form.role] || form.role} (${branchLabel})${
          backendSynced ? ' in MongoDB' : ''
        }.`
      );
      setModalOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setErrorMsg('');
    if (/^[0-9a-fA-F]{24}$/.test(deleteTarget._id)) {
      try {
        await api.deleteStoreAdmin(deleteTarget._id);
      } catch (err: any) {
        setErrorMsg(err?.message || 'Could not remove account.');
        setDeleteTarget(null);
        return;
      }
    }
    const nextList = storeAdmins.filter((a) => a._id !== deleteTarget._id);
    setStoreAdmins(nextList);
    writeStoreAdmins(nextList);
    setFeedback(`Removed admin login "${deleteTarget.name}" (${deleteTarget.email}).`);
    setDeleteTarget(null);
  };

  const centralAdmins = useMemo(
    () => storeAdmins.filter((a) => a.role === 'SUPER_ADMIN' || a.role === 'ADMIN'),
    [storeAdmins]
  );

  const assignedBranchCount = useMemo(
    () =>
      branches.filter((b) =>
        storeAdmins.some(
          (a) =>
            a.branchCode?.toUpperCase() === b.branchCode.toUpperCase() &&
            a.isActive &&
            (a.role === 'BRANCH_MANAGER' || a.role === 'BRANCH_STAFF')
        )
      ).length,
    [branches, storeAdmins]
  );

  if (authLoading || !isAdmin) {
    return (
      <div className="py-24 text-center space-y-3">
        <div className="w-10 h-10 border-4 border-brand-caramel border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs font-semibold text-brand-chocolate">Loading Admin &amp; Store Manager controls...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-3 xs:px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6 sm:space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-brand-chocolate/10">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <UserCheck className="w-5 h-5 sm:w-6 sm:h-6 text-brand-caramel shrink-0" />
            <h1 className="font-heading text-[clamp(1.25rem,3.2vw,1.875rem)] leading-tight text-brand-chocolate">
              Super Admin Roles, Store Managers &amp; Permissions
            </h1>
            {isSuperAdmin && (
              <span className="px-2.5 py-0.5 rounded-full bg-brand-chocolate text-brand-gold text-[10px] font-extrabold uppercase">
                Super Admin Full Access
              </span>
            )}
          </div>
          <p className="text-xs sm:text-sm text-brand-chocolate/70 mt-1">
            Assign Central Admins, Store Managers, Branch Staff, and granular permissions across all {branches.length} branches.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {isSuperAdmin && (
            <button
              type="button"
              onClick={() => openAssignModal('', 'ADMIN')}
              className="px-4 py-2.5 rounded-xl bg-brand-caramel text-white text-xs font-bold hover:bg-brand-chocolate hover:text-brand-gold transition-all shadow-sm flex items-center gap-1.5 cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Assign Central Admin</span>
            </button>
          )}
          {canManageAdmins && (
            <button
              type="button"
              onClick={() => openAssignModal(branches[0]?.branchCode, 'BRANCH_MANAGER')}
              className="px-4 py-2.5 rounded-xl bg-brand-chocolate text-brand-gold text-xs font-bold hover:bg-brand-caramel hover:text-white transition-all shadow-sm flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Assign Store Manager</span>
            </button>
          )}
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
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 text-xs">
        <div className="bg-white rounded-2xl p-4 border border-brand-chocolate/10 shadow-2xs">
          <span className="text-brand-chocolate/60 font-bold uppercase block">Central Admins</span>
          <strong className="font-heading text-2xl text-brand-chocolate mt-1 block">
            {centralAdmins.length}
          </strong>
        </div>
        <div className="bg-white rounded-2xl p-4 border border-brand-chocolate/10 shadow-2xs">
          <span className="text-brand-chocolate/60 font-bold uppercase block">Total Branches</span>
          <strong className="font-heading text-2xl text-brand-chocolate mt-1 block">{branches.length}</strong>
        </div>
        <div className="bg-white rounded-2xl p-4 border border-brand-chocolate/10 shadow-2xs">
          <span className="text-brand-chocolate/60 font-bold uppercase block">Branches With Manager</span>
          <strong className="font-heading text-2xl text-emerald-700 mt-1 block">
            {assignedBranchCount} / {branches.length}
          </strong>
        </div>
        <div className="bg-white rounded-2xl p-4 border border-brand-chocolate/10 shadow-2xs">
          <span className="text-brand-chocolate/60 font-bold uppercase block">Assigned Staff Logins</span>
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

      {errorMsg && !modalOpen && (
        <div className="p-3.5 rounded-2xl bg-red-50 text-red-700 border border-red-200 text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Central Admins & Management Roles */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-brand-chocolate/10 shadow-cake-soft space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-brand-chocolate/10">
          <div>
            <h2 className="font-heading text-lg font-bold text-brand-chocolate flex items-center gap-2">
              <KeyRound className="w-5 h-5 text-brand-caramel" />
              <span>Central Super Admins &amp; Assigned Admins ({centralAdmins.length})</span>
            </h2>
            <p className="text-xs text-brand-chocolate/65">
              Central Admins manage all branches and permissions granted by the Super Admin.
            </p>
          </div>
          {isSuperAdmin && (
            <button
              type="button"
              onClick={() => openAssignModal('', 'ADMIN')}
              className="px-3.5 py-2 rounded-xl bg-brand-chocolate text-brand-gold text-xs font-bold hover:bg-brand-caramel hover:text-white inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Central Admin</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {centralAdmins.map((acc) => (
            <div
              key={acc._id}
              className="p-4 rounded-2xl bg-brand-cream/40 border border-brand-chocolate/12 space-y-2.5 text-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-sm text-brand-chocolate truncate">{acc.name}</span>
                <span className="px-2 py-0.5 rounded-full bg-brand-chocolate text-brand-gold text-[10px] font-bold uppercase shrink-0">
                  {ROLE_LABELS[acc.role] || acc.role}
                </span>
              </div>
              <p className="text-[11px] text-brand-chocolate/80 truncate">{acc.email}</p>
              <p className="text-[11px] text-brand-chocolate/70">{acc.phone}</p>
              <div className="flex flex-wrap gap-1 pt-1">
                {(acc.role === 'SUPER_ADMIN'
                  ? PERMISSION_OPTIONS.map((p) => p.label)
                  : (acc.permissions || DEFAULT_ROLE_PERMISSIONS.ADMIN).map(
                      (k) => PERMISSION_OPTIONS.find((o) => o.key === k)?.label || k
                    )
                ).map((label) => (
                  <span
                    key={label}
                    className="px-2 py-0.5 rounded bg-white border border-brand-chocolate/10 text-[10px] font-semibold text-brand-chocolate/80"
                  >
                    {label}
                  </span>
                ))}
              </div>
              {acc.role !== 'SUPER_ADMIN' && isSuperAdmin && (
                <div className="flex items-center gap-1.5 pt-2 border-t border-brand-chocolate/10">
                  <button
                    type="button"
                    onClick={() => openEditModal(acc)}
                    className="flex-1 py-1.5 px-2.5 rounded-lg bg-white hover:bg-brand-peach border border-brand-chocolate/15 text-[11px] font-bold text-brand-chocolate inline-flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Pencil className="w-3 h-3 text-brand-caramel" />
                    <span>Edit Role &amp; Permissions</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(acc)}
                    className="py-1.5 px-2.5 rounded-lg bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white text-[11px] font-bold cursor-pointer"
                    aria-label={`Remove ${acc.name}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Branch Matrix */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {branches.map((branch) => {
          const branchAdmins = storeAdmins.filter(
            (a) =>
              a.branchCode?.toUpperCase() === branch.branchCode.toUpperCase() &&
              a.role !== 'SUPER_ADMIN' &&
              a.role !== 'ADMIN'
          );

          return (
            <div
              key={branch.branchCode}
              className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-5 border border-brand-chocolate/10 shadow-cake-soft flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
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
                            <div className="min-w-0">
                              <span className="font-bold text-brand-chocolate truncate block">{acc.name}</span>
                              <span className="text-[10px] font-semibold text-brand-caramel">
                                {ROLE_LABELS[acc.role] || acc.role}
                              </span>
                            </div>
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
                            {!acc.password.startsWith('Protected') && (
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
                            )}
                          </div>

                          {canManageAdmins && (
                            <div className="flex items-center gap-1.5 pt-1.5 border-t border-brand-chocolate/10">
                              <button
                                type="button"
                                onClick={() => openEditModal(acc)}
                                className="flex-1 py-1.5 px-2.5 rounded-lg bg-white hover:bg-brand-peach border border-brand-chocolate/15 text-[11px] font-bold text-brand-chocolate flex items-center justify-center gap-1 cursor-pointer"
                              >
                                <Pencil className="w-3 h-3 text-brand-caramel" />
                                <span>Edit / Permissions</span>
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
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="p-4 rounded-2xl bg-brand-cream/30 border border-dashed border-brand-chocolate/20 text-center space-y-1.5">
                    <p className="text-xs font-bold text-brand-chocolate/70">No Store Manager Assigned</p>
                    <p className="text-[11px] text-brand-chocolate/55">
                      Assign a Store Manager or staff login for this branch.
                    </p>
                  </div>
                )}
              </div>

              {canManageAdmins && (
                <button
                  type="button"
                  onClick={() => openAssignModal(branch.branchCode, 'BRANCH_MANAGER')}
                  className="w-full py-2 px-3 rounded-xl bg-brand-peach/60 hover:bg-brand-chocolate text-brand-chocolate hover:text-brand-gold text-xs font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Assign Manager to {branch.shortName}</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Promote Existing Registered Users / Customers */}
      {canManageAdmins && customers.length > 0 && (
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-brand-chocolate/10 shadow-cake-soft space-y-4">
          <div className="pb-3 border-b border-brand-chocolate/10">
            <h2 className="font-heading text-lg font-bold text-brand-chocolate flex items-center gap-2">
              <Users className="w-5 h-5 text-brand-caramel" />
              <span>Promote Existing Registered Users ({customers.length})</span>
            </h2>
            <p className="text-xs text-brand-chocolate/65">
              Super Admin can promote any existing registered user directly to Central Admin, Store Manager, or Branch Staff.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {customers.slice(0, 24).map((cust) => (
              <div
                key={cust._id || cust.email}
                className="p-3.5 rounded-2xl bg-brand-cream/35 border border-brand-chocolate/10 flex items-center justify-between gap-2 text-xs"
              >
                <div className="min-w-0">
                  <p className="font-bold text-brand-chocolate truncate">{cust.name}</p>
                  <p className="text-[11px] text-brand-chocolate/70 truncate">{cust.email}</p>
                  <p className="text-[10px] text-brand-chocolate/60">{cust.phone}</p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    openAssignModal(branches[0]?.branchCode, 'BRANCH_MANAGER', {
                      name: cust.name,
                      email: cust.email,
                      phone: cust.phone,
                    })
                  }
                  className="px-3 py-1.5 rounded-lg bg-brand-chocolate text-brand-gold hover:bg-brand-caramel hover:text-white text-[11px] font-bold shrink-0 cursor-pointer"
                >
                  Assign Role
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Assign / Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-[110] bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg max-h-[90dvh] bg-white rounded-2xl sm:rounded-3xl shadow-2xl border border-brand-chocolate/15 flex flex-col overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-brand-chocolate/10 flex items-center justify-between bg-brand-cream/40 shrink-0">
              <h2 className="font-heading text-lg font-bold text-brand-chocolate">
                {editingAdmin ? 'Edit Role, Branch & Permissions' : 'Assign Admin / Store Manager'}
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-brand-chocolate block mb-1">
                    Role *
                  </label>
                  <select
                    value={form.role}
                    onChange={(e) => {
                      const nextRole = e.target.value as AdminFormState['role'];
                      setForm((prev) => ({
                        ...prev,
                        role: nextRole,
                        branchCode:
                          nextRole === 'ADMIN'
                            ? ''
                            : prev.branchCode || branches[0]?.branchCode || 'CCW-KL-07',
                        permissions: [...(DEFAULT_ROLE_PERMISSIONS[nextRole] || [])],
                      }));
                    }}
                    className="w-full px-3 py-2.5 rounded-xl border border-brand-chocolate/20 text-xs font-bold text-brand-chocolate bg-white"
                  >
                    {isSuperAdmin && <option value="ADMIN">Central Admin (All Branches)</option>}
                    <option value="BRANCH_MANAGER">Store Manager</option>
                    <option value="BRANCH_STAFF">Branch Staff</option>
                    <option value="DELIVERY_STAFF">Delivery Staff</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-brand-chocolate block mb-1">
                    Assigned Branch {form.role === 'ADMIN' ? '(Optional)' : '*'}
                  </label>
                  <select
                    value={form.branchCode}
                    onChange={(e) => setForm({ ...form, branchCode: e.target.value })}
                    required={form.role === 'BRANCH_MANAGER' || form.role === 'BRANCH_STAFF'}
                    className="w-full px-3 py-2.5 rounded-xl border border-brand-chocolate/20 text-xs font-bold text-brand-chocolate bg-white"
                  >
                    {form.role === 'ADMIN' && <option value="">All Branches (Central)</option>}
                    {branches.map((b) => (
                      <option key={b.branchCode} value={b.branchCode}>
                        {b.shortName} ({b.branchCode})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-brand-chocolate block mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Enter full name"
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
                    placeholder="Enter email address"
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
                    placeholder="Enter mobile number"
                    className="w-full px-3 py-2.5 rounded-xl border border-brand-chocolate/20 text-xs text-brand-chocolate"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-brand-chocolate block mb-1">
                  {editingAdmin ? 'New Password (leave blank to keep existing)' : 'Login Password *'}
                </label>
                <div className="relative">
                  <input
                    type={showFormPassword ? 'text' : 'password'}
                    required={!editingAdmin}
                    minLength={form.password ? 6 : undefined}
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    placeholder={editingAdmin ? 'Optional: enter new password' : 'Enter login password (min. 6 chars)'}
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

              {/* Granular Permissions */}
              <div className="space-y-2 pt-1">
                <label className="text-xs font-bold text-brand-chocolate block">
                  Permissions Granted
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {PERMISSION_OPTIONS.map((perm) => {
                    const checked = form.permissions.includes(perm.key);
                    return (
                      <label
                        key={perm.key}
                        className={`p-2.5 rounded-xl border text-[11px] flex items-start gap-2 cursor-pointer transition-colors ${
                          checked
                            ? 'bg-brand-peach/45 border-brand-chocolate/25 text-brand-chocolate'
                            : 'bg-brand-cream/25 border-brand-chocolate/10 text-brand-chocolate/70'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => togglePermission(perm.key)}
                          className="accent-brand-chocolate mt-0.5 shrink-0"
                        />
                        <div>
                          <span className="font-bold block">{perm.label}</span>
                          <span className="text-[10px] opacity-75">{perm.description}</span>
                        </div>
                      </label>
                    );
                  })}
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
                  <span>Active (Can sign in immediately)</span>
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
                  {saving ? 'Saving...' : editingAdmin ? 'Save Changes' : 'Assign Role & Permissions'}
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
              This will revoke admin access for <strong>{deleteTarget.email}</strong>.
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
