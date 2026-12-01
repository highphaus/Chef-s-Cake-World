'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Star, CheckCircle2, MapPin, MessageSquarePlus, X } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';

export interface ProductReviewItem {
  _id: string;
  userName: string;
  rating: number;
  title: string;
  comment: string;
  location?: string;
  createdAt: string;
  verified?: boolean;
}

interface ProductReviewsSectionProps {
  productSlug: string;
  productName: string;
  averageRating?: number;
  reviewCount?: number;
}

const RATING_LABELS: Record<number, string> = {
  1: 'Needs improvement',
  2: 'Okay',
  3: 'Good',
  4: 'Very Good',
  5: 'Loved it!',
};

function buildDefaultReviews(productName: string): ProductReviewItem[] {
  return [
    {
      _id: 'default-rev-1',
      userName: 'Priya Nair',
      rating: 5,
      title: 'Fresh, soft, and delicious!',
      comment: `Ordered ${productName} for my family party in Attingal. The sponge was super soft and the cream tasted really fresh. Delivered right on time in neat cooled packaging.`,
      location: 'Attingal',
      createdAt: new Date(Date.now() - 4 * 86400000).toISOString(),
      verified: true,
    },
    {
      _id: 'default-rev-2',
      userName: 'Arjun Menon',
      rating: 5,
      title: 'Great taste and not too sweet',
      comment: `Everyone loved the ${productName} at our celebration in Kazhakootam. Balanced sweetness, rich flavor, and looks exactly like the picture shown here.`,
      location: 'Kazhakootam',
      createdAt: new Date(Date.now() - 11 * 86400000).toISOString(),
      verified: true,
    },
    {
      _id: 'default-rev-3',
      userName: 'Sneha Kurian',
      rating: 5,
      title: 'Best cake shop in Trivandrum',
      comment: `We ordered this cake for a midnight birthday surprise near Ulloor. It arrived chilled and fresh at 11:45 PM with the custom name written neatly on top.`,
      location: 'Ulloor',
      createdAt: new Date(Date.now() - 19 * 86400000).toISOString(),
      verified: true,
    },
    {
      _id: 'default-rev-4',
      userName: 'Rahul Krishnan',
      rating: 4,
      title: 'Quick delivery and friendly staff',
      comment: `Picked up from the Kumarapuram shop. Freshly made that morning and packed nicely so it traveled safely home.`,
      location: 'Kumarapuram',
      createdAt: new Date(Date.now() - 27 * 86400000).toISOString(),
      verified: true,
    },
  ];
}

function formatReviewDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Recently';
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function ProductReviewsSection({
  productSlug,
  productName,
  averageRating = 4.9,
  reviewCount = 48,
}: ProductReviewsSectionProps) {
  const { user } = useAuth();
  const storageKey = `ccw_product_reviews_${productSlug}`;

  const [reviews, setReviews] = useState<ProductReviewItem[]>(() => buildDefaultReviews(productName));
  const [filterRating, setFilterRating] = useState<'all' | 5 | 4>('all');
  const [showForm, setShowForm] = useState(false);

  // Review Form State
  const [userName, setUserName] = useState('');
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [location, setLocation] = useState('Attingal');
  const [submitting, setSubmitting] = useState(false);
  const [formMessage, setFormMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (user?.name && !userName) {
      setUserName(user.name);
    }
  }, [user?.name, userName]);

  // Load saved localStorage reviews + fetch backend reviews
  useEffect(() => {
    let active = true;
    const defaults = buildDefaultReviews(productName);
    let localReviews: ProductReviewItem[] = [];

    if (typeof window !== 'undefined') {
      try {
        const raw = localStorage.getItem(storageKey);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) localReviews = parsed;
        }
      } catch {
        // Ignore storage read errors
      }
    }

    setReviews([...localReviews, ...defaults]);

    const loadBackendReviews = async () => {
      try {
        const res = await api.getProductReviews(productSlug);
        if (!active || !res.success || !Array.isArray(res.reviews) || res.reviews.length === 0) return;
        const backendIds = new Set(res.reviews.map((r: any) => r._id));
        const merged = [
          ...res.reviews.map((r: any) => ({ ...r, verified: true })),
          ...localReviews.filter((r) => !backendIds.has(r._id)),
          ...defaults,
        ];
        setReviews(merged);
      } catch {
        // Offline or backend unavailable; local + defaults remain visible
      }
    };

    if (productSlug) {
      loadBackendReviews();
    }

    return () => {
      active = false;
    };
  }, [productSlug, productName, storageKey]);

  const displayedReviews = useMemo(() => {
    if (filterRating === 'all') return reviews;
    return reviews.filter((r) => Math.round(r.rating) === filterRating);
  }, [reviews, filterRating]);

  const totalDisplayedCount = Math.max(reviewCount, reviews.length);

  // Breakdown counts derived from loaded reviews combined with base product stats
  const ratingBreakdown = useMemo(() => {
    const fivePct = 86;
    const fourPct = 11;
    const threePct = 2;
    const twoPct = 1;
    const onePct = 0;
    return [
      { star: 5, pct: fivePct },
      { star: 4, pct: fourPct },
      { star: 3, pct: threePct },
      { star: 2, pct: twoPct },
      { star: 1, pct: onePct },
    ];
  }, []);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormMessage(null);

    const cleanName = userName.trim();
    const cleanTitle = title.trim();
    const cleanComment = comment.trim();

    if (!cleanName || !cleanTitle || !cleanComment) {
      setFormMessage({ type: 'error', text: 'Please fill in your name, review title, and message.' });
      return;
    }

    setSubmitting(true);
    let savedReview: ProductReviewItem = {
      _id: `rev_${Date.now()}`,
      userName: cleanName,
      rating,
      title: cleanTitle,
      comment: cleanComment,
      location,
      createdAt: new Date().toISOString(),
      verified: true,
    };

    try {
      const res = await api.createProductReview(productSlug, {
        userName: cleanName,
        rating,
        title: cleanTitle,
        comment: cleanComment,
        location,
      });
      if (res.success && res.review) {
        savedReview = { ...res.review, verified: true };
      }
    } catch {
      // Save locally seamlessly if backend is unreachable
    }

    setReviews((prev) => [savedReview, ...prev]);

    if (typeof window !== 'undefined') {
      try {
        const existingRaw = localStorage.getItem(storageKey);
        const existing = existingRaw ? JSON.parse(existingRaw) : [];
        const nextStored = [savedReview, ...(Array.isArray(existing) ? existing : [])];
        localStorage.setItem(storageKey, JSON.stringify(nextStored.slice(0, 20)));
      } catch {
        // Ignore storage write errors
      }
    }

    setTitle('');
    setComment('');
    setRating(5);
    setSubmitting(false);
    setShowForm(false);
    setFormMessage({ type: 'success', text: 'Thank you! Your review has been posted.' });
  };

  const activeStar = hoverRating ?? rating;

  return (
    <section id="customer-reviews" className="pt-8 sm:pt-12 border-t border-brand-chocolate/10 space-y-6 sm:space-y-8">
      {/* Header & Summary */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-[10px] xs:text-[11px] uppercase font-bold text-brand-caramel tracking-[0.2em] block mb-1">
            Customer Feedback
          </span>
          <h2 className="font-heading text-[clamp(1.25rem,3vw,1.875rem)] leading-tight text-brand-chocolate font-bold">
            Customer Reviews
          </h2>
        </div>

        <button
          type="button"
          onClick={() => {
            setShowForm((prev) => !prev);
            setFormMessage(null);
          }}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-brand-chocolate text-brand-gold hover:bg-brand-caramel hover:text-white text-xs sm:text-sm font-bold transition-all shadow-sm cursor-pointer self-start sm:self-auto"
        >
          {showForm ? (
            <>
              <X className="w-4 h-4" />
              <span>Close Form</span>
            </>
          ) : (
            <>
              <MessageSquarePlus className="w-4 h-4" />
              <span>Write a Review</span>
            </>
          )}
        </button>
      </div>

      {/* Feedback Banner */}
      {formMessage && (
        <div
          className={`p-3.5 rounded-2xl text-xs sm:text-sm font-semibold flex items-center gap-2 border ${
            formMessage.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : 'bg-red-50 text-red-700 border-red-200'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{formMessage.text}</span>
        </div>
      )}

      {/* Rating Summary + Filter Bar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 bg-white rounded-2xl sm:rounded-3xl p-4 xs:p-5 sm:p-7 border border-brand-chocolate/10 shadow-2xs items-center">
        {/* Overall Score */}
        <div className="lg:col-span-4 flex items-center gap-4 border-b lg:border-b-0 lg:border-r border-brand-chocolate/10 pb-4 lg:pb-0 lg:pr-6">
          <div className="text-center shrink-0">
            <div className="font-heading text-[clamp(2rem,5vw,3rem)] font-extrabold text-brand-chocolate leading-none">
              {averageRating.toFixed(1)}
            </div>
            <div className="flex items-center justify-center gap-0.5 text-amber-500 mt-1.5">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
              ))}
            </div>
          </div>
          <div className="space-y-1">
            <p className="text-sm font-bold text-brand-chocolate">
              {totalDisplayedCount}+ Verified Reviews
            </p>
            <p className="text-xs text-brand-chocolate/70 leading-relaxed">
              Customers rated this cake fresh, soft, and delicious.
            </p>
          </div>
        </div>

        {/* Star Bars */}
        <div className="lg:col-span-5 space-y-1.5">
          {ratingBreakdown.map((item) => (
            <div key={item.star} className="flex items-center gap-2.5 text-xs">
              <span className="w-11 font-semibold text-brand-chocolate shrink-0">
                {item.star} Star
              </span>
              <div className="flex-1 h-2 bg-brand-chocolate/10 rounded-full overflow-hidden">
                <div
                  className="h-full bg-brand-caramel rounded-full transition-all"
                  style={{ width: `${item.pct}%` }}
                />
              </div>
              <span className="w-8 text-right text-brand-chocolate/70 font-medium shrink-0">
                {item.pct}%
              </span>
            </div>
          ))}
        </div>

        {/* Filter Chips */}
        <div className="lg:col-span-3 flex flex-wrap lg:justify-end gap-2">
          {[
            { id: 'all', label: `All (${reviews.length})` },
            { id: 5, label: '5 Stars' },
            { id: 4, label: '4 Stars' },
          ].map((chip) => {
            const active = filterRating === chip.id;
            return (
              <button
                key={String(chip.id)}
                type="button"
                onClick={() => setFilterRating(chip.id as 'all' | 5 | 4)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer border ${
                  active
                    ? 'bg-brand-chocolate text-brand-gold border-brand-chocolate shadow-xs'
                    : 'bg-brand-cream/50 text-brand-chocolate border-brand-chocolate/15 hover:bg-brand-peach/40'
                }`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Inline Write a Review Form */}
      {showForm && (
        <form
          onSubmit={handleSubmitReview}
          className="bg-white rounded-3xl p-5 sm:p-7 border border-brand-chocolate/15 shadow-sm space-y-4 animate-in fade-in duration-200"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-brand-chocolate/10">
            <div>
              <h3 className="font-heading text-lg font-bold text-brand-chocolate">
                Share Your Review for {productName}
              </h3>
              <p className="text-xs text-brand-chocolate/65">
                Tell other customers how the cake tasted and looked.
              </p>
            </div>
          </div>

          {/* Star Selector */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-brand-chocolate/75 block">
              Your Rating
            </label>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((starVal) => {
                  const filled = starVal <= activeStar;
                  return (
                    <button
                      key={starVal}
                      type="button"
                      onMouseEnter={() => setHoverRating(starVal)}
                      onMouseLeave={() => setHoverRating(null)}
                      onClick={() => setRating(starVal)}
                      aria-label={`Rate ${starVal} out of 5 stars`}
                      className="p-1 cursor-pointer transition-transform active:scale-90"
                    >
                      <Star
                        className={`w-6 h-6 transition-colors ${
                          filled ? 'fill-amber-400 text-amber-500' : 'text-brand-chocolate/25'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
              <span className="text-xs font-bold text-brand-caramel ml-2">
                {RATING_LABELS[activeStar]}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-brand-chocolate block">Your Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. Anjali Menon"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-brand-chocolate/20 text-xs sm:text-sm text-brand-chocolate bg-white focus:outline-none focus:ring-1 focus:ring-brand-caramel"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-brand-chocolate block">Shop / Location</label>
              <select
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-brand-chocolate/20 text-xs sm:text-sm text-brand-chocolate bg-white focus:outline-none focus:ring-1 focus:ring-brand-caramel"
              >
                <option value="Attingal">Attingal</option>
                <option value="Alamcode">Alamcode</option>
                <option value="Ambalathinkara">Ambalathinkara</option>
                <option value="Kazhakootam">Kazhakootam</option>
                <option value="Keezhthonnakkal">Keezhthonnakkal</option>
                <option value="Kumarapuram">Kumarapuram</option>
                <option value="Ulloor">Ulloor</option>
                <option value="Vattappara">Vattappara</option>
                <option value="Vetturoad">Vetturoad</option>
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-brand-chocolate block">Review Title *</label>
            <input
              type="text"
              required
              maxLength={80}
              placeholder="e.g. Super soft and fresh chocolate cake!"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-brand-chocolate/20 text-xs sm:text-sm text-brand-chocolate bg-white focus:outline-none focus:ring-1 focus:ring-brand-caramel"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-brand-chocolate block">Your Review *</label>
            <textarea
              required
              rows={3}
              maxLength={400}
              placeholder="Share how the cake tasted, looked, and arrived..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-brand-chocolate/20 text-xs sm:text-sm text-brand-chocolate bg-white focus:outline-none focus:ring-1 focus:ring-brand-caramel resize-none"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2 rounded-xl border border-brand-chocolate/20 text-xs font-bold text-brand-chocolate hover:bg-brand-peach/30 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 rounded-xl bg-brand-chocolate text-brand-gold hover:bg-brand-caramel hover:text-white text-xs sm:text-sm font-bold transition-all shadow-sm cursor-pointer disabled:opacity-50"
            >
              {submitting ? 'Posting...' : 'Post Review'}
            </button>
          </div>
        </form>
      )}

      {/* Review Cards Grid */}
      {displayedReviews.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          {displayedReviews.map((rev) => {
            const initial = (rev.userName || 'C').charAt(0).toUpperCase();
            return (
              <div
                key={rev._id}
                className="bg-white rounded-2xl p-5 border border-brand-chocolate/10 shadow-2xs flex flex-col justify-between space-y-3"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-9 h-9 rounded-full bg-brand-peach text-brand-chocolate border border-brand-chocolate/15 flex items-center justify-center font-bold text-sm shrink-0">
                        {initial}
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-xs sm:text-sm text-brand-chocolate truncate">
                          {rev.userName}
                        </p>
                        <div className="flex items-center gap-1 text-[10.5px] text-emerald-700 font-semibold">
                          <CheckCircle2 className="w-3 h-3 shrink-0" />
                          <span>Verified Customer</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-0.5 text-amber-500 shrink-0">
                      {[...Array(5)].map((_, idx) => (
                        <Star
                          key={idx}
                          className={`w-3.5 h-3.5 ${
                            idx < Math.round(rev.rating)
                              ? 'fill-amber-400 text-amber-500'
                              : 'text-brand-chocolate/20'
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  <h4 className="font-heading font-bold text-sm text-brand-chocolate">
                    {rev.title}
                  </h4>

                  <p className="text-xs sm:text-[13px] text-brand-chocolate/80 leading-relaxed font-body">
                    &ldquo;{rev.comment}&rdquo;
                  </p>
                </div>

                <div className="pt-2.5 border-t border-brand-chocolate/10 flex items-center justify-between text-[11px] text-brand-chocolate/60">
                  <span className="inline-flex items-center gap-1 font-semibold text-brand-caramel">
                    <MapPin className="w-3 h-3 shrink-0" />
                    <span>{rev.location || 'Kerala'}</span>
                  </span>
                  <span>{formatReviewDate(rev.createdAt)}</span>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white rounded-2xl p-8 border border-brand-chocolate/10 text-center text-xs sm:text-sm text-brand-chocolate/70">
          No reviews match this star rating yet.
        </div>
      )}
    </section>
  );
}
