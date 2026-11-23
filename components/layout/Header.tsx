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

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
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

  // Lock body scroll and handle Escape key for mobile drawer and search
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
        setSearchOpen(false);
        setUserDropdownOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileMenuOpen]);

  // Automatically close mobile menu and dropdowns when route changes
  useEffect(() => {
    setMobileMenuOpen(false);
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

  const getNavLinkClass = (active: boolean) => {
    if (active) {
      return 'text-brand-gold bg-white/10 font-bold shadow-2xs';
    }
    return 'text-brand-cream/85 hover:text-brand-gold hover:bg-white/5';
  };

  return (
    <>
      <header
        className="fixed top-0 left-0 right-0 z-40 w-full max-w-full transition-all duration-300 bg-brand-chocolate text-brand-cream shadow-md border-b border-brand-caramel/25"
      >
        <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10">
          <div className="flex items-center justify-between h-16 sm:h-20 lg:h-[88px] xl:h-24 gap-2 xl:gap-6">
            {/* 1. Left Section: Mobile Menu Toggle (lg:hidden) + Brand Identity Logo & Name */}
            <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
              {/* Mobile Hamburger Menu Toggle (On the Left Side of Top Navbar) */}
              <button
                type="button"
                onClick={() => {
                  const willOpen = !mobileMenuOpen;
                  setMobileMenuOpen(willOpen);
                  if (willOpen) setSearchOpen(false);
                }}
                className={`min-w-[44px] min-h-[44px] flex items-center justify-center p-2 rounded-xl transition-all shrink-0 lg:hidden touch-manipulation ${
                  mobileMenuOpen
                    ? 'bg-white/15 text-brand-gold'
                    : 'text-brand-cream hover:text-brand-gold hover:bg-white/10'
                }`}
                aria-label={mobileMenuOpen ? 'Close Navigation Menu' : 'Open Navigation Menu'}
                title="Menu"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>

              <Link href="/" className="flex items-center group shrink-0" title="Chef's Cake World">
                <div className="relative w-10 h-10 xs:w-11 xs:h-11 sm:w-14 sm:h-14 md:w-16 md:h-16 lg:w-20 lg:h-20 xl:w-20 xl:h-20 2xl:w-24 2xl:h-24 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <img
                    src="/logo/chefcake.png"
                    alt="Chef's Cake World Logo"
                    className="w-full h-full object-contain drop-shadow-sm"
                  />
                </div>
              </Link>
            </div>

            {/* 2. Primary Navigation with Dropdowns (Spacious & Perfectly Fitted) */}
            <nav className="hidden lg:flex items-center gap-1 xl:gap-1.5 shrink min-w-0">
              <Link
                href="/"
                className={`px-2.5 py-1 rounded-lg text-xs xl:text-[13px] font-semibold whitespace-nowrap transition-all ${getNavLinkClass(
                  pathname === '/'
                )}`}
              >
                Home
              </Link>

              {/* Cakes Link */}
              <Link
                href="/cakes"
                className={`px-2.5 py-1 rounded-lg text-xs xl:text-[13px] font-semibold whitespace-nowrap transition-all flex items-center gap-1 ${getNavLinkClass(
                  pathname.startsWith('/cakes') && !isEgglessActive
                )}`}
              >
                <span>Cakes</span>
              </Link>

              {/* Pastries Link */}
              <Link
                href="/pastries"
                className={`px-2.5 py-1 rounded-lg text-xs xl:text-[13px] font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 ${getNavLinkClass(
                  pathname === '/pastries' || pathname.startsWith('/pastries/')
                )}`}
              >
                <span>Pastries</span>
              </Link>

              {/* Eggless Cakes Link */}
              <Link
                href="/cakes?category=eggless-cakes"
                className={`px-2.5 py-1 rounded-lg text-xs xl:text-[13px] font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 ${getNavLinkClass(
                  isEgglessActive
                )}`}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 inline-block shrink-0" />
                <span>Eggless Cakes</span>
              </Link>

              {/* Branches Link */}
              <Link
                href="/branches"
                className={`px-2.5 py-1 rounded-lg text-xs xl:text-[13px] font-semibold whitespace-nowrap transition-all flex items-center gap-1 ${getNavLinkClass(
                  pathname === '/branches'
                )}`}
              >
                <span>Branches</span>
              </Link>

              <Link
                href="/about"
                className={`px-2.5 py-1 rounded-lg text-xs xl:text-[13px] font-semibold whitespace-nowrap transition-all ${getNavLinkClass(
                  pathname === '/about'
                )}`}
              >
                About
              </Link>

              <Link
                href="/contact"
                className={`px-2.5 py-1 rounded-lg text-xs xl:text-[13px] font-semibold whitespace-nowrap transition-all ${getNavLinkClass(
                  pathname === '/contact'
                )}`}
              >
                Contact
              </Link>
            </nav>

            {/* 3. Action Controls: Search, Account, Cart (Desktop) */}
            <div className="hidden lg:flex items-center gap-1 sm:gap-1.5 shrink-0">
              {/* Search Trigger */}
              <button
                type="button"
                onClick={() => setSearchOpen(!searchOpen)}
                className="p-1.5 sm:p-2 rounded-lg transition-colors text-brand-cream hover:text-brand-gold hover:bg-white/10"
                title="Search celebratory cakes"
                aria-label="Open Search"
              >
                <Search className="w-4.5 h-4.5" />
              </button>

              {/* User Account / Dropdown */}
              <div ref={userRef} className="relative">
                <button
                  type="button"
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="p-1.5 sm:p-2 rounded-lg transition-colors flex items-center justify-center text-brand-cream hover:text-brand-gold hover:bg-white/10"
                  aria-label="User account"
                  title={displayUser ? displayUser.name : 'Sign In / Account'}
                >
                  <User className="w-4.5 h-4.5" />
                </button>

                {userDropdownOpen && (
                  <div className="absolute right-0 top-full mt-2 w-64 bg-white rounded-2xl p-3 border border-brand-chocolate/15 shadow-2xl z-50 animate-in fade-in slide-in-from-top-2 duration-150 space-y-2">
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
                            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-brand-chocolate hover:bg-brand-peach/40 font-semibold text-left"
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
                            className="w-full py-2 rounded-xl bg-brand-chocolate text-brand-gold text-xs font-bold hover:bg-brand-caramel hover:text-white transition-all shadow-xs"
                          >
                            Sign In
                          </Link>
                          <Link
                            href="/signup"
                            onClick={() => setUserDropdownOpen(false)}
                            className="w-full py-2 rounded-xl bg-brand-cream border border-brand-chocolate/20 text-brand-chocolate text-xs font-bold hover:bg-brand-peach/40 transition-all"
                          >
                            Create Account
                          </Link>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Admin Quick Portal Pill on Desktop */}
              {displayIsAdmin && (
                <Link
                  href="/admin"
                  className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-brand-caramel/90 text-white text-xs font-bold hover:bg-brand-caramel shadow-xs"
                  title="Admin Operations Control"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-brand-gold" />
                  <span>Admin</span>
                </Link>
              )}

              {/* Bakery Cake Box / Cart Button */}
              <button
                type="button"
                onClick={() => setIsCartOpen(true)}
                className="relative p-1.5 sm:p-2 rounded-lg transition-colors group focus:outline-none shrink-0 text-brand-cream hover:text-brand-gold hover:bg-white/10"
                aria-label={`Cake box containing ${displayItemCount} items`}
                title="View your celebration cake box"
              >
                <CakeSlice className="w-4.5 h-4.5 group-hover:scale-110 group-hover:-rotate-12 transition-all duration-200" />
                {displayItemCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-brand-gold text-brand-chocolate font-extrabold text-[9px] w-3.5 h-3.5 rounded-full flex items-center justify-center shadow-xs">
                    {displayItemCount}
                  </span>
                )}
              </button>
            </div>

            {/* 4. Action Controls for Smaller Devices (Search & Cart on Top Right Navbar) */}
            <div className="flex lg:hidden items-center gap-1 xs:gap-1.5 shrink-0">
              {/* Mobile Search Button */}
              <button
                type="button"
                onClick={() => {
                  const willOpen = !searchOpen;
                  setSearchOpen(willOpen);
                  if (willOpen) {
                    setMobileMenuOpen(false);
                    setTimeout(() => {
                      searchInputRef.current?.focus();
                    }, 100);
                  }
                }}
                className={`min-w-[44px] min-h-[44px] flex items-center justify-center p-2 rounded-xl transition-all touch-manipulation ${
                  searchOpen
                    ? 'bg-white/15 text-brand-gold'
                    : 'text-brand-cream hover:text-brand-gold hover:bg-white/10'
                }`}
                aria-label="Search celebration cakes"
                title="Search cakes"
              >
                <Search className="w-5 h-5" />
              </button>

              {/* Mobile Cart Button */}
              <button
                type="button"
                onClick={() => setIsCartOpen(true)}
                className="min-w-[44px] min-h-[44px] flex items-center justify-center relative p-2 rounded-xl transition-colors shrink-0 touch-manipulation text-brand-cream hover:text-brand-gold hover:bg-white/10"
                aria-label={`View cart with ${displayItemCount} items`}
                title="View cart"
              >
                <ShoppingBag className="w-5 h-5" />
                {displayItemCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-brand-gold text-brand-chocolate font-extrabold text-[9.5px] min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center shadow-xs leading-none">
                    {displayItemCount > 99 ? '99+' : displayItemCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>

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
      <div className="h-16 sm:h-20 lg:h-[88px] xl:h-24 w-full" aria-hidden="true" />

      {/* 6. Mobile Side Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-[100] lg:hidden flex">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-brand-chocolate/70 backdrop-blur-xs transition-opacity duration-300"
            onClick={() => setMobileMenuOpen(false)}
          />

          {/* Slide-over panel */}
          <div className="relative w-[85%] max-w-sm bg-brand-cream h-full shadow-2xl flex flex-col p-5 sm:p-6 space-y-5 overflow-y-auto z-10 animate-in slide-in-from-left duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-brand-chocolate/10">
              <div className="w-10 h-10 sm:w-11 sm:h-11 flex items-center justify-center shrink-0">
                <img
                  src="/logo/chefcake.png"
                  alt="Chef's Cake World Logo"
                  className="w-full h-full object-contain drop-shadow-sm"
                />
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="min-w-[44px] min-h-[44px] rounded-xl text-brand-chocolate hover:bg-brand-peach/60 active:scale-95 transition-all flex items-center justify-center"
                aria-label="Close Navigation"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Mobile Quick Links */}
            <nav className="flex flex-col space-y-1.5 text-sm font-semibold">
              <Link
                href="/"
                onClick={() => setMobileMenuOpen(false)}
                className={`px-3.5 py-3 rounded-xl transition-colors min-h-[44px] flex items-center ${
                  pathname === '/' ? 'bg-brand-peach text-brand-chocolate font-bold shadow-2xs' : 'text-brand-chocolate hover:bg-white/60'
                }`}
              >
                Home
              </Link>

              <Link
                href="/cakes"
                onClick={() => setMobileMenuOpen(false)}
                className={`px-3.5 py-3 rounded-xl transition-colors min-h-[44px] flex items-center ${
                  pathname === '/cakes' && (!searchQuery || !searchQuery.includes('pastries')) ? 'bg-brand-peach text-brand-chocolate font-bold shadow-2xs' : 'text-brand-chocolate hover:bg-white/60'
                }`}
              >
                Explore All Cakes
              </Link>

              <Link
                href="/pastries"
                onClick={() => setMobileMenuOpen(false)}
                className={`px-3.5 py-3 rounded-xl transition-colors min-h-[44px] flex items-center justify-between ${
                  pathname === '/pastries' ? 'bg-brand-peach text-brand-chocolate font-bold shadow-2xs' : 'text-brand-chocolate hover:bg-white/60'
                }`}
              >
                <span>Artisan Pastries</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-brand-peach text-brand-chocolate font-bold">
                  Slices & Packs
                </span>
              </Link>

              <Link
                href="/cakes?category=sweets-desserts"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3.5 py-3 rounded-xl transition-colors min-h-[44px] flex items-center justify-between text-brand-chocolate hover:bg-white/60"
              >
                <span>Sweets & Desserts</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-brand-peach text-brand-chocolate font-bold">
                  Gourmet
                </span>
              </Link>

              <Link
                href="/cakes?category=eggless-cakes"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3.5 py-3 rounded-xl transition-colors min-h-[44px] flex items-center justify-between text-brand-chocolate hover:bg-white/60"
              >
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-600 inline-block shrink-0" />
                  <span>Eggless Cakes (100% Veg)</span>
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold">
                  Pure Veg
                </span>
              </Link>

              <Link
                href="/custom-cakes"
                onClick={() => setMobileMenuOpen(false)}
                className={`px-3.5 py-3 rounded-xl transition-colors min-h-[44px] flex items-center justify-between ${
                  pathname === '/custom-cakes' ? 'bg-brand-peach text-brand-chocolate font-bold shadow-2xs' : 'text-brand-chocolate hover:bg-white/60'
                }`}
              >
                <span>Custom Cakes</span>
                <Sparkles className="w-4 h-4 text-brand-caramel" />
              </Link>

              <Link
                href="/branches"
                onClick={() => setMobileMenuOpen(false)}
                className={`px-3.5 py-3 rounded-xl transition-colors min-h-[44px] flex items-center justify-between ${
                  pathname === '/branches' ? 'bg-brand-peach text-brand-chocolate font-bold shadow-2xs' : 'text-brand-chocolate hover:bg-white/60'
                }`}
              >
                <span>Our Branches</span>
                <MapPin className="w-4 h-4 text-brand-caramel" />
              </Link>

              <Link
                href="/about"
                onClick={() => setMobileMenuOpen(false)}
                className={`px-3.5 py-3 rounded-xl transition-colors min-h-[44px] flex items-center ${
                  pathname === '/about' ? 'bg-brand-peach text-brand-chocolate font-bold shadow-2xs' : 'text-brand-chocolate hover:bg-white/60'
                }`}
              >
                About Us
              </Link>

              <Link
                href="/contact"
                onClick={() => setMobileMenuOpen(false)}
                className={`px-3.5 py-3 rounded-xl transition-colors min-h-[44px] flex items-center ${
                  pathname === '/contact' ? 'bg-brand-peach text-brand-chocolate font-bold shadow-2xs' : 'text-brand-chocolate hover:bg-white/60'
                }`}
              >
                Contact
              </Link>
            </nav>

              {/* Mobile Account Section */}
              <div className="pt-4 border-t border-brand-chocolate/10 space-y-3">
                {displayUser ? (
                  <div className="space-y-2">
                    <div className="p-3 rounded-2xl bg-white border border-brand-chocolate/10 text-xs">
                      <p className="font-bold text-brand-chocolate">{displayUser.name}</p>
                      <p className="text-[11px] text-brand-chocolate/60">{displayUser.email}</p>
                    </div>

                    <Link
                      href="/account"
                      onClick={() => setMobileMenuOpen(false)}
                      className="w-full py-2.5 rounded-xl bg-brand-chocolate text-brand-gold text-xs font-bold text-center block shadow-xs"
                    >
                      My Orders &amp; Timeline
                    </Link>

                    {displayIsAdmin && (
                      <Link
                        href="/admin"
                        onClick={() => setMobileMenuOpen(false)}
                        className="w-full py-2.5 rounded-xl bg-brand-caramel text-white text-xs font-bold text-center block shadow-xs"
                      >
                        Admin Portal
                      </Link>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        logout();
                      }}
                      className="w-full py-2 text-xs font-bold text-brand-caramel hover:underline"
                    >
                      Sign Out
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col gap-2">
                    <Link
                      href="/login"
                      onClick={() => setMobileMenuOpen(false)}
                      className="w-full py-2.5 rounded-xl bg-brand-chocolate text-brand-gold text-xs font-bold text-center block shadow-xs hover:bg-brand-caramel hover:text-white"
                    >
                      Sign In
                    </Link>
                    <Link
                      href="/signup"
                      onClick={() => setMobileMenuOpen(false)}
                      className="w-full py-2.5 rounded-xl bg-white border border-brand-chocolate/20 text-brand-chocolate text-xs font-bold text-center block hover:bg-brand-peach/40"
                    >
                      Create Account (Sign Up)
                    </Link>
                  </div>
                )}
              </div>

              {/* Quick Branch Helpline Call */}
              <div className="mt-auto pt-4 border-t border-brand-chocolate/10 text-xs space-y-1.5 text-brand-chocolate/80">
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-brand-caramel" />
                  <a href="tel:9847960677" className="font-bold hover:text-brand-caramel">+91 98479 60677</a>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-brand-caramel" />
                  <span>Open Daily &bull; 9 AM - 11:30 PM</span>
                </div>
              </div>
            </div>
          </div>
        )}

      {/* Cart Drawer */}
      <CartDrawer />
    </>
  );
}
