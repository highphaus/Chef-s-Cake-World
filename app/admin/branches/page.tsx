'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Store,
  Plus,
  Pencil,
  Trash2,
  MapPin,
  Phone,
  Clock,
  CheckCircle2,
  X,
  Search,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useBranch } from '@/context/BranchContext';
import { BranchItem } from '@/lib/branchesData';

const SHOP_IMAGE_PRESETS = [
  { label: 'Default Kitchen', path: '/Branches/Ambalathinkara.webp' },
  { label: 'Alamcode', path: '/Branches/Alamcode.webp' },
  { label: 'Ambalathinkara', path: '/Branches/Ambalathinkara.webp' },
  { label: 'Mannanthala', path: '/Branches/Mannanthala.webp' },
  { label: 'Kumarapuram', path: '/Branches/kumarapuram.webp' },
  { label: 'Ulloor', path: '/Branches/Ulloor.webp' },
  { label: 'Vattappara', path: '/Branches/Vattapaara.webp' },
  { label: 'Vetturoad', path: '/Branches/Vetturoad.webp' },
  { label: 'Keezhthonnakkal', path: '/Branches/Keezhthonnakkal.webp' },
];

interface ShopFormState {
  branchCode: string;
  name: string;
  shortName: string;
  city: string;
  address: string;
  landmark: string;
  phone: string;
  email: string;
  openingHours: string;
  defaultDeliveryFee: string;
  serviceablePincodesText: string;
  image: string;
  imageZoomOut: boolean;
}

const EMPTY_FORM: ShopFormState = {
  branchCode: '',
  name: '',
  shortName: '',
  city: '',
  address: '',
  landmark: '',
  phone: '+91 ',
  email: '',
  openingHours: '09:00 AM - 10:30 PM',
  defaultDeliveryFee: '40',
  serviceablePincodesText: '',
  image: '/Branches/Ambalathinkara.webp',
  imageZoomOut: false,
};

export default function AdminBranchesPage() {
  const router = useRouter();
  const { isAdmin, loading: authLoading } = useAuth();
  const { branches, addBranch, updateBranch, deleteBranch } = useBranch();

  const [searchQuery, setSearchQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingBranchCode, setEditingBranchCode] = useState<string | null>(null);
  const [form, setForm] = useState<ShopFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState<BranchItem | null>(null);

  useEffect(() => {
    if (!authLoading && !isAdmin) {
      router.push('/login');
    }
  }, [isAdmin, authLoading, router]);

  const openAddModal = () => {
    const nextNum = String(branches.length + 1).padStart(2, '0');
    setEditingBranchCode(null);
    setForm({
      ...EMPTY_FORM,
      branchCode: `CCW-KL-${nextNum}`,
    });
    setModalOpen(true);
  };

  const openEditModal = (branch: BranchItem) => {
    setEditingBranchCode(branch.branchCode);
    setForm({
      branchCode: branch.branchCode,
      name: branch.name,
      shortName: branch.shortName,
      city: branch.city || '',
      address: branch.address || '',
      landmark: branch.landmark || '',
      phone: branch.phone || '',
      email: branch.email || '',
      openingHours: branch.openingHours || '09:00 AM - 10:30 PM',
      defaultDeliveryFee: String(branch.defaultDeliveryFee ?? 40),
      serviceablePincodesText: (branch.serviceablePincodes || []).join(', '),
      image: branch.image || '/Branches/Ambalathinkara.webp',
      imageZoomOut: Boolean(branch.imageZoomOut),
    });
    setModalOpen(true);
  };

  const handleSaveShop = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback('');

    const parsedPins = Array.from(
      new Set(
        form.serviceablePincodesText
          .split(/[\s,;]+/)
          .map((p) => p.replace(/\D/g, '').trim())
          .filter((p) => p.length === 6)
      )
    );

    const payload: Partial<BranchItem> = {
      branchCode: form.branchCode.toUpperCase().trim(),
      name: form.name.trim() || `Chef's Cake World, ${form.shortName.trim() || form.city.trim()}`,
      shortName: form.shortName.trim() || form.city.trim(),
      city: form.city.trim() || form.shortName.trim(),
      address: form.address.trim(),
      landmark: form.landmark.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      openingHours: form.openingHours.trim() || '09:00 AM - 10:30 PM',
      defaultDeliveryFee: Number(form.defaultDeliveryFee) || 40,
      serviceablePincodes: parsedPins,
      image: form.image.trim() || '/Branches/Ambalathinkara.webp',
      imageZoomOut: form.imageZoomOut,
    };

    try {
      if (editingBranchCode) {
        await updateBranch(editingBranchCode, payload);
        setFeedback(`Updated shop "${payload.shortName}" (${payload.serviceablePincodes?.length || 0} PIN codes saved).`);
      } else {
        const created = await addBranch(payload);
        setFeedback(`Added new shop "${created.shortName}" (${created.branchCode}) with ${parsedPins.length} delivery PIN codes.`);
      }
      setModalOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteConfirm) return;
    await deleteBranch(deleteConfirm.branchCode);
    setFeedback(`Removed shop "${deleteConfirm.shortName}" (${deleteConfirm.branchCode}).`);
    setDeleteConfirm(null);
  };

  const filteredBranches = branches.filter((b) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      b.name.toLowerCase().includes(q) ||
      b.shortName.toLowerCase().includes(q) ||
      b.branchCode.toLowerCase().includes(q) ||
      b.city.toLowerCase().includes(q) ||
      b.serviceablePincodes.some((pin) => pin.includes(q))
    );
  });

  if (authLoading || !isAdmin) {
    return (
      <div className="py-24 text-center space-y-3">
        <div className="w-10 h-10 border-4 border-brand-caramel border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs font-semibold text-brand-chocolate">Checking admin permissions...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-3 xs:px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6 sm:space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-brand-chocolate/10">
        <div>
          <div className="flex items-center gap-2">
            <Store className="w-5 h-5 sm:w-6 sm:h-6 text-brand-caramel shrink-0" />
            <h1 className="font-heading text-[clamp(1.25rem,3.2vw,1.875rem)] leading-tight text-brand-chocolate">
              Shops &amp; PIN Code Delivery Manager ({branches.length})
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-brand-chocolate/70 mt-1">
            Add, edit, or delete shops and assign delivery PIN codes so customers automatically order from their nearest branch.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={openAddModal}
            className="px-4 py-2.5 rounded-xl bg-brand-chocolate text-brand-gold text-xs font-bold hover:bg-brand-caramel hover:text-white transition-all shadow-sm flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Shop</span>
          </button>
          <Link
            href="/admin/store-admins"
            className="px-3.5 py-2.5 rounded-xl bg-brand-caramel text-white text-xs font-bold hover:bg-brand-chocolate hover:text-brand-gold transition-colors"
          >
            Assign Store Admins
          </Link>
          <Link
            href="/admin/products"
            className="px-3.5 py-2.5 rounded-xl bg-brand-peach text-brand-chocolate border border-brand-chocolate/15 text-xs font-bold hover:bg-brand-peach/70"
          >
            Manage Cakes &amp; Pastries
          </Link>
          <Link
            href="/admin"
            className="px-3.5 py-2.5 rounded-xl bg-white border border-brand-chocolate/20 text-brand-chocolate text-xs font-bold hover:bg-brand-cream"
          >
            &larr; Dashboard
          </Link>
        </div>
      </div>

      {feedback && (
        <div className="p-3.5 sm:p-4 rounded-2xl bg-brand-peach text-brand-chocolate border border-brand-chocolate/15 text-xs sm:text-sm font-semibold flex items-center justify-between gap-2">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-brand-caramel shrink-0" />
            <span>{feedback}</span>
          </span>
          <button
            type="button"
            onClick={() => setFeedback('')}
            className="text-brand-chocolate/60 hover:text-brand-chocolate cursor-pointer"
            aria-label="Dismiss notification"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Search Bar */}
      <div className="bg-white rounded-2xl p-3.5 sm:p-4 border border-brand-chocolate/10 shadow-cake-soft flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 sm:max-w-md">
          <Search className="w-4 h-4 text-brand-chocolate/50 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search shops by name, city, code, or PIN code (e.g. 695101)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-xl text-xs sm:text-sm border border-brand-chocolate/20 text-brand-chocolate focus:outline-none focus:ring-1 focus:ring-brand-caramel"
          />
        </div>
        <span className="text-xs font-semibold text-brand-chocolate/70">
          Showing <strong>{filteredBranches.length}</strong> of {branches.length} active shops
        </span>
      </div>

      {/* Shops Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {filteredBranches.map((branch) => (
          <div
            key={branch.branchCode}
            className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-5 border border-brand-chocolate/10 shadow-cake-soft flex flex-col justify-between gap-4"
          >
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <div className="w-16 h-16 rounded-xl overflow-hidden bg-brand-cream border border-brand-chocolate/10 shrink-0">
                  <img
                    src={branch.image || '/Branches/Ambalathinkara.webp'}
                    alt={branch.shortName}
                    className={`w-full h-full ${branch.imageZoomOut ? 'object-contain bg-brand-chocolate/10' : 'object-cover'}`}
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2 py-0.5 rounded bg-brand-chocolate text-brand-gold text-[10px] font-bold uppercase">
                      {branch.branchCode}
                    </span>
                    <span className="text-[11px] font-bold text-brand-caramel">
                      Fee: ₹{branch.defaultDeliveryFee ?? 40}
                    </span>
                  </div>
                  <h3 className="font-heading text-base sm:text-lg font-bold text-brand-chocolate truncate mt-1">
                    {branch.shortName}
                  </h3>
                  <p className="text-[11px] text-brand-chocolate/65 truncate">{branch.city}</p>
                </div>
              </div>

              <div className="space-y-1.5 text-xs text-brand-chocolate/80">
                <p className="flex items-start gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-brand-caramel shrink-0 mt-0.5" />
                  <span className="line-clamp-2">{branch.address}</span>
                </p>
                <p className="flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-brand-caramel shrink-0" />
                  <span>{branch.phone}</span>
                </p>
                <p className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-brand-caramel shrink-0" />
                  <span>{branch.openingHours}</span>
                </p>
              </div>

              <div className="pt-2.5 border-t border-brand-chocolate/10">
                <span className="text-[10px] font-bold uppercase tracking-wider text-brand-chocolate/60 block mb-1.5">
                  Serviceable PIN Codes ({branch.serviceablePincodes.length})
                </span>
                <div className="flex flex-wrap gap-1">
                  {branch.serviceablePincodes.length > 0 ? (
                    branch.serviceablePincodes.map((pin) => (
                      <span
                        key={pin}
                        className="px-2 py-0.5 rounded-md bg-brand-cream text-brand-chocolate text-[11px] font-semibold border border-brand-chocolate/10"
                      >
                        {pin}
                      </span>
                    ))
                  ) : (
                    <span className="text-[11px] text-brand-chocolate/50">No PIN codes added yet</span>
                  )}
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-brand-chocolate/10 flex flex-wrap items-center gap-2">
              <Link
                href={`/admin/store/${branch.branchCode}`}
                className="py-2 px-3 rounded-xl bg-brand-chocolate hover:bg-brand-caramel text-brand-gold hover:text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
              >
                <Store className="w-3.5 h-3.5" />
                <span>Store Panel</span>
              </Link>
              <button
                type="button"
                onClick={() => openEditModal(branch)}
                className="flex-1 py-2 px-3 rounded-xl bg-brand-cream hover:bg-brand-peach text-brand-chocolate font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5 text-brand-caramel" />
                <span>Edit</span>
              </button>
              <button
                type="button"
                onClick={() => setDeleteConfirm(branch)}
                className="py-2 px-3 rounded-xl bg-red-50 hover:bg-red-600 text-red-700 hover:text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                aria-label={`Delete ${branch.shortName}`}
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add / Edit Shop Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-[110] bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl max-h-[90dvh] bg-white rounded-2xl sm:rounded-3xl shadow-2xl border border-brand-chocolate/15 flex flex-col overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-brand-chocolate/10 flex items-center justify-between bg-brand-cream/40 shrink-0">
              <h2 className="font-heading text-lg font-bold text-brand-chocolate">
                {editingBranchCode ? `Edit Shop (${editingBranchCode})` : 'Add New Cake Shop'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-full hover:bg-brand-peach text-brand-chocolate cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveShop} className="p-5 overflow-y-auto space-y-4 text-xs sm:text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-brand-chocolate block mb-1">Shop Code *</label>
                  <input
                    type="text"
                    required
                    value={form.branchCode}
                    disabled={Boolean(editingBranchCode)}
                    onChange={(e) => setForm({ ...form, branchCode: e.target.value.toUpperCase() })}
                    placeholder="e.g. CCW-KL-10"
                    className="w-full px-3 py-2 rounded-xl border border-brand-chocolate/20 text-xs font-bold uppercase text-brand-chocolate disabled:bg-brand-cream/50"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-brand-chocolate block mb-1">Short Shop Name *</label>
                  <input
                    type="text"
                    required
                    value={form.shortName}
                    onChange={(e) => setForm({ ...form, shortName: e.target.value })}
                    placeholder="e.g. Sreekaryam"
                    className="w-full px-3 py-2 rounded-xl border border-brand-chocolate/20 text-xs text-brand-chocolate"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-brand-chocolate block mb-1">Full Display Title</label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Chef's Cake World, Sreekaryam"
                    className="w-full px-3 py-2 rounded-xl border border-brand-chocolate/20 text-xs text-brand-chocolate"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-brand-chocolate block mb-1">City / Town *</label>
                  <input
                    type="text"
                    required
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    placeholder="e.g. Thiruvananthapuram"
                    className="w-full px-3 py-2 rounded-xl border border-brand-chocolate/20 text-xs text-brand-chocolate"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-brand-chocolate block mb-1">Shop Full Address *</label>
                <input
                  type="text"
                  required
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  placeholder="Full street address with PIN code"
                  className="w-full px-3 py-2 rounded-xl border border-brand-chocolate/20 text-xs text-brand-chocolate"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-brand-chocolate block mb-1">
                  Delivery PIN Codes (6-digit, comma separated) *
                </label>
                <textarea
                  rows={2}
                  required
                  value={form.serviceablePincodesText}
                  onChange={(e) => setForm({ ...form, serviceablePincodesText: e.target.value })}
                  placeholder="e.g. 695017, 695011, 695581"
                  className="w-full px-3 py-2 rounded-xl border border-brand-chocolate/20 text-xs font-semibold text-brand-chocolate"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-bold text-brand-chocolate block mb-1">Phone *</label>
                  <input
                    type="text"
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-brand-chocolate/20 text-xs text-brand-chocolate"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-brand-chocolate block mb-1">Opening Hours</label>
                  <input
                    type="text"
                    value={form.openingHours}
                    onChange={(e) => setForm({ ...form, openingHours: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-brand-chocolate/20 text-xs text-brand-chocolate"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-brand-chocolate block mb-1">Delivery Fee (₹)</label>
                  <input
                    type="number"
                    min={0}
                    value={form.defaultDeliveryFee}
                    onChange={(e) => setForm({ ...form, defaultDeliveryFee: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-brand-chocolate/20 text-xs text-brand-chocolate"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-brand-chocolate block mb-1">Shop Photo Preset</label>
                  <select
                    value={SHOP_IMAGE_PRESETS.some((p) => p.path === form.image) ? form.image : ''}
                    onChange={(e) => {
                      if (e.target.value) setForm({ ...form, image: e.target.value });
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-brand-chocolate/20 text-xs text-brand-chocolate bg-white"
                  >
                    <option value="">Custom path</option>
                    {SHOP_IMAGE_PRESETS.map((preset) => (
                      <option key={preset.path} value={preset.path}>
                        {preset.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-brand-chocolate block mb-1">Photo URL / Path</label>
                  <input
                    type="text"
                    value={form.image}
                    onChange={(e) => setForm({ ...form, image: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-brand-chocolate/20 text-xs text-brand-chocolate"
                  />
                </div>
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
                  className="px-5 py-2 rounded-xl bg-brand-chocolate text-brand-gold text-xs font-bold hover:bg-brand-caramel hover:text-white transition-all cursor-pointer disabled:opacity-50"
                >
                  {saving ? 'Saving...' : editingBranchCode ? 'Save Changes' : 'Create Shop'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div
          className="fixed inset-0 z-[110] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setDeleteConfirm(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm bg-white rounded-3xl p-6 shadow-2xl border border-brand-chocolate/15 space-y-4 text-center"
          >
            <div className="w-12 h-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>
            <h3 className="font-heading text-lg font-bold text-brand-chocolate">
              Delete {deleteConfirm.shortName}?
            </h3>
            <p className="text-xs text-brand-chocolate/75 leading-relaxed">
              This will remove <strong>{deleteConfirm.branchCode}</strong> from active shops and customer PIN code delivery lookups.
            </p>
            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 py-2.5 rounded-xl border border-brand-chocolate/20 text-xs font-bold text-brand-chocolate hover:bg-brand-cream cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer"
              >
                Delete Shop
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
