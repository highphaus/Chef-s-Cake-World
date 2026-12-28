'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Cake, Download, Calendar, MapPin, ArrowLeft } from 'lucide-react';
import { fetchApi } from '@/lib/api';

export default function CustomCakeViewPage() {
  const params = useParams();
  const ref = String(params?.ref || '').trim();
  const [request, setRequest] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!ref) return;
    let localMatch: any = null;
    try {
      const raw = localStorage.getItem('ccw_custom_cake_requests');
      const parsed = raw ? JSON.parse(raw) : [];
      if (Array.isArray(parsed)) {
        localMatch = parsed.find((r: any) => r?.requestNumber === ref) || null;
      }
    } catch {
      localMatch = null;
    }
    if (localMatch) setRequest(localMatch);

    fetchApi<{ success: boolean; customRequest: any }>(
      `/custom-cakes/public/${encodeURIComponent(ref)}`
    )
      .then((res) => {
        if (res?.success && res.customRequest) {
          setRequest(res.customRequest);
        }
      })
      .catch(() => null)
      .finally(() => setLoading(false));
  }, [ref]);

  if (loading && !request) {
    return (
      <div className="py-24 text-center space-y-3">
        <div className="w-10 h-10 border-4 border-brand-caramel border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs font-semibold text-brand-chocolate">Loading custom cake reference photos...</p>
      </div>
    );
  }

  if (!request) {
    return (
      <div className="max-w-md mx-auto py-24 px-4 text-center space-y-4">
        <h1 className="font-heading text-2xl text-brand-chocolate font-bold">
          Custom Cake Design Not Found
        </h1>
        <p className="text-xs text-brand-chocolate/70">
          Reference <strong>{ref}</strong> could not be located.
        </p>
        <Link
          href="/custom-cakes"
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-brand-chocolate text-brand-gold text-xs font-bold"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Design a Custom Cake</span>
        </Link>
      </div>
    );
  }

  const images: string[] = Array.isArray(request.referenceImages) ? request.referenceImages : [];

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 sm:py-12 space-y-6">
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-brand-chocolate/12 shadow-cake-soft space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-brand-chocolate/10">
          <div>
            <span className="text-[11px] uppercase font-bold tracking-wider text-brand-caramel block">
              Custom Cake Reference Sheet
            </span>
            <h1 className="font-heading text-2xl font-extrabold text-brand-chocolate">
              {request.occasion} Cake &bull; {request.requestNumber}
            </h1>
          </div>
          <span className="px-3 py-1 rounded-full bg-brand-peach text-brand-chocolate text-xs font-bold uppercase">
            {request.status || 'SUBMITTED'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-brand-chocolate/80">
          <div className="space-y-1.5">
            <p className="flex items-center gap-1.5">
              <Cake className="w-4 h-4 text-brand-caramel shrink-0" />
              <span>
                <strong>Flavour:</strong> {request.flavour} &bull; <strong>Weight:</strong> {request.weight} &bull;{' '}
                <strong>{request.isEggless ? '100% Eggless' : 'With Egg'}</strong>
              </span>
            </p>
            <p className="flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-brand-caramel shrink-0" />
              <span>
                <strong>Event Date:</strong> {request.deliveryDate}
              </span>
            </p>
            <p className="flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-brand-caramel shrink-0" />
              <span>
                <strong>Location:</strong> {request.deliveryLocation} (PIN {request.pincode})
              </span>
            </p>
          </div>
          <div className="p-3.5 rounded-2xl bg-brand-cream/50 border border-brand-chocolate/10">
            <span className="text-[10px] font-bold uppercase text-brand-caramel block mb-1">
              Design Description
            </span>
            <p className="whitespace-pre-line text-brand-chocolate leading-relaxed">
              {request.cakeDesignDescription}
            </p>
          </div>
        </div>

        {images.length > 0 && (
          <div className="space-y-3 pt-2">
            <h2 className="font-heading text-base font-bold text-brand-chocolate">
              Customer Reference Cake Photos ({images.length})
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {images.map((imgSrc, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl overflow-hidden border border-brand-chocolate/15 bg-brand-cream/40 space-y-2 p-2"
                >
                  <img
                    src={imgSrc}
                    alt={`Custom cake reference ${idx + 1}`}
                    className="w-full max-h-[380px] object-contain rounded-xl bg-white"
                  />
                  <div className="flex items-center justify-between px-1 text-[11px]">
                    <span className="font-bold text-brand-chocolate">Photo {idx + 1}</span>
                    <a
                      href={imgSrc}
                      download={`custom-cake-${request.requestNumber}-${idx + 1}.jpg`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-bold text-brand-caramel hover:underline"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download</span>
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
