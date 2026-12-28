'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  User,
  ShoppingBag,
  LogOut,
  MapPin,
  Clock,
  ShieldCheck,
  ChevronRight,
  ExternalLink,
  Cake,
  Plus,
  Pencil,
  Trash2,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { isCustomCakeItem } from '@/lib/customCakeConfig';
import { useSavedAddresses } from '@/hooks/useSavedAddresses';
import { SavedAddressItem } from '@/lib/savedAddresses';

export default function AccountPage() {
  const router = useRouter();
  const { user, logout, loading: authLoading, isAdmin } = useAuth();
  const {
    addresses: savedAddresses,
    saveAddress,
    setDefaultAddress,
    deleteAddress,
  } = useSavedAddresses(user);
  const [orders, setOrders] = useState<any[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [showAddrForm, setShowAddrForm] = useState(false);
  const [editingAddrId, setEditingAddrId] = useState('');
  const [addrLabel, setAddrLabel] = useState<'Home' | 'Work' | 'Other'>('Home');
  const [addrFullName, setAddrFullName] = useState('');
  const [addrPhone, setAddrPhone] = useState('');
  const [addrHouse, setAddrHouse] = useState('');
  const [addrStreet, setAddrStreet] = useState('');
  const [addrArea, setAddrArea] = useState('');
  const [addrCity, setAddrCity] = useState('');
  const [addrPincode, setAddrPincode] = useState('');
  const [addrLandmark, setAddrLandmark] = useState('');
  const [addrIsDefault, setAddrIsDefault] = useState(true);
  const [addrNotice, setAddrNotice] = useState('');

  const resetAddrForm = () => {
    setEditingAddrId('');
    setAddrLabel('Home');
    setAddrFullName(user?.name || '');
    setAddrPhone(user?.phone || '');
    setAddrHouse('');
    setAddrStreet('');
    setAddrArea('');
    setAddrCity('');
    setAddrPincode('');
    setAddrLandmark('');
    setAddrIsDefault(savedAddresses.length === 0);
  };

  const handleSaveAddr = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addrHouse.trim() || !addrStreet.trim() || addrPincode.replace(/\D/g, '').length !== 6) {
      setAddrNotice('Please enter House/Flat, Street/Road, and a valid 6-digit PIN code.');
      return;
    }
    await saveAddress({
      ...(editingAddrId ? { id: editingAddrId } : {}),
      label: addrLabel,
      fullName: addrFullName.trim() || user?.name || '',
      phone: addrPhone.trim() || user?.phone || '',
      house: addrHouse.trim(),
      street: addrStreet.trim(),
      area: addrArea.trim(),
      city: addrCity.trim(),
      pincode: addrPincode.replace(/\D/g, ''),
      landmark: addrLandmark.trim(),
      isDefault: addrIsDefault || savedAddresses.length === 0,
    });
    setShowAddrForm(false);
    resetAddrForm();
    setAddrNotice('Delivery address saved successfully!');
  };

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }

    const fetchOrders = async () => {
      try {
        setLoadingOrders(true);
        const res = await api.getMyOrders();
        if (res.success && res.orders) {
          setOrders(res.orders);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingOrders(false);
      }
    };

    if (user) {
      fetchOrders();
    }
  }, [user, authLoading, router]);

  if (authLoading || !user) {
    return (
      <div className="py-24 text-center">
        <div className="w-10 h-10 border-4 border-brand-caramel border-t-transparent rounded-full animate-spin mx-auto" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-3 xs:px-4 sm:px-6 lg:px-8 py-6 sm:py-12 space-y-7 sm:space-y-10">
      {/* Profile Header */}
      <div className="bg-white rounded-2xl sm:rounded-3xl p-4 xs:p-5 sm:p-8 border border-brand-chocolate/10 shadow-cake-soft flex flex-col sm:flex-row items-center justify-between gap-4 sm:gap-6">
        <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4 text-center sm:text-left">
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-brand-peach flex items-center justify-center text-brand-chocolate font-bold text-xl sm:text-2xl font-heading shrink-0">
            {user.name.charAt(0)}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 justify-center sm:justify-start">
              <h1 className="font-heading text-[clamp(1.25rem,3vw,1.625rem)] leading-tight text-brand-chocolate">{user.name}</h1>
              {isAdmin && (
                <span className="px-2 py-0.5 rounded bg-brand-chocolate text-brand-gold text-[10px] font-bold uppercase">
                  {user.role}
                </span>
              )}
            </div>
            <p className="text-xs text-brand-chocolate/70 mt-0.5 break-all sm:break-normal">
              {user.email} &bull; {user.phone}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
          {isAdmin && (
            <Link
              href={user.branchCode ? `/admin/store/${user.branchCode}` : '/admin'}
              className="px-4 py-2 rounded-xl bg-brand-chocolate text-brand-gold text-xs font-bold hover:bg-brand-caramel hover:text-white transition-all flex items-center gap-1.5 shadow-sm"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{user.branchCode ? 'Store Admin Panel' : 'Main Admin Panel'}</span>
            </Link>
          )}

          <button
            onClick={logout}
            className="px-4 py-2 rounded-xl border border-brand-chocolate/20 text-brand-chocolate text-xs font-bold hover:bg-red-50 hover:text-red-700 transition-colors flex items-center gap-1.5"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Saved Delivery Addresses Section (Amazon-Style Default Address) */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-brand-caramel" />
            <h2 className="font-heading text-[clamp(1.1875rem,2.8vw,1.5rem)] leading-tight text-brand-chocolate">
              Saved Delivery Addresses ({savedAddresses.length})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              if (showAddrForm) {
                setShowAddrForm(false);
                resetAddrForm();
              } else {
                resetAddrForm();
                setShowAddrForm(true);
              }
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand-chocolate text-brand-gold text-xs font-bold hover:bg-brand-caramel hover:text-white transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{showAddrForm ? 'Cancel' : 'Add New Address'}</span>
          </button>
        </div>

        {addrNotice && (
          <p className="text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3.5 py-2 rounded-xl flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{addrNotice}</span>
          </p>
        )}

        {showAddrForm && (
          <form
            onSubmit={handleSaveAddr}
            className="bg-white rounded-2xl p-5 border border-brand-chocolate/15 shadow-cake-soft space-y-3 text-xs"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-heading text-sm font-bold text-brand-chocolate">
                {editingAddrId ? 'Edit Saved Address' : 'Add Delivery Address'}
              </h3>
              <div className="flex items-center gap-1.5">
                {(['Home', 'Work', 'Other'] as const).map((lbl) => (
                  <button
                    key={lbl}
                    type="button"
                    onClick={() => setAddrLabel(lbl)}
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold border cursor-pointer ${
                      addrLabel === lbl
                        ? 'bg-brand-chocolate text-brand-gold border-brand-chocolate'
                        : 'bg-brand-cream text-brand-chocolate border-brand-chocolate/20'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                placeholder="Recipient Full Name *"
                value={addrFullName}
                onChange={(e) => setAddrFullName(e.target.value)}
                className="px-3 py-2 rounded-xl border border-brand-chocolate/20 text-brand-chocolate"
              />
              <input
                type="tel"
                placeholder="Phone Number *"
                value={addrPhone}
                onChange={(e) => setAddrPhone(e.target.value)}
                className="px-3 py-2 rounded-xl border border-brand-chocolate/20 text-brand-chocolate"
              />
              <input
                type="text"
                required
                maxLength={6}
                placeholder="6-Digit PIN Code *"
                value={addrPincode}
                onChange={(e) => setAddrPincode(e.target.value.replace(/\D/g, ''))}
                className="px-3 py-2 rounded-xl border border-brand-chocolate/20 font-bold text-brand-chocolate"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <input
                type="text"
                required
                placeholder="House / Flat / Building *"
                value={addrHouse}
                onChange={(e) => setAddrHouse(e.target.value)}
                className="px-3 py-2 rounded-xl border border-brand-chocolate/20 text-brand-chocolate"
              />
              <input
                type="text"
                required
                placeholder="Street / Road *"
                value={addrStreet}
                onChange={(e) => setAddrStreet(e.target.value)}
                className="px-3 py-2 rounded-xl border border-brand-chocolate/20 text-brand-chocolate"
              />
              <input
                type="text"
                placeholder="Area / City"
                value={addrArea}
                onChange={(e) => setAddrArea(e.target.value)}
                className="px-3 py-2 rounded-xl border border-brand-chocolate/20 text-brand-chocolate"
              />
              <input
                type="text"
                placeholder="Landmark (Optional)"
                value={addrLandmark}
                onChange={(e) => setAddrLandmark(e.target.value)}
                className="px-3 py-2 rounded-xl border border-brand-chocolate/20 text-brand-chocolate"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <label className="inline-flex items-center gap-1.5 font-semibold text-brand-chocolate cursor-pointer">
                <input
                  type="checkbox"
                  checked={addrIsDefault}
                  onChange={(e) => setAddrIsDefault(e.target.checked)}
                  className="w-4 h-4 accent-brand-chocolate"
                />
                <span>Make this my default delivery address</span>
              </label>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-brand-chocolate hover:bg-brand-caramel text-brand-gold hover:text-white font-bold cursor-pointer"
              >
                {editingAddrId ? 'Update Address' : 'Save Address'}
              </button>
            </div>
          </form>
        )}

        {savedAddresses.length === 0 ? (
          <div className="bg-white rounded-2xl p-5 border border-brand-chocolate/10 text-xs text-brand-chocolate/70">
            No saved addresses yet. Add your delivery address once and it will auto-fill at checkout on every future cake order.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {savedAddresses.map((addr: SavedAddressItem) => (
              <div
                key={addr.id}
                className={`bg-white rounded-2xl p-4 border-2 text-xs space-y-2 ${
                  addr.isDefault ? 'border-brand-chocolate shadow-2xs' : 'border-brand-chocolate/10'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-brand-cream border border-brand-chocolate/15 text-[10px] font-extrabold uppercase text-brand-chocolate">
                      {addr.label}
                    </span>
                    <span className="font-bold text-brand-chocolate">{addr.fullName}</span>
                    {addr.isDefault && (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 text-[10px] font-extrabold">
                        Default
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5">
                    {!addr.isDefault && (
                      <button
                        type="button"
                        onClick={() => {
                          setDefaultAddress(addr.id);
                          setAddrNotice('Default address updated!');
                        }}
                        className="text-[10px] font-bold px-2 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 cursor-pointer"
                      >
                        Set Default
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setEditingAddrId(addr.id);
                        setAddrLabel(
                          addr.label === 'Work' || addr.label === 'Other' ? addr.label : 'Home'
                        );
                        setAddrFullName(addr.fullName);
                        setAddrPhone(addr.phone);
                        setAddrHouse(addr.house);
                        setAddrStreet(addr.street);
                        setAddrArea(addr.area);
                        setAddrCity(addr.city);
                        setAddrPincode(addr.pincode);
                        setAddrLandmark(addr.landmark);
                        setAddrIsDefault(addr.isDefault);
                        setShowAddrForm(true);
                      }}
                      className="p-1.5 rounded-lg bg-brand-cream text-brand-chocolate hover:bg-brand-peach cursor-pointer"
                      aria-label="Edit address"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteAddress(addr.id)}
                      className="p-1.5 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 cursor-pointer"
                      aria-label="Delete address"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <p className="text-brand-chocolate/80 leading-relaxed">
                  {[addr.house, addr.street, addr.area, addr.city].filter(Boolean).join(', ')} -{' '}
                  <strong>PIN {addr.pincode}</strong>
                  {addr.landmark ? ` (Near ${addr.landmark})` : ''}
                </p>
                {addr.phone && <p className="text-brand-chocolate/65">Phone: {addr.phone}</p>}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Orders List Section */}
      <div className="space-y-5 sm:space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-brand-caramel" />
            <h2 className="font-heading text-[clamp(1.1875rem,2.8vw,1.5rem)] leading-tight text-brand-chocolate">Your Celebration Orders</h2>
          </div>
          <Link href="/cakes" className="text-xs font-bold text-brand-caramel hover:underline">
            Order More Cakes &rarr;
          </Link>
        </div>

        {loadingOrders ? (
          <div className="py-12 text-center text-xs text-brand-chocolate/60">
            Loading order history...
          </div>
        ) : orders.length === 0 ? (
          <div className="bg-white rounded-3xl p-10 border border-brand-chocolate/10 text-center space-y-3">
            <Cake className="w-10 h-10 text-brand-caramel/50 mx-auto" />
            <h3 className="font-heading text-lg text-brand-chocolate">No Past Orders Found</h3>
            <p className="text-xs text-brand-chocolate/70 max-w-sm mx-auto">
              You haven&apos;t ordered any celebration cakes yet. Explore our freshly baked creations today!
            </p>
            <Link
              href="/cakes"
              className="inline-block mt-2 px-6 py-2 rounded-xl bg-brand-chocolate text-brand-gold text-xs font-bold"
            >
              Explore Cakes
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((ord) => (
              <div
                key={ord._id}
                className="bg-white rounded-2xl p-5 border border-brand-chocolate/10 shadow-cake-soft flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-heading text-base text-brand-chocolate">{ord.orderNumber}</span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                        ord.orderStatus === 'Delivered'
                          ? 'bg-brand-peach text-brand-chocolate border border-brand-gold/40'
                          : ord.orderStatus === 'Cancelled'
                          ? 'bg-brand-cream text-brand-chocolate/70 border border-brand-chocolate/20'
                          : 'bg-brand-caramel/15 text-brand-caramel border border-brand-caramel/30'
                      }`}
                    >
                      {ord.orderStatus}
                    </span>
                  </div>
                  <p className="text-xs text-brand-chocolate/70">
                    Scheduled for: <strong>{ord.deliveryDate} ({ord.deliverySlot})</strong>
                  </p>
                  <p className="text-xs text-brand-chocolate/60">
                    Fulfilling Kitchen: {ord.branch?.branchName} &bull; {ord.items?.length || 0} items
                  </p>
                </div>

                <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end border-t sm:border-t-0 pt-2 sm:pt-0">
                  <span className="font-heading text-lg font-bold text-brand-chocolate">
                    {Array.isArray(ord.items) &&
                    ord.items.length > 0 &&
                    ord.items.every(isCustomCakeItem) &&
                    Number(ord.totalAmount || 0) <= 0
                      ? 'Pending Chef Quote'
                      : `₹${ord.totalAmount}`}
                  </span>
                  <Link
                    href={`/order-confirmation/${ord.orderNumber}`}
                    className="flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-lg bg-brand-cream hover:bg-brand-peach text-brand-chocolate transition-colors"
                  >
                    <span>Track Timeline</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

