'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  CakeSlice,
  User,
  Search,
  Menu,
  X,
  ShieldCheck,
  Sparkles,
  MapPin,
  LogOut,
  Package,
  Phone,
  Clock,
  Home,
  ShoppingBag,
  Cake
} from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import CartDrawer from '@/components/cart/CartDrawer';

export default function Header() {
  const pathname = usePathname();
  const { cart, itemCount, setIsCartOpen } = useCart();
  const { user, isAdmin, logout } = useAuth();

  const [isMounted, setIsMounted] = useState(false);
  useEffect(() => {
    setIsMounted(true);
  }, []);

  const displayUser = isMounted ? user : null;
  const displayIsAdmin = isMounted ? isAdmin : false;
  const displayItemCount = isMounted ? itemCount : 0;

  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isEgglessActive, setIsEgglessActive] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setIsEgglessActive(pathname === '/cakes' && window.location.search.includes('eggless'));
    }
  }, [pathname]);

  const userRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Scroll detection for sticky elevated shadow
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 15);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (userRef.current && !userRef.current.contains(e.target as Node)) {
        setUserDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Focus search input when opened
  useEffect(() => {
    if (searchOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [searchOpen]);

  // Handle Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        setSearchOpen(false);
        setUserDropdownOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Automatically close menu and dropdowns when route changes
  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
    setUserDropdownOpen(false);
  }, [pathname]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setSearchOpen(false);
      window.location.href = `/cakes?search=${encodeURIComponent(searchQuery.trim())}`;
    }
  };

  const quickSearchTags = [
    'Pastries',
    'Sweets & Desserts',
    'Belgian Truffle',
    'Red Velvet',
    '100% Eggless',
    'Lotus Biscoff',
    'Wedding Cake',
    'Fresh Fruit'
  ];

  const isHomePage = pathname === '/';

  const navLinks = [
    { label: 'Home', href: '/', icon: Home },
    { label: 'Cakes', href: '/cakes', icon: Cake },
    { label: 'Pastries', href: '/pastries', icon: CakeSlice },
    { label: 'Eggless Cakes', href: '/cakes?category=eggless-cakes', isEggless: true },
    { label: 'Customize Cake', href: '/custom-cakes', icon: Sparkles },
    { label: 'Branches', href: '/branches', icon: MapPin },
    { label: 'About', href: '/about' },
    { label: 'Contact', href: '/contact', icon: Phone },
  ];

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-40 w-full max-w-full transition-all duration-300 ${
          menuOpen
            ? 'bg-brand-chocolate text-brand-cream shadow-xl border-b border-brand-caramel/25'
            : 'bg-transparent text-white border-transparent shadow-none pointer-events-auto'
        }`}
      >
        <div className="w-full px-3 sm:px-6 lg:px-8 xl:px-10">
          <div className="flex items-center justify-between h-18 sm:h-20 lg:h-24 xl:h-26 gap-2 sm:gap-6">
            {/* 1. Left Section: Significantly Enlarged Brand Identity Logo */}
            <div className="flex items-center shrink-0">
              <Link href="/" className="flex items-center group shrink-0" title="Chef's Cake World">
                <div className="relative w-20 h-20 sm:w-24 sm:h-24 md:w-28 md:h-28 lg:w-32 lg:h-32 xl:w-36 xl:h-36 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform py-1">
                  <img
                    src="/logo/chefcake.png"
                    alt="Chef's Cake World Logo"
                    className="w-full h-full object-contain drop-shadow-xl"
                  />
                </div>
              </Link>
            </div>

            {/* 2. Center Section: Navigation Buttons (Shown only when navbar is open on desktop) */}
            {menuOpen && (
              <nav
                aria-label="Primary Navigation"
                className="hidden lg:flex items-center gap-1.5 xl:gap-2 shrink min-w-0 animate-in fade-in duration-200"
              >
                {navLinks.map((link) => {
                  const active =
                    link.href === '/'
                      ? pathname === '/'
                      : link.isEggless
                      ? isEgglessActive
                      : pathname.startsWith(link.href) && (!link.href.includes('cakes') || !isEgglessActive);
                  const Icon = link.icon;
                  return (
                    <Link
                      key={link.label}
                      href={link.href}
                      onClick={() => setMenuOpen(false)}
                      className={`px-3 xl:px-3.5 py-1.5 rounded-xl text-xs xl:text-[13px] font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 shrink-0 border ${
                        active
                          ? 'bg-brand-gold text-brand-chocolate border-brand-gold font-bold shadow-xs'
                          : 'bg-white/10 text-brand-cream border-brand-caramel/25 hover:bg-brand-caramel hover:text-white'
                      }`}
                    >
                      {link.isEggless ? (
                        <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block shrink-0" />
                      ) : Icon ? (
                        <Icon className="w-3.5 h-3.5" />
                      ) : null}
                      <span>{link.label}</span>
                    </Link>
                  );
                })}
              </nav>
            )}

            {/* 3. Right Section: Search, Cake/Cart, Profile/User, and Menu Toggle */}
            <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
              {/* Search Trigger */}
              <button
                type="button"
                onClick={() => {
                  const willOpen = !searchOpen;
                  setSearchOpen(willOpen);
                  if (willOpen) {
                    setTimeout(() => {
                      searchInputRef.current?.focus();
                    }, 100);
                  }
                }}
                className={`min-w-[40px] min-h-[40px] sm:min-w-[44px] sm:min-h-[44px] p-2 sm:p-2.5 rounded-xl transition-all flex items-center justify-center cursor-pointer border shadow-sm ${
                  menuOpen
                    ? searchOpen
                      ? 'bg-white/20 text-brand-gold border-brand-caramel/40'
                      : 'bg-white/10 text-brand-cream hover:bg-white/20 hover:text-brand-gold border-brand-caramel/20'
                    : 'bg-brand-chocolate/75 backdrop-blur-md text-brand-gold hover:bg-brand-chocolate hover:text-white border-brand-caramel/30'
                }`}
                title="Search celebratory cakes"
                aria-label="Search cakes"
              >
                <Search className="w-4.5 h-4.5 sm:w-5 sm:h-5" />
              </button>

              {/* Bakery Cake Box / Cart Button */}
              <button
                type="button"
                onClick={() => setIsCartOpen(true)}
                className={`relative min-w-[40px] min-h-[40px] sm:min-w-[44px] sm:min-h-[44px] p-2 sm:p-2.5 rounded-xl transition-all group shrink-0 flex items-center justify-center cursor-pointer border shadow-sm ${
                  menuOpen
                    ? 'bg-white/10 text-brand-cream hover:bg-white/20 hover:text-brand-gold border-brand-caramel/20'
                    : 'bg-brand-chocolate/75 backdrop-blur-md text-brand-gold hover:bg-brand-chocolate hover:text-white border-brand-caramel/30'
                }`}
                aria-label={`Cake box containing ${displayItemCount} items`}
                title="View your celebration cake box"
              >
                <CakeSlice className="w-4.5 h-4.5 sm:w-5 sm:h-5 group-hover:scale-110 group-hover:-rotate-12 transition-all duration-200" />
                {displayItemCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-brand-gold text-brand-chocolate font-extrabold text-[9px] min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center shadow-xs leading-none">
                    {displayItemCount > 99 ? '99+' : displayItemCount}
                  </span>
                )}
              </button>

              {/* User / Profile Dropdown */}
              <div ref={userRef} className="relative">
                <button
                  type="button"
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className={`min-w-[40px] min-h-[40px] sm:min-w-[44px] sm:min-h-[44px] p-2 sm:p-2.5 rounded-xl transition-all flex items-center justify-center cursor-pointer border shadow-sm ${
                    menuOpen
                      ? 'bg-white/10 text-brand-cream hover:bg-white/20 hover:text-brand-gold border-brand-caramel/20'
                      : 'bg-brand-chocolate/75 backdrop-blur-md text-brand-gold hover:bg-brand-chocolate hover:text-white border-brand-caramel/30'
                  }`}
                  aria-label="User account"
                  title={displayUser ? displayUser.name : 'Sign In / Account'}
                >
                  <User className="w-4.5 h-4.5 sm:w-5 sm:h-5" />
                </button>

                {userDropdownOpen && (
                  <div className="absolute right-0 top-full mt-2 w-64 bg-white rounded-2xl p-3 border border-brand-chocolate/15 shadow-2xl z-50 space-y-2">
                    {displayUser ? (
                      <>
                        <div className="p-3 rounded-xl bg-brand-cream/40 border border-brand-chocolate/10">
                          <p className="font-bold text-xs text-brand-chocolate truncate">
                            {displayUser.name}
                          </p>
                          <p className="text-[11px] text-brand-chocolate/60 truncate">
                            {displayUser.email}
                          </p>
                          {displayIsAdmin && (
                            <span className="inline-block mt-1 text-[9px] px-2 py-0.5 rounded bg-brand-chocolate text-brand-gold font-bold uppercase">
                              {displayUser.role}
                            </span>
                          )}
                        </div>

                        <div className="space-y-1 text-xs">
                          <Link
                            href="/account"
                            onClick={() => setUserDropdownOpen(false)}
                            className="flex items-center gap-2 px-3 py-2 rounded-lg text-brand-chocolate hover:bg-brand-peach/40 font-semibold"
                          >
                            <Package className="w-4 h-4 text-brand-caramel" />
                            <span>My Orders &amp; Timeline</span>
                          </Link>

                          {displayIsAdmin && (
                            <Link
                              href="/admin"
                              onClick={() => setUserDropdownOpen(false)}
                              className="flex items-center gap-2 px-3 py-2 rounded-lg text-brand-chocolate hover:bg-brand-peach/40 font-semibold"
                            >
                              <ShieldCheck className="w-4 h-4 text-brand-caramel" />
                              <span>Admin Operations</span>
                            </Link>
                          )}

                          <button
                            type="button"
                            onClick={() => {
                              setUserDropdownOpen(false);
                              logout();
                            }}
                            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-brand-chocolate hover:bg-brand-peach/40 font-semibold text-left cursor-pointer"
                          >
                            <LogOut className="w-4 h-4 text-brand-caramel" />
                            <span>Sign Out</span>
                          </button>
                        </div>
                      </>
                    ) : (
                      <div className="p-3 text-center space-y-3">
                        <div className="space-y-1">
                          <h4 className="font-heading text-base text-brand-chocolate">Welcome!</h4>
                          <p className="text-xs text-brand-chocolate/70">
                            Sign in to track orders, save favorites, and enjoy express checkout.
                          </p>
                        </div>
                        <div className="flex flex-col gap-2 pt-1">
                          <Link
                            href="/login"
                            onClick={() => setUserDropdownOpen(false)}
                            className="w-full py-2 rounded-xl bg-brand-chocolate text-brand-gold text-xs font-bold hover:bg-brand-caramel hover:text-white transition-all shadow-xs text-center"
                          >
                            Sign In
                          </Link>
                          <Link
                            href="/signup"
                            onClick={() => setUserDropdownOpen(false)}
                            className="w-full py-2 rounded-xl bg-brand-cream border border-brand-chocolate/20 text-brand-chocolate text-xs font-bold hover:bg-brand-peach/40 transition-all text-center"
                          >
                            Create Account
                          </Link>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Menu / Close Toggle Button */}
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setMenuOpen((prev) => !prev);
                  if (!menuOpen) setSearchOpen(false);
                }}
                className={`min-w-[40px] min-h-[40px] sm:min-w-[44px] sm:min-h-[44px] p-2 sm:p-2.5 rounded-xl transition-all shrink-0 flex items-center justify-center cursor-pointer border shadow-sm ${
                  menuOpen
                    ? 'bg-brand-gold text-brand-chocolate border-brand-gold shadow-md scale-105'
                    : 'bg-brand-chocolate/75 backdrop-blur-md text-brand-gold hover:bg-brand-chocolate hover:text-white border-brand-caramel/30 hover:scale-105'
                }`}
                aria-label={menuOpen ? 'Close Navigation Menu' : 'Open Navigation Menu'}
                title={menuOpen ? 'Close Navigation Menu' : 'Open Navigation Menu'}
              >
                {menuOpen ? (
                  <X className="w-5 h-5 sm:w-5.5 sm:h-5.5 text-brand-chocolate font-bold" />
                ) : (
                  <Menu className="w-5 h-5 sm:w-5.5 sm:h-5.5 text-brand-gold" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* 4. Mobile / Tablet Navigation Buttons Bar (Shown only when navbar is open on smaller devices) */}
        {menuOpen && (
          <nav
            aria-label="Mobile Navigation Bar"
            className="lg:hidden w-full border-t border-brand-caramel/25 bg-brand-chocolate/98 text-brand-cream shadow-2xl transition-all duration-300"
          >
            <div className="w-full px-3 sm:px-6 py-2.5 sm:py-3">
              <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar scroll-smooth py-0.5">
                {navLinks.map((link) => {
                  const active =
                    link.href === '/'
                      ? pathname === '/'
                      : link.isEggless
                      ? isEgglessActive
                      : pathname.startsWith(link.href) && (!link.href.includes('cakes') || !isEgglessActive);
                  const Icon = link.icon;
                  return (
                    <Link
                      key={link.label}
                      href={link.href}
                      onClick={() => setMenuOpen(false)}
                      className={`px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-xl text-xs sm:text-[13px] font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 shrink-0 border ${
                        active
                          ? 'bg-brand-gold text-brand-chocolate border-brand-gold font-bold shadow-xs'
                          : 'bg-white/10 text-brand-cream border-brand-caramel/25 hover:bg-brand-caramel hover:text-white'
                      }`}
                    >
                      {link.isEggless ? (
                        <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block shrink-0" />
                      ) : Icon ? (
                        <Icon className="w-3.5 h-3.5" />
                      ) : null}
                      <span>{link.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          </nav>
        )}

        {/* 5. Expanding Luxury Search Drawer */}
        {searchOpen && (
          <div className="border-t border-brand-caramel/25 bg-brand-chocolate text-brand-cream px-4 py-4 animate-in fade-in slide-in-from-top-1 duration-200">
            <div className="max-w-4xl mx-auto space-y-3">
              <form onSubmit={handleSearchSubmit} className="relative">
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder="Search celebratory cakes by flavor, occasion, weight..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-11 pr-24 py-3 rounded-2xl border border-brand-caramel/30 text-sm font-semibold text-white bg-white/10 placeholder-brand-cream/60 focus:bg-white/15 focus:outline-none focus:ring-2 focus:ring-brand-gold"
                />
                <Search className="w-5 h-5 text-brand-cream/60 absolute left-4 top-1/2 -translate-y-1/2" />
                <button
                  type="submit"
                  className="absolute right-2 top-1/2 -translate-y-1/2 px-4 py-1.5 rounded-xl bg-brand-caramel text-white text-xs font-bold hover:bg-brand-gold hover:text-brand-chocolate transition-colors"
                >
                  Search
                </button>
              </form>

              {/* Quick Tags */}
              <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                <span className="text-brand-cream/70 font-semibold">Popular Searches:</span>
                {quickSearchTags.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => {
                      setSearchQuery(tag);
                      window.location.href = `/cakes?search=${encodeURIComponent(tag)}`;
                    }}
                    className="px-2.5 py-1 rounded-lg bg-white/10 text-brand-cream hover:bg-brand-caramel hover:text-white font-medium transition-colors text-[11px]"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Spacer so content is not obscured by the fixed header */}
      <div className="h-16 sm:h-18 lg:h-20 xl:h-[82px] w-full" aria-hidden="true" />

      {/* Cart Drawer */}
      <CartDrawer />
    </>
  );
}
