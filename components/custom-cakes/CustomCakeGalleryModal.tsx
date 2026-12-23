'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import { X, Check, Search, Images } from 'lucide-react';
import { CUSTOM_INSPIRATION_PRESETS, type InspirationPreset } from '@/lib/customCakeConfig';

interface CustomCakeGalleryModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedSrcs: string[];
  onSelectPreset: (preset: InspirationPreset) => void;
  multiSelect?: boolean;
  maxSelection?: number;
}

/** Lightbox gallery modal allowing users to browse and pick custom cake images at full size. */
export default function CustomCakeGalleryModal({
  isOpen,
  onClose,
  selectedSrcs,
  onSelectPreset,
  multiSelect = false,
  maxSelection = 4,
}: CustomCakeGalleryModalProps) {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  const filteredPresets = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return CUSTOM_INSPIRATION_PRESETS;
    return CUSTOM_INSPIRATION_PRESETS.filter((p) => p.label.toLowerCase().includes(q));
  }, [query]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6 bg-black/65 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Explore Custom Cake Images"
    >
      <div
        className="w-full max-w-4xl max-h-[88vh] bg-brand-cream rounded-2xl sm:rounded-3xl border border-brand-chocolate/15 shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-4 sm:px-6 py-4 bg-white border-b border-brand-chocolate/10 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-brand-peach flex items-center justify-center text-[#853205]">
              <Images className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-heading text-base sm:text-lg font-extrabold text-brand-chocolate leading-tight">
                Explore Custom Cake Designs
              </h3>
              <p className="text-[11px] sm:text-xs text-brand-chocolate/65">
                {multiSelect
                  ? `Tap to select up to ${maxSelection} cake images (${selectedSrcs.length}/${maxSelection} selected)`
                  : 'Click any cake image below to customize your order'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 ml-auto">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-brand-chocolate/45 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search cake image..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-40 sm:w-52 pl-8 pr-3 py-1.5 rounded-full border border-brand-chocolate/20 bg-brand-cream/50 text-xs text-brand-chocolate focus:outline-none focus:ring-1 focus:ring-brand-caramel"
              />
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close gallery"
              className="w-8 h-8 rounded-full bg-brand-cream hover:bg-brand-chocolate text-brand-chocolate hover:text-brand-gold flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Cake Grid */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1">
          {filteredPresets.length === 0 ? (
            <p className="text-center text-sm text-brand-chocolate/65 py-12">
              No matching cake designs found for &ldquo;{query}&rdquo;.
            </p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
              {filteredPresets.map((preset) => {
                const isSelected = selectedSrcs.includes(preset.src);
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      onSelectPreset(preset);
                      if (!multiSelect) onClose();
                    }}
                    className={`group flex flex-col text-left rounded-md overflow-hidden bg-white border p-2 transition-all cursor-pointer hover:-translate-y-0.5 ${
                      isSelected
                        ? 'border-brand-chocolate ring-2 ring-brand-chocolate shadow-md'
                        : 'border-brand-chocolate/12 hover:border-brand-caramel shadow-2xs hover:shadow-md'
                    }`}
                  >
                    <div className="relative aspect-[4/5] w-full overflow-hidden rounded-sm bg-[#FAF6F0]">
                      <Image
                        src={preset.src}
                        alt={preset.label}
                        fill
                        sizes="(max-width: 640px) 180px, 220px"
                        quality={82}
                        loading="lazy"
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      {isSelected && (
                        <span className="absolute top-2 right-2 w-6 h-6 rounded-full bg-brand-chocolate text-brand-gold flex items-center justify-center shadow-sm">
                          <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                        </span>
                      )}
                    </div>
                    <div className="pt-2 px-0.5 flex items-center justify-between gap-1.5">
                      <span className="font-heading font-bold text-xs text-brand-chocolate truncate">
                        {preset.label}
                      </span>
                      <span className="text-[10px] font-bold text-[#853205] shrink-0">
                        {isSelected ? 'Selected' : 'Select'}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-4 sm:px-6 py-3 bg-white border-t border-brand-chocolate/10 flex items-center justify-between gap-3 shrink-0">
          <span className="text-xs text-brand-chocolate/65">
            {CUSTOM_INSPIRATION_PRESETS.length} cake designs available
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-full bg-brand-chocolate text-brand-gold hover:bg-brand-caramel hover:text-white text-xs font-bold transition-colors cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
