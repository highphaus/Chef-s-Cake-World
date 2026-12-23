'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ImagePlus, ShoppingBag, Check, ArrowRight, X } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import CustomCakeGalleryModal from '@/components/custom-cakes/CustomCakeGalleryModal';
import {
  CUSTOM_INSPIRATION_PRESETS,
  calculateCustomCakeEstimate,
  compressCakeImageToDataUrl,
} from '@/lib/customCakeConfig';

/** Minimal wide homepage custom cake ordering card with free-text inputs and optional Add Image upload. */
export default function HomeCustomCakeSection() {
  const { addToCart } = useCart();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [occasion, setOccasion] = useState('');
  const [flavour, setFlavour] = useState('');
  const [weight, setWeight] = useState('');
  const [isEggless, setIsEggless] = useState(true);
  const [cakeMessage, setCakeMessage] = useState('');
  const [uploadedPhoto, setUploadedPhoto] = useState<{ src: string; label: string } | null>(null);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [adding, setAdding] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const cleanOccasion = occasion.trim() || 'Celebration';
  const cleanFlavour = flavour.trim() || 'Custom Flavour';
  const cleanWeight = weight.trim() || '2 kg';
  const shortWeight = cleanWeight.split(' (')[0] || cleanWeight;
  const estimatedPrice = calculateCustomCakeEstimate(cleanWeight, 'Classic Round', isEggless);

  const handleSelectPresetImage = (preset: { src: string; label: string }) => {
    setUploadError('');
    if (uploadedPhoto?.src === preset.src) {
      setUploadedPhoto(null);
      return;
    }
    setUploadedPhoto({ src: preset.src, label: preset.label });
  };

  const handleFilePick = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    setUploadError('');

    if (!file.type.startsWith('image/')) {
      setUploadError('Please select a PNG, JPG, or WebP image.');
      return;
    }
    if (file.size > 12 * 1024 * 1024) {
      setUploadError('Image exceeds 12 MB limit.');
      return;
    }

    setUploading(true);
    try {
      const compressed = await compressCakeImageToDataUrl(file);
      setUploadedPhoto({ src: compressed, label: file.name });
    } catch {
      setUploadError('Could not load that image.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleOrderCustomCake = async (e: React.FormEvent) => {
    e.preventDefault();
    if (adding) return;

    const noteParts = [
      cakeMessage.trim() ? `Message: "${cakeMessage.trim()}"` : '',
      uploadedPhoto ? `Image: ${uploadedPhoto.label}` : '',
    ].filter(Boolean);

    setAdding(true);
    try {
      await addToCart(
        {
          productId: `custom-cake-${Date.now()}`,
          productName: `Custom ${cleanOccasion} Cake`,
          productImage: uploadedPhoto?.src || '',
          productSlug: 'custom-cake',
          selectedWeight: shortWeight,
          selectedFlavour: cleanFlavour,
          isEggless,
          customMessage: noteParts.join(' • ').slice(0, 120),
          unitPrice: estimatedPrice,
          quantity: 1,
        },
        true
      );
      setJustAdded(true);
      setTimeout(() => setJustAdded(false), 2000);
    } finally {
      setAdding(false);
    }
  };

  return (
    <section id="customize-cake-ordering" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="mb-4 sm:mb-6 pb-2.5 border-b border-brand-chocolate/10 flex items-end justify-between gap-2">
        <div>
          <span className="text-[10px] uppercase font-extrabold text-[#853205] tracking-[0.2em] block mb-0.5">
            Custom Cake
          </span>
          <h2 className="font-heading text-[clamp(1.25rem,2.6vw,1.875rem)] text-brand-chocolate font-extrabold leading-tight">
            Customize &amp; Order
          </h2>
        </div>
        <Link
          href="/custom-cakes"
          className="text-xs font-bold text-[#853205] hover:text-brand-chocolate inline-flex items-center gap-1 shrink-0"
        >
          <span>Custom Quote</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <form
        onSubmit={handleOrderCustomCake}
        className="w-full rounded-2xl sm:rounded-3xl bg-white border border-brand-chocolate/12 shadow-cake-soft p-5 sm:p-7 lg:p-8 flex flex-col md:flex-row gap-6 lg:gap-8 items-stretch"
      >
        {/* Left: Wide Clean Empty Add Image Upload Box */}
        <div className="w-full md:w-64 lg:w-72 shrink-0 flex flex-col justify-center space-y-2">
          <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-brand-cream/60 border-2 border-dashed border-brand-chocolate/20 hover:border-brand-caramel transition-colors">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={(e) => handleFilePick(e.target.files)}
            />
            {uploadedPhoto ? (
              <>
                <img
                  src={uploadedPhoto.src}
                  alt={uploadedPhoto.label}
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => setUploadedPhoto(null)}
                  aria-label="Remove image"
                  className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-black/65 hover:bg-rose-600 text-white flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute bottom-2.5 left-2.5 right-2.5 py-2 px-3 rounded-xl bg-black/70 hover:bg-brand-chocolate text-white text-xs font-bold flex items-center justify-center gap-1.5 backdrop-blur-xs transition-colors cursor-pointer"
                >
                  <ImagePlus className="w-4 h-4 text-brand-gold" />
                  <span>{uploading ? 'Loading...' : 'Change Image'}</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full h-full flex flex-col items-center justify-center gap-2.5 p-5 text-center text-brand-chocolate hover:bg-brand-peach/30 transition-colors cursor-pointer"
              >
                <div className="w-12 h-12 rounded-full bg-white border border-brand-chocolate/15 flex items-center justify-center text-brand-caramel shadow-2xs">
                  <ImagePlus className="w-5 h-5" />
                </div>
                <span className="text-sm font-bold">
                  {uploading ? 'Adding...' : 'Add Image'}
                </span>
                <span className="text-[11px] text-brand-chocolate/55">
                  Upload cake photo (optional)
                </span>
              </button>
            )}
          </div>

          {uploadError && (
            <p className="text-[11px] font-semibold text-rose-700">{uploadError}</p>
          )}
        </div>

        {/* Right: Balanced Wide Minimal Controls */}
        <div className="flex-1 w-full flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
              <div>
                <label className="text-[11px] font-bold text-brand-chocolate/75 block mb-1">Occasion *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Birthday, Wedding"
                  value={occasion}
                  onChange={(e) => setOccasion(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-brand-chocolate/20 text-xs sm:text-sm font-medium text-brand-chocolate bg-white focus:outline-none focus:ring-1 focus:ring-brand-caramel"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-brand-chocolate/75 block mb-1">Flavour *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Belgian Chocolate, Red Velvet"
                  value={flavour}
                  onChange={(e) => setFlavour(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-brand-chocolate/20 text-xs sm:text-sm font-medium text-brand-chocolate bg-white focus:outline-none focus:ring-1 focus:ring-brand-caramel"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-brand-chocolate/75 block mb-1">Weight *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 1 kg, 2 kg, 500 g"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-brand-chocolate/20 text-xs sm:text-sm font-medium text-brand-chocolate bg-white focus:outline-none focus:ring-1 focus:ring-brand-caramel"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4 items-end">
              <div>
                <label className="text-[11px] font-bold text-brand-chocolate/75 block mb-1">Preference</label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setIsEggless(true)}
                    className={`flex-1 py-2.5 rounded-xl text-xs sm:text-sm font-bold border cursor-pointer transition-colors ${
                      isEggless
                        ? 'bg-emerald-700 text-white border-emerald-700'
                        : 'bg-white text-brand-chocolate border-brand-chocolate/20'
                    }`}
                  >
                    Eggless
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsEggless(false)}
                    className={`flex-1 py-2.5 rounded-xl text-xs sm:text-sm font-bold border cursor-pointer transition-colors ${
                      !isEggless
                        ? 'bg-brand-chocolate text-brand-gold border-brand-chocolate'
                        : 'bg-white text-brand-chocolate border-brand-chocolate/20'
                    }`}
                  >
                    With Egg
                  </button>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-brand-chocolate/75 block mb-1">Message on Cake</label>
                <input
                  type="text"
                  maxLength={40}
                  placeholder="e.g. Happy Birthday..."
                  value={cakeMessage}
                  onChange={(e) => setCakeMessage(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-brand-chocolate/20 text-xs sm:text-sm text-brand-chocolate bg-white focus:outline-none focus:ring-1 focus:ring-brand-caramel"
                />
              </div>
            </div>

            {/* Choose Cake Image to Customize */}
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                <label className="text-[11px] font-bold text-brand-chocolate/75 block">
                  Choose Cake Image (Optional)
                </label>
                <div className="flex items-center gap-3">
                  {uploadedPhoto && (
                    <button
                      type="button"
                      onClick={() => setUploadedPhoto(null)}
                      className="text-[11px] font-bold text-rose-700 hover:underline cursor-pointer"
                    >
                      Clear Selection
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setGalleryOpen(true)}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-[#853205] hover:text-brand-chocolate cursor-pointer"
                  >
                    <span>Explore More ({CUSTOM_INSPIRATION_PRESETS.length})</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                {CUSTOM_INSPIRATION_PRESETS.slice(0, 8).map((preset) => {
                  const isSelected = uploadedPhoto?.src === preset.src;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleSelectPresetImage(preset)}
                      title={preset.label}
                      className={`group/preset relative aspect-square rounded-lg overflow-hidden border transition-all cursor-pointer ${
                        isSelected
                          ? 'border-brand-chocolate ring-2 ring-brand-chocolate shadow-sm'
                          : 'border-brand-chocolate/15 hover:border-brand-caramel opacity-90 hover:opacity-100'
                      }`}
                    >
                      <Image
                        src={preset.src}
                        alt={preset.label}
                        fill
                        sizes="72px"
                        quality={75}
                        loading="lazy"
                        className="object-cover group-hover/preset:scale-105 transition-transform duration-300"
                      />
                      {isSelected && (
                        <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-brand-chocolate text-brand-gold flex items-center justify-center shadow-xs">
                          <Check className="w-2.5 h-2.5" />
                        </span>
                      )}
                      <span className="sr-only">{preset.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="pt-3.5 border-t border-brand-chocolate/10 flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-[10px] font-bold uppercase text-brand-caramel block">Estimate</span>
              <span className="font-heading text-2xl font-black text-brand-chocolate">₹{estimatedPrice}</span>
            </div>

            <button
              type="submit"
              disabled={adding}
              className={`px-7 py-3 rounded-full font-bold text-xs sm:text-sm transition-all shadow-sm flex items-center gap-2 cursor-pointer active:scale-95 ${
                justAdded
                  ? 'bg-emerald-600 text-white'
                  : 'bg-brand-chocolate text-brand-gold hover:bg-brand-caramel hover:text-white'
              }`}
            >
              {justAdded ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Added</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-4 h-4" />
                  <span>{adding ? 'Adding...' : 'Order Custom Cake'}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </form>

      <CustomCakeGalleryModal
        isOpen={galleryOpen}
        onClose={() => setGalleryOpen(false)}
        selectedSrcs={uploadedPhoto ? [uploadedPhoto.src] : []}
        onSelectPreset={handleSelectPresetImage}
      />
    </section>
  );
}
