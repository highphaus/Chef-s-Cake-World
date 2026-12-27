'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  ShoppingBag,
  Cake,
  Store,
  Users,
  Sparkles,
  LogOut,
  ExternalLink,
  ShieldCheck,
  Building2,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || '/admin';
  const { user, isSuperAdmin, isMainAdmin, isStoreManager, logout } = useAuth();

  const navItems = isStoreManager
    ? [
        {
          label: 'My Store Panel',
          href: user?.branchCode ? `/admin/store/${user.branchCode}` : '/admin/store',
          icon: Store,
          match: (p: string) => p.startsWith('/admin/store'),
        },
        {
          label: 'Orders',
          href: '/admin/orders',
          icon: ShoppingBag,
          match: (p: string) => p.startsWith('/admin/orders'),
        },
        {
          label: 'Custom Cakes',
          href: '/admin/custom-cakes',
          icon: Sparkles,
          match: (p: string) => p.startsWith('/admin/custom-cakes'),
        },
      ]
    : [
        {
          label: 'Overview',
          href: '/admin',
          icon: LayoutDashboard,
          match: (p: string) => p === '/admin',
        },
        {
          label: 'Orders',
          href: '/admin/orders',
          icon: ShoppingBag,
          match: (p: string) => p.startsWith('/admin/orders'),
        },
        {
          label: 'Custom Cakes',
          href: '/admin/custom-cakes',
          icon: Sparkles,
          match: (p: string) => p.startsWith('/admin/custom-cakes'),
        },
        {
          label: 'Products',
          href: '/admin/products',
          icon: Cake,
          match: (p: string) => p.startsWith('/admin/products'),
        },
        {
          label: 'Branches',
          href: '/admin/branches',
          icon: Building2,
          match: (p: string) => p.startsWith('/admin/branches'),
        },
        {
          label: 'Store Panels',
          href: '/admin/store',
          icon: Store,
          match: (p: string) => p === '/admin/store' || p.startsWith('/admin/store/'),
        },
        ...(isMainAdmin
          ? [
              {
                label: 'Admins & Roles',
                href: '/admin/store-admins',
                icon: Users,
                match: (p: string) => p.startsWith('/admin/store-admins'),
              },
            ]
          : []),
      ];

  return (
    <div className="min-h-screen bg-[#FAF6F0]/65">
      {/* Unified Admin Command Bar */}
      {user && (
        <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-brand-chocolate/12 shadow-2xs">
          <div className="max-w-7xl mx-auto px-3 xs:px-4 sm:px-6 lg:px-8">
            <div className="py-2.5 flex flex-wrap items-center justify-between gap-2.5">
              {/* Identity Pill */}
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-brand-chocolate text-brand-gold flex items-center justify-center shrink-0 shadow-xs">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="font-heading text-xs sm:text-sm font-extrabold text-brand-chocolate truncate">
                      Admin Workspace
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-wider shrink-0 ${
                        isSuperAdmin
                          ? 'bg-brand-chocolate text-brand-gold'
                          : 'bg-brand-peach text-brand-chocolate'
                      }`}
                    >
                      {user.role}
                    </span>
                  </div>
                  <p className="text-[10px] text-brand-chocolate/65 truncate">
                    {user.name} {user.email ? `• ${user.email}` : ''}
                  </p>
                </div>
              </div>

              {/* Right Utility Actions */}
              <div className="flex items-center gap-1.5 shrink-0">
                <Link
                  href="/"
                  className="px-2.5 py-1.5 rounded-lg bg-brand-cream hover:bg-brand-peach text-brand-chocolate text-[11px] font-bold inline-flex items-center gap-1 transition-colors"
                >
                  <ExternalLink className="w-3 h-3" />
                  <span className="hidden xs:inline">Storefront</span>
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  className="px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white border border-rose-200 text-[11px] font-bold inline-flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <LogOut className="w-3 h-3" />
                  <span>Logout</span>
                </button>
              </div>
            </div>

            {/* Sub-Navigation Pills */}
            <nav
              aria-label="Admin sections"
              className="flex items-center gap-1.5 overflow-x-auto pb-2.5 pt-0.5 no-scrollbar"
            >
              {navItems.map((item) => {
                const active = item.match(pathname);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap transition-all shrink-0 ${
                      active
                        ? 'bg-brand-chocolate text-brand-gold shadow-xs'
                        : 'bg-brand-cream/65 text-brand-chocolate/80 hover:bg-brand-peach/70 hover:text-brand-chocolate'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>
      )}

      {children}
    </div>
  );
}
