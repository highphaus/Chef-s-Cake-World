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
  Cake,
  Heart
} from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { useWishlist } from '@/context/WishlistContext';
import { useBranch } from '@/context/BranchContext';
import CartDrawer from '@/components/cart/CartDrawer';

export default function Header() {
  const pathname = usePathname();
  const { cart, itemCount, setIsCartOpen } = useCart();
  const { user, isAdmin, logout } = useAuth();
  const { wishlistCount } = useWishlist();
  const { selectedBranch, branchOnlyMode, openPopup } = useBranch();

  const [isMounted, setIsMounted] = useState(false);
  useEffect(() => {
    setIsMounted(true);
  }, []);

  const displayUser = isMounted ? user : null;
  const displayIsAdmin = isMounted ? isAdmin : false;
  const displayItemCount = isMounted ? itemCount : 0;
  const displayWishlistCount = isMounted ? wishlistCount : 0;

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

  const headerRef = useRef<HTMLElement>(null);
  const userRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Scroll detection: stays transparent with white items while inside hero section on '/',
  // turns into footer color (#320500) strictly after scrolling past #hero-section,
  // and turns back to transparent when scrolling back into #hero-section.
  useEffect(() => {
    const isHomePage = pathname === '/' || pathname === '';

    const checkHeroScroll = () => {
      if (!isHomePage) {
        setIsScrolled(true);
        return;
      }
      const heroEl = document.getElementById('hero-section');
      const headerHeight = headerRef.current?.offsetHeight || 72;
      if (heroEl) {
        const rect = heroEl.getBoundingClientRect();
        if (rect.height > 100) {
          setIsScrolled(rect.bottom <= headerHeight + 4);
          return;
        }
      }
      const scrollTop = window.scrollY || document.documentElement.scrollTop || document.body.scrollTop || 0;
      setIsScrolled(scrollTop > Math.max((window.innerHeight || 720) - headerHeight, 480));
    };

    let observer: IntersectionObserver | null = null;
    let cancelled = false;
    let rafId = 0;

    const attachHeroObserver = () => {
      if (cancelled || !isHomePage) return;
      const heroEl = document.getElementById('hero-section');
      if (!heroEl) {
        rafId = requestAnimationFrame(attachHeroObserver);
        return;
      }
      checkHeroScroll();
      if (typeof IntersectionObserver !== 'undefined') {
        const headerHeight = headerRef.current?.offsetHeight || 72;
        observer = new IntersectionObserver(
          () => checkHeroScroll(),
          { rootMargin: `-${headerHeight}px 0px 0px 0px`, threshold: [0, 0.01, 0.05, 0.1] }
        );
        observer.observe(heroEl);
      }
    };

    checkHeroScroll();
    rafId = requestAnimationFrame(attachHeroObserver);

    // Listen on document with capture=true so scroll events on body/sub-containers are always caught
    document.addEventListener('scroll', checkHeroScroll, { capture: true, passive: true });
    window.addEventListener('scroll', checkHeroScroll, { passive: true });
    window.addEventListener('resize', checkHeroScroll, { passive: true });

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      document.removeEventListener('scroll', checkHeroScroll, { capture: true });
      window.removeEventListener('scroll', checkHeroScroll);
      window.removeEventListener('resize', checkHeroScroll);
      if (observer) observer.disconnect();
    };
  }, [pathname]);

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
    'Fresh Cream Cake',
    'Fruit Cake',
    'CheeseCake',
    'Premium Cake',
    '100% Eggless',
    'Pastries',
  ];

  const isHomePage = pathname === '/' || pathname === '';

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

  const isNavLinkActive = (link: { href: string; isEggless?: boolean }) => {
    if (link.href === '/') return pathname === '/';
    if (link.isEggless) return isEgglessActive;
    return pathname.startsWith(link.href) && (!link.href.includes('cakes') || !isEgglessActive);
  };

  const isHeroSection = (pathname === '/' || pathname === '') && !isScrolled && !menuOpen && !searchOpen;

  return (
    <>
      <header
        ref={headerRef}
        data-hero={isHeroSection ? 'true' : 'false'}
        style={{ backgroundColor: isHeroSection ? 'transparent' : '#320500' }}
        className={`fixed top-0 left-0 right-0 z-50 w-full max-w-full pointer-events-auto transition-colors duration-300 text-white ${
          isHeroSection
            ? 'bg-transparent border-transparent shadow-none'
            : 'bg-brand-chocolate shadow-xl border-b border-white/10'
        }`}
      >
        <div className="w-full px-2.5 xs:px-4 sm:px-6 lg:px-8 xl:px-10">
          <div className="flex items-center justify-between h-14 xs:h-16 sm:h-[72px] lg:h-20 gap-1.5 sm:gap-4 lg:gap-5">
            {searchOpen ? (
              /* Inline Search Bar shown in the exact same navbar space */
              <div className="w-full flex items-center justify-between gap-2 sm:gap-4 animate-in fade-in duration-200">
                {/* Brand Title (Visible on sm screens and up) */}
                <Link
                  href="/"
                  onClick={() => {
                    setSearchOpen(false);
                    setMenuOpen(false);
                  }}
                  className="hidden sm:flex items-center gap-2 sm:gap-2.5 shrink-0 group transition-transform active:scale-95 py-1"
                  title="Chef's Cake World"
                  aria-label="Chef's Cake World"
                >
                  <img
                    src="/logo/chefcake.png"
                    alt="Chef's Cake World Logo"
                    className="h-8 w-8 sm:h-9 sm:w-9 object-contain shrink-0 select-none drop-shadow-xs"
                  />
                  <img
                    src="/logo/chefs-cake-world-white.png"
                    alt="Chef's CAKE WORLD"
                    className="h-5 sm:h-6 w-auto object-contain block select-none drop-shadow-xs"
                  />
                </Link>

                {/* Search Input Form in the same navbar space */}
                <form
                  onSubmit={handleSearchSubmit}
                  className="flex-1 max-w-2xl relative flex items-center mx-auto"
                >
                  <Search className="w-4.5 h-4.5 sm:w-5 sm:h-5 text-amber-300 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    ref={searchInputRef}
                    type="text"
                    placeholder="Search celebration cakes, pastries, flavors..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 sm:pl-11 pr-20 sm:pr-24 py-2 sm:py-2.5 rounded-full border border-white/30 text-xs sm:text-sm font-bold text-white bg-white/20 placeholder-white/80 focus:bg-white/25 focus:outline-none focus:ring-2 focus:ring-amber-300"
                  />
                  <button
                    type="submit"
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 px-3 sm:px-4 py-1 sm:py-1.5 rounded-full bg-amber-300 text-brand-chocolate text-[11px] sm:text-xs font-black hover:bg-amber-200 transition-colors cursor-pointer shadow-xs"
                  >
                    Search
                  </button>
                </form>

                {/* Close Button for Search */}
                <button
                  type="button"
                  onClick={() => {
                    setSearchOpen(false);
                    setSearchQuery('');
                  }}
                  className="p-2 sm:p-2.5 rounded-xl bg-white/20 hover:bg-white/30 text-white hover:text-amber-300 transition-all shrink-0 flex items-center justify-center cursor-pointer border border-white/30 shadow-xs"
                  aria-label="Close search"
                  title="Close search"
                >
                  <X className="w-5 h-5 sm:w-5.5 sm:h-5.5" />
                </button>
              </div>
            ) : (
              /* Default Navbar Space: Brand Title on left, Action Icons on right */
              <>
                {/* 1. Left Section: Mobile Menu Button (on smaller screens) + Brand Logo */}
                <div className="flex items-center gap-1.5 xs:gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen((prev) => !prev);
                      setSearchOpen(false);
                    }}
                    className={`lg:hidden p-2 rounded-xl transition-all shrink-0 flex items-center justify-center cursor-pointer ${
                      menuOpen
                        ? 'bg-amber-300 text-brand-chocolate shadow-md scale-105'
                        : 'text-white hover:text-amber-300 hover:bg-white/10'
                    }`}
                    aria-label={menuOpen ? 'Close Navigation Menu' : 'Open Navigation Menu'}
                    title={menuOpen ? 'Close Navigation Menu' : 'Open Navigation Menu'}
                  >
                    {menuOpen ? (
                      <X className="w-5 h-5 text-brand-chocolate stroke-[2.5]" />
                    ) : (
                      <Menu className="w-5 h-5 stroke-[2.2] text-white" />
                    )}
                  </button>

                  <Link
                    href="/"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-1.5 xs:gap-2 sm:gap-2.5 group shrink-0 transition-transform hover:scale-[1.02] active:scale-95 py-1"
                    title="Chef's Cake World"
                    aria-label="Chef's Cake World"
                  >
                    <img
                      src="/logo/chefcake.png"
                      alt="Chef's Cake World Logo"
                      className="h-7 w-7 xs:h-8 xs:w-8 sm:h-10 sm:w-10 object-contain shrink-0 select-none drop-shadow-xs"
                    />
                    <img
                      src="/logo/chefs-cake-world-white.png"
                      alt="Chef's CAKE WORLD"
                      className="h-[19px] xs:h-[22px] sm:h-[26px] md:h-[28px] max-w-[115px] xs:max-w-[160px] sm:max-w-[195px] md:max-w-none w-auto object-contain block select-none drop-shadow-xs"
                    />
                  </Link>
                </div>

                {/* 2. Center Section: Primary Navigation Links directly inside the Navbar */}
                <nav
                  aria-label="Primary Navigation"
                  className="hidden lg:flex items-center justify-center gap-2.5 xl:gap-5 flex-1 min-w-0 px-2"
                >
                  {navLinks.map((link) => {
                    const active = isNavLinkActive(link);
                    return (
                      <Link
                        key={link.label}
                        href={link.href}
                        onClick={() => {
                          setMenuOpen(false);
                          setIsEgglessActive(Boolean(link.isEggless));
                        }}
                        className={`text-[11.5px] xl:text-[13px] font-semibold whitespace-nowrap transition-colors py-1 flex items-center gap-1.5 border-b-2 [text-shadow:0_1px_6px_rgba(0,0,0,0.35)] ${
                          active
                            ? isHeroSection
                              ? 'text-white border-white'
                              : 'text-amber-300 border-amber-300'
                            : isHeroSection
                            ? 'text-white/95 border-transparent hover:text-white hover:border-white/70'
                            : 'text-white/95 border-transparent hover:text-amber-300'
                        }`}
                      >
                        {link.isEggless && (
                          <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block shrink-0 ring-1 ring-white/50" />
                        )}
                        <span>{link.label}</span>
                      </Link>
                    );
                  })}
                </nav>

                {/* 3. Right Section: Only Search & Cart on smaller screens; full actions on desktop */}
                <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
                  {/* PIN / Nearest Branch Trigger (Desktop) */}
                  <button
                    type="button"
                    onClick={openPopup}
                    className="hidden lg:flex relative p-2.5 rounded-xl transition-all items-center justify-center cursor-pointer text-white hover:text-amber-300 hover:bg-white/10"
                    title={
                      isMounted && selectedBranch
                        ? `${selectedBranch.shortName}${branchOnlyMode ? ' (Branch Only)' : ''} — Change PIN`
                        : 'Set Delivery PIN Code'
                    }
                    aria-label="Set delivery PIN code"
                  >
                    <MapPin className="w-5 h-5 stroke-[2.2]" />
                    {isMounted && selectedBranch && (
                      <span
                        className={`absolute top-1.5 right-1.5 w-2 h-2 rounded-full ring-1 ring-white/70 ${
                          branchOnlyMode ? 'bg-amber-300' : 'bg-emerald-400'
                        }`}
                      />
                    )}
                  </button>

                  {/* Search Trigger (Always visible) */}
                  <button
                    type="button"
                    onClick={() => {
                      setSearchOpen(true);
                      setMenuOpen(false);
                      setTimeout(() => {
                        searchInputRef.current?.focus();
                      }, 100);
                    }}
                    className="p-2 sm:p-2.5 rounded-xl transition-all flex items-center justify-center cursor-pointer text-white hover:text-amber-300 hover:bg-white/10"
                    title="Search celebratory cakes"
                    aria-label="Search cakes"
                  >
                    <Search className="w-5 h-5 stroke-[2.2]" />
                  </button>

                  {/* Wishlist Trigger (Desktop navbar; moved inside mobile menu on smaller screens) */}
                  <Link
                    href="/wishlist"
                    onClick={() => setMenuOpen(false)}
                    className="hidden lg:flex relative p-2.5 rounded-xl transition-all group shrink-0 items-center justify-center cursor-pointer text-white hover:text-amber-300 hover:bg-white/10"
                    aria-label={`Wishlist containing ${displayWishlistCount} items`}
                    title="View your saved favourite cakes"
                  >
                    <Heart className="w-5 h-5 stroke-[2.2] group-hover:scale-110 transition-all duration-200" />
                    {displayWishlistCount > 0 && (
                      <span className="absolute -top-0.5 -right-0.5 font-black text-[9px] min-w-[16px] h-[16px] px-1 rounded-full flex items-center justify-center shadow-xs leading-none bg-rose-600 text-white">
                        {displayWishlistCount > 99 ? '99+' : displayWishlistCount}
                      </span>
                    )}
                  </Link>

                  {/* Bakery Cake Box / Cart Button (Always visible) */}
                  <button
                    type="button"
                    onClick={() => {
                      setIsCartOpen(true);
                      setMenuOpen(false);
                    }}
                    className="relative p-2 sm:p-2.5 rounded-xl transition-all group shrink-0 flex items-center justify-center cursor-pointer text-white hover:text-amber-300 hover:bg-white/10"
                    aria-label={`Cake box containing ${displayItemCount} items`}
                    title="View your celebration cake box"
                  >
                    <CakeSlice className="w-5 h-5 stroke-[2.2] group-hover:scale-110 group-hover:-rotate-12 transition-all duration-200" />
                    {displayItemCount > 0 && (
                      <span className="absolute -top-0.5 -right-0.5 font-black text-[9px] min-w-[16px] h-[16px] px-1 rounded-full flex items-center justify-center shadow-xs leading-none bg-amber-300 text-brand-chocolate font-extrabold">
                        {displayItemCount > 99 ? '99+' : displayItemCount}
                      </span>
                    )}
                  </button>

                  {/* User / Profile Dropdown (Desktop navbar; inside mobile menu on smaller screens) */}
                  <div ref={userRef} className="hidden lg:block relative">
                    <button
                      type="button"
                      onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                      className={`p-1.5 xs:p-2 sm:p-2.5 rounded-xl transition-all flex items-center justify-center cursor-pointer ${
                        userDropdownOpen
                          ? 'bg-amber-300 text-brand-chocolate shadow-sm'
                          : 'text-white hover:text-amber-300 hover:bg-white/10'
                      }`}
                      aria-label="User account"
                      title={displayUser ? displayUser.name : 'Login / Account'}
                    >
                      <User className="w-[18px] h-[18px] xs:w-5 xs:h-5 stroke-[2.2]" />
                    </button>

                    {userDropdownOpen && (
                      <div className="absolute right-0 top-full mt-2 w-64 bg-white rounded-2xl p-3 border border-brand-chocolate/15 shadow-2xl z-50 space-y-2 text-brand-chocolate">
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
                                Login to track orders, save favorites, and enjoy express checkout.
                              </p>
                            </div>
                            <div className="flex flex-col gap-2 pt-1">
                              <Link
                                href="/login"
                                onClick={() => setUserDropdownOpen(false)}
                                className="w-full py-2 rounded-xl bg-brand-chocolate text-brand-gold text-xs font-bold hover:bg-brand-caramel hover:text-white transition-all shadow-xs text-center"
                              >
                                Login
                              </Link>
                              <Link
                                href="/signup"
                                onClick={() => setUserDropdownOpen(false)}
                                className="w-full py-2 rounded-xl bg-brand-cream border border-brand-chocolate/20 text-brand-chocolate text-xs font-bold hover:bg-brand-peach/40 transition-all text-center"
                              >
                                Sign Up
                              </Link>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* 4. Mobile Navigation Menu (Clean light white vertical list dropdown) */}
        {menuOpen && (
          <nav
            aria-label="Mobile Navigation Bar"
            className="lg:hidden w-full border-t border-brand-chocolate/10 bg-white/95 backdrop-blur-md text-brand-chocolate shadow-2xl max-h-[calc(100dvh-4rem)] overflow-y-auto transition-all duration-300 animate-in fade-in slide-in-from-top-1"
          >
            <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-2">
              <div className="flex flex-col divide-y divide-brand-chocolate/10">
                {navLinks.map((link) => {
                  const active = isNavLinkActive(link);
                  const Icon = link.icon;
                  return (
                    <Link
                      key={link.label}
                      href={link.href}
                      onClick={() => {
                        setMenuOpen(false);
                        setIsEgglessActive(Boolean(link.isEggless));
                      }}
                      className={`py-3 px-2 min-h-[44px] text-sm font-semibold transition-colors flex items-center gap-3 ${
                        active
                          ? 'text-brand-caramel font-bold'
                          : 'text-brand-chocolate hover:text-brand-caramel'
                      }`}
                    >
                      {link.isEggless ? (
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block shrink-0" />
                      ) : Icon ? (
                        <Icon className={`w-4 h-4 stroke-[2] shrink-0 ${active ? 'text-brand-caramel' : 'text-brand-chocolate/70'}`} />
                      ) : null}
                      <span>{link.label}</span>
                    </Link>
                  );
                })}

                <Link
                  href="/wishlist"
                  onClick={() => setMenuOpen(false)}
                  className="py-3 px-2 min-h-[44px] text-sm font-semibold text-brand-chocolate hover:text-brand-caramel transition-colors flex items-center justify-between"
                >
                  <span className="flex items-center gap-3">
                    <Heart className="w-4 h-4 text-rose-500 stroke-[2] shrink-0" />
                    <span>Wishlist</span>
                  </span>
                  {displayWishlistCount > 0 && (
                    <span className="text-xs font-bold text-rose-600">
                      {displayWishlistCount}
                    </span>
                  )}
                </Link>

                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    openPopup();
                  }}
                  className="w-full py-3 px-2 min-h-[44px] text-sm font-semibold text-brand-chocolate hover:text-brand-caramel transition-colors flex items-center justify-between text-left cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    <MapPin className="w-4 h-4 text-brand-caramel stroke-[2] shrink-0" />
                    <span>
                      {isMounted && selectedBranch
                        ? `Nearest Shop: ${selectedBranch.shortName}`
                        : 'Set Delivery PIN Code'}
                    </span>
                  </span>
                  <span className="text-xs font-bold text-brand-caramel">Change</span>
                </button>

                {displayUser ? (
                  <>
                    <Link
                      href="/account"
                      onClick={() => setMenuOpen(false)}
                      className="py-3 px-2 min-h-[44px] text-sm font-semibold text-brand-chocolate hover:text-brand-caramel transition-colors flex items-center gap-3"
                    >
                      <Package className="w-4 h-4 text-brand-caramel stroke-[2] shrink-0" />
                      <span>My Orders</span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        logout();
                      }}
                      className="w-full py-3 px-2 min-h-[44px] text-sm font-semibold text-brand-chocolate hover:text-brand-caramel transition-colors flex items-center gap-3 text-left cursor-pointer"
                    >
                      <LogOut className="w-4 h-4 text-brand-caramel stroke-[2] shrink-0" />
                      <span>Sign Out</span>
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      href="/login"
                      onClick={() => setMenuOpen(false)}
                      className="py-3 px-2 min-h-[44px] text-sm font-bold text-brand-chocolate hover:text-brand-caramel transition-colors flex items-center gap-3"
                    >
                      <User className="w-4 h-4 text-brand-caramel stroke-[2] shrink-0" />
                      <span>Login</span>
                    </Link>
                    <Link
                      href="/signup"
                      onClick={() => setMenuOpen(false)}
                      className="py-3 px-2 min-h-[44px] text-sm font-bold text-brand-caramel hover:text-brand-chocolate transition-colors flex items-center gap-3"
                    >
                      <Sparkles className="w-4 h-4 text-brand-caramel stroke-[2] shrink-0" />
                      <span>Sign Up</span>
                    </Link>
                  </>
                )}
              </div>
            </div>
          </nav>
        )}
      </header>

      {/* Spacer so content is not obscured on inner pages */}
      {!isHomePage && (
        <div className="h-14 xs:h-16 sm:h-[72px] lg:h-20 w-full" aria-hidden="true" />
      )}

      {/* Cart Drawer */}
      <CartDrawer />
    </>
  );
}
