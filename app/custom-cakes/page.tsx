'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  Upload,
  CheckCircle2,
  AlertCircle,
  ImagePlus,
  X,
  Link2,
  ShoppingBag,
  MapPin,
  Phone,
  MessageCircle,
} from 'lucide-react';
import { api } from '@/lib/api';
import { trackMetaEvent } from '@/components/analytics/MetaPixel';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { useBranch } from '@/context/BranchContext';
import { useSavedAddresses } from '@/hooks/useSavedAddresses';
import { findNearestBranchByPincode, formatWhatsAppDigits } from '@/lib/branchesData';
import {
  compressCakeImageToDataUrl as compressImageToDataUrl,
  resolveWhatsAppImageUrl,
  shareCustomImagesWithText,
  imageSourceToFile,
} from '@/lib/customCakeConfig';
import { formatSeasonDateLabel, getResumeDateLabel } from '@/lib/customCakeVisibility';

interface ReferenceImageItem {
  id: string;
  src: string;
  label: string;
  source: 'upload' | 'url';
}

export default function CustomCakesPage() {
  const { addToCart } = useCart();
  const { user } = useAuth();
  const {
    branches: contextBranches,
    pincode: savedPincode,
    selectedBranch,
    applyPincode,
    customCakeEnabled,
    customCakeStatus,
  } = useBranch();
  const { addresses: savedAddresses, defaultAddress } = useSavedAddresses(user);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState({
    customerName: '',
    mobile: '',
    email: '',
    occasion: '',
    flavour: '',
    weight: '',
    shape: '',
    theme: '',
    cakeInscription: '',
    isEggless: true,
    cakeDesignDescription: '',
    referenceImageUrl: '',
    deliveryDate: '',
    deliveryLocation: '',
    pincode: '',
    preferredBranchId: '',
  });

  const [selectedImages, setSelectedImages] = useState<ReferenceImageItem[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadingFiles, setUploadingFiles] = useState(false);
  const [imageNotice, setImageNotice] = useState('');
  const [loading, setLoading] = useState(false);
  const [submittedRequest, setSubmittedRequest] = useState<any>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setFormData((prev) => ({
      ...prev,
      customerName: prev.customerName || defaultAddress?.fullName || user?.name || '',
      mobile: prev.mobile || defaultAddress?.phone || user?.phone || '',
      email: prev.email || user?.email || '',
      pincode: prev.pincode || defaultAddress?.pincode || savedPincode || '',
      deliveryLocation:
        prev.deliveryLocation ||
        (defaultAddress
          ? [defaultAddress.house, defaultAddress.street, defaultAddress.area, defaultAddress.city]
              .filter(Boolean)
              .join(', ')
          : ''),
      preferredBranchId: selectedBranch?._id || selectedBranch?.branchCode || prev.preferredBranchId,
    }));
  }, [savedPincode, selectedBranch, user, defaultAddress]);

  const handleFilesSelected = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setImageNotice('');
    const remainingSlots = 4 - selectedImages.length;
    if (remainingSlots <= 0) {
      setImageNotice('Maximum 4 reference images allowed. Remove one to add another.');
      return;
    }

    const picked = Array.from(files).filter((f) => f.type.startsWith('image/')).slice(0, remainingSlots);
    if (picked.length === 0) {
      setImageNotice('Please select a valid PNG, JPG, or WebP image file.');
      return;
    }

    setUploadingFiles(true);
    try {
      const processed: ReferenceImageItem[] = [];
      for (const file of picked) {
        if (file.size > 12 * 1024 * 1024) {
          setImageNotice(`Skipped ${file.name} (exceeds 12 MB limit).`);
          continue;
        }
        const compressed = await compressImageToDataUrl(file);
        processed.push({
          id: `up-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          src: compressed,
          label: file.name,
          source: 'upload',
        });
      }
      if (processed.length > 0) {
        setSelectedImages((prev) => [...prev, ...processed].slice(0, 4));
      }
    } catch {
      setImageNotice('Could not process one of the selected images. Try another JPG/PNG.');
    } finally {
      setUploadingFiles(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleAddReferenceUrl = () => {
    const trimmed = formData.referenceImageUrl.trim();
    if (!trimmed) return;
    setImageNotice('');
    if (selectedImages.length >= 4) {
      setImageNotice('Maximum 4 reference images allowed.');
      return;
    }
    if (selectedImages.some((item) => item.src === trimmed)) {
      setFormData((prev) => ({ ...prev, referenceImageUrl: '' }));
      return;
    }
    setSelectedImages((prev) => [
      ...prev,
      { id: `url-${Date.now()}`, src: trimmed, label: 'Reference Link', source: 'url' },
    ]);
    setFormData((prev) => ({ ...prev, referenceImageUrl: '' }));
  };

  const removeSelectedImage = (id: string) => {
    setSelectedImages((prev) => prev.filter((item) => item.id !== id));
    setImageNotice('');
  };

  const saveLocalCustomRequest = (reqObj: any) => {
    try {
      const raw = localStorage.getItem('ccw_custom_cake_requests');
      const existing = raw ? JSON.parse(raw) : [];
      const next = [reqObj, ...(Array.isArray(existing) ? existing : [])].slice(0, 20);
      localStorage.setItem('ccw_custom_cake_requests', JSON.stringify(next));
    } catch {
      // Ignore storage quota issues
    }
  };

  const cleanPincode = formData.pincode.replace(/\D/g, '').trim();

  const nearestMatch = useMemo(() => {
    if (cleanPincode.length !== 6) return null;
    return findNearestBranchByPincode(cleanPincode, contextBranches);
  }, [cleanPincode, contextBranches]);

  const cleanOccasion = formData.occasion.trim() || 'Celebration';
  const cleanFlavour = formData.flavour.trim() || 'Custom Flavour';
  const cleanWeight = formData.weight.trim() || '2 kg';
  const cleanShape = formData.shape.trim() || 'Classic Round';

  const handleOrderCustomCakeNow = async () => {
    setError('');
    if (!formData.occasion.trim() || !formData.flavour.trim() || !formData.weight.trim()) {
      setError('Please enter Occasion, Primary Cake Flavour, and Weight before ordering.');
      return;
    }
    if (cleanPincode.length !== 6 || !nearestMatch?.branch) {
      setError('Please enter your 6-digit Delivery PIN Code so your custom cake order goes to the nearest branch.');
      return;
    }
    applyPincode(cleanPincode);
    const shortWeight = cleanWeight.split(' (')[0] || cleanWeight;
    const primaryImage =
      selectedImages[0]?.src ||
      formData.referenceImageUrl.trim() ||
      '';
    const messageParts = [
      formData.cakeInscription.trim(),
      formData.theme.trim() ? `Theme: ${formData.theme.trim()}` : '',
      cleanShape,
      selectedImages.length > 0 ? `${selectedImages.length} design photo(s)` : '',
    ].filter(Boolean);

    setLoading(true);
    try {
      await addToCart(
        {
          productId: `custom-cake-${Date.now()}`,
          productName: `Custom ${cleanOccasion} Cake`,
          productImage: primaryImage,
          productSlug: 'custom-cake',
          selectedWeight: shortWeight,
          selectedFlavour: `${cleanFlavour} (${cleanShape})`,
          isEggless: formData.isEggless,
          customMessage: messageParts.join(' • ').slice(0, 120),
          unitPrice: 0,
          quantity: 1,
        },
        true
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (
      !formData.customerName.trim() ||
      !formData.mobile.trim() ||
      !formData.email.trim() ||
      !formData.occasion.trim() ||
      !formData.cakeDesignDescription.trim() ||
      !formData.deliveryDate ||
      !formData.deliveryLocation.trim()
    ) {
      setError('Please complete all essential fields indicated with an asterisk (*).');
      return;
    }

    if (cleanPincode.length !== 6 || !nearestMatch?.branch) {
      setError('Please enter a valid 6-digit Delivery PIN Code so we can send your custom cake request to the nearest branch.');
      return;
    }

    const imageList = [
      ...selectedImages.map((img) => img.src),
      ...(formData.referenceImageUrl.trim() ? [formData.referenceImageUrl.trim()] : []),
    ].slice(0, 4);

    const composedDescription = formData.cakeInscription.trim()
      ? `${formData.cakeDesignDescription.trim()}\nCake Inscription / Message: "${formData.cakeInscription.trim()}"`
      : formData.cakeDesignDescription.trim();

    setLoading(true);
    applyPincode(cleanPincode);

    const matchedCustomBranch = nearestMatch.branch;
    const generatedRequestNumber = `CCW-CUST-${Date.now().toString().slice(-6)}`;
    const siteOrigin =
      typeof window !== 'undefined' && window.location.origin
        ? window.location.origin
        : 'https://www.chefscakeworld.com';

    const photoLinks = imageList
      .map((imgSrc, idx) =>
        resolveWhatsAppImageUrl(
          imgSrc,
          siteOrigin,
          `/api-proxy/custom-cakes/public/${generatedRequestNumber}/image/${idx}`
        )
      )
      .filter(Boolean);

    const waDigits = formatWhatsAppDigits(matchedCustomBranch.rawPhone || matchedCustomBranch.phone);
    const waLines: Array<string | null> = [
      `Custom Cake: ${cleanOccasion}`,
      `Flavour: ${cleanFlavour}`,
      `Weight: ${cleanWeight} (${formData.isEggless ? 'Eggless' : 'With Egg'})`,
      `Shape: ${cleanShape}`,
      formData.theme.trim() ? `Theme: ${formData.theme.trim()}` : null,
      formData.cakeInscription.trim() ? `Message: ${formData.cakeInscription.trim()}` : null,
      `Notes: ${formData.cakeDesignDescription.trim()}`,
      ...photoLinks.map((lnk, idx) =>
        photoLinks.length === 1 ? `Image: ${lnk}` : `Image ${idx + 1}: ${lnk}`
      ),
      ``,
      `Name: ${formData.customerName.trim()}`,
      `Phone: ${formData.mobile.trim()}`,
      `Date: ${formData.deliveryDate}`,
      `Location: ${formData.deliveryLocation.trim()} - ${cleanPincode}`,
    ];
    const waText = waLines.filter((l): l is string => l !== null).join('\n');
    const waUrl = `https://wa.me/${waDigits}?text=${encodeURIComponent(waText)}`;
    trackMetaEvent('Lead', {
      content_name: `Custom ${cleanOccasion} Cake`,
      content_category: 'Custom Cake',
    });

    const buildFallbackRequest = () => ({
      _id: `local-${Date.now()}`,
      requestNumber: generatedRequestNumber,
      customerName: formData.customerName.trim(),
      occasion: cleanOccasion,
      flavour: cleanFlavour,
      weight: cleanWeight,
      shape: cleanShape,
      theme: formData.theme.trim(),
      isEggless: formData.isEggless,
      cakeDesignDescription: composedDescription,
      referenceImages: imageList,
      deliveryDate: formData.deliveryDate,
      deliveryLocation: formData.deliveryLocation.trim(),
      pincode: cleanPincode,
      email: formData.email.trim(),
      mobile: formData.mobile.trim(),
      assignedBranchName: matchedCustomBranch.name,
      assignedBranchPhone: matchedCustomBranch.phone,
      waText,
      waUrl,
      status: 'SUBMITTED',
    });

    if (typeof window !== 'undefined') {
      window.open(waUrl, '_blank', 'noopener,noreferrer');
    }

    try {
      const payload = {
        ...formData,
        requestNumber: generatedRequestNumber,
        pincode: cleanPincode,
        preferredBranchId:
          matchedCustomBranch._id || matchedCustomBranch.branchCode || formData.preferredBranchId,
        occasion: cleanOccasion,
        flavour: cleanFlavour,
        weight: cleanWeight,
        shape: cleanShape,
        cakeDesignDescription: composedDescription,
        referenceImages: imageList,
      };
      const res = await api.submitCustomCake(payload);
      if (res.success && res.customRequest) {
        if (res?.responseToken && typeof window !== 'undefined') {
          try {
            localStorage.setItem(
              `ccw_quote_token_${res.customRequest.requestNumber}`,
              String(res.responseToken)
            );
          } catch {
            // Ignore storage errors
          }
        }
        const finalReq = {
          ...res.customRequest,
          referenceImages:
            Array.isArray(res.customRequest.referenceImages) && res.customRequest.referenceImages.length > 0
              ? res.customRequest.referenceImages
              : imageList,
          assignedBranchName: matchedCustomBranch.name,
          assignedBranchPhone: matchedCustomBranch.phone,
          waText,
          waUrl,
        };
        saveLocalCustomRequest(finalReq);
        setSubmittedRequest(finalReq);
      } else {
        const fallbackReq = buildFallbackRequest();
        saveLocalCustomRequest(fallbackReq);
        setSubmittedRequest(fallbackReq);
      }
    } catch {
      const fallbackReq = buildFallbackRequest();
      saveLocalCustomRequest(fallbackReq);
      setSubmittedRequest(fallbackReq);
    } finally {
      setLoading(false);
    }
  };

  if (!customCakeEnabled) {
    const isSeasonal = customCakeStatus.reason === 'season_active';
    const seasonTitle = customCakeStatus.seasonName || 'This Festive Season';
    const resumeDate = getResumeDateLabel(customCakeStatus.hiddenUntil);
    const endDate = formatSeasonDateLabel(customCakeStatus.hiddenUntil);
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 sm:py-24 text-center space-y-5">
        <div className="bg-white rounded-3xl p-8 sm:p-12 border border-brand-chocolate/12 shadow-cake-soft space-y-4">
          <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-brand-chocolate">
            {isSeasonal
              ? `Custom Cake Ordering is Paused for ${seasonTitle}`
              : 'Custom Cake Ordering is Currently Paused'}
          </h1>
          <p className="text-xs sm:text-sm text-brand-chocolate/75 max-w-md mx-auto leading-relaxed">
            {isSeasonal && endDate
              ? `Due to high festive demand during ${seasonTitle}, custom cake orders are temporarily paused until ${endDate}${resumeDate ? ` and will automatically reopen on ${resumeDate}` : ''}. Please explore our signature celebration cakes or contact your nearest branch directly.`
              : 'Our custom cake design form is temporarily hidden by our bakery team. Please explore our signature celebration cakes or contact your nearest branch directly.'}
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              href="/cakes"
              className="px-6 py-2.5 rounded-full bg-brand-chocolate text-brand-gold font-bold text-xs sm:text-sm hover:bg-brand-caramel hover:text-white transition-colors"
            >
              Browse Cakes
            </Link>
            <Link
              href="/contactus"
              className="px-6 py-2.5 rounded-full bg-brand-cream border border-brand-chocolate/20 text-brand-chocolate font-bold text-xs sm:text-sm hover:bg-brand-peach transition-colors"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-3 xs:px-4 sm:px-6 lg:px-8 py-6 sm:py-12 space-y-10 sm:space-y-14">
      {/* Header Banner */}
      <div className="text-center max-w-3xl mx-auto space-y-3 sm:space-y-4">
        <h1 className="font-heading text-[clamp(1.625rem,4vw,2.75rem)] leading-tight text-brand-chocolate">
          Design Your Dream Custom Cake
        </h1>
        <p className="text-xs sm:text-base text-brand-chocolate/80 leading-relaxed font-body">
          Every celebration has a unique story. Share your theme, flavors, guest size, and reference photos.
          Our master cake chefs will review your concept and craft a personalized quote within 3 hours.
        </p>
      </div>

      {/* Workflow Steps Visual */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 p-4 xs:p-5 sm:p-6 rounded-2xl sm:rounded-3xl bg-white border border-brand-chocolate/10 shadow-cake-soft text-center text-xs">
        <div className="p-3 space-y-1.5">
          <div className="w-8 h-8 rounded-full bg-brand-chocolate text-brand-gold font-bold flex items-center justify-center mx-auto text-sm">
            1
          </div>
          <h4 className="font-bold text-brand-chocolate">Submit Vision</h4>
          <p className="text-brand-chocolate/70">Share theme, flavor preferences, and date</p>
        </div>

        <div className="p-3 space-y-1.5">
          <div className="w-8 h-8 rounded-full bg-brand-caramel text-white font-bold flex items-center justify-center mx-auto text-sm">
            2
          </div>
          <h4 className="font-bold text-brand-chocolate">Chef Review &amp; Quote</h4>
          <p className="text-brand-chocolate/70">Our head decorator calculates custom quotation</p>
        </div>

        <div className="p-3 space-y-1.5">
          <div className="w-8 h-8 rounded-full bg-brand-peach text-brand-chocolate font-bold flex items-center justify-center mx-auto text-sm">
            3
          </div>
          <h4 className="font-bold text-brand-chocolate">Approve &amp; Confirm</h4>
          <p className="text-brand-chocolate/70">Review custom quote and confirm order</p>
        </div>

        <div className="p-3 space-y-1.5">
          <div className="w-8 h-8 rounded-full bg-brand-caramel text-white font-bold flex items-center justify-center mx-auto text-sm">
            4
          </div>
          <h4 className="font-bold text-brand-chocolate">Fresh Handcrafting</h4>
          <p className="text-brand-chocolate/70">Baked fresh and delivered at scheduled time</p>
        </div>
      </div>

      {/* Form or Success State */}
      {submittedRequest ? (
        <div className="p-8 sm:p-12 rounded-3xl bg-white border border-brand-chocolate/15 shadow-cake-hover text-center space-y-6 max-w-2xl mx-auto">
          <div className="w-16 h-16 rounded-full bg-brand-peach text-brand-chocolate flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-10 h-10 text-brand-caramel" />
          </div>

          <div className="space-y-2">
            <span className="text-xs uppercase font-bold text-brand-caramel tracking-wider">
              Request Received Successfully
            </span>
            <h2 className="font-heading text-2xl sm:text-3xl text-brand-chocolate">
              Inquiry Ref: {submittedRequest.requestNumber}
            </h2>
            <p className="text-sm text-brand-chocolate/80">
              Thank you, <strong>{submittedRequest.customerName}</strong>! Our head cake designer is evaluating your
              design specifications for your {submittedRequest.occasion} cake.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-brand-cream/50 border border-brand-chocolate/10 text-xs text-left space-y-2 text-brand-chocolate">
            <div className="flex justify-between">
              <span className="font-semibold text-brand-chocolate/70">Occasion:</span>
              <span className="font-bold">{submittedRequest.occasion}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-semibold text-brand-chocolate/70">Flavour &amp; Weight:</span>
              <span className="font-bold">{submittedRequest.flavour} &bull; {submittedRequest.weight}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-semibold text-brand-chocolate/70">Required Delivery Date:</span>
              <span className="font-bold">{submittedRequest.deliveryDate}</span>
            </div>
            {submittedRequest.assignedBranchName && (
              <div className="flex justify-between">
                <span className="font-semibold text-brand-chocolate/70">Assigned Branch:</span>
                <span className="font-bold text-emerald-700">{submittedRequest.assignedBranchName}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="font-semibold text-brand-chocolate/70">Status:</span>
              <span className="px-2 py-0.5 rounded bg-brand-peach text-brand-chocolate font-bold uppercase text-[10px] border border-brand-chocolate/15">
                {Number(submittedRequest.quotationAmount || 0) > 0
                  ? `Chef Verified: ₹${submittedRequest.quotationAmount}`
                  : 'Pending Branch Chef Verification'}
              </span>
            </div>
            {Array.isArray(submittedRequest.referenceImages) && submittedRequest.referenceImages.length > 0 && (
              <div className="pt-2 border-t border-brand-chocolate/10 space-y-1.5">
                <span className="font-semibold text-brand-chocolate/70 block">Attached Reference Images ({submittedRequest.referenceImages.length}):</span>
                <div className="flex flex-wrap gap-2">
                  {submittedRequest.referenceImages.map((imgSrc: string, i: number) => (
                    <img
                      key={i}
                      src={imgSrc}
                      alt={`Custom reference ${i + 1}`}
                      className="w-16 h-16 rounded-lg object-cover border border-brand-chocolate/15 bg-white"
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          <p className="text-xs text-brand-chocolate/60">
            No amount is shown until verified. Once our branch chef verifies your cake on WhatsApp, the final amount will be decided and shared to <strong>{submittedRequest.email}</strong> &amp; WhatsApp <strong>{submittedRequest.mobile}</strong>.
          </p>

          <div className="pt-2 flex flex-wrap gap-3 justify-center">
            {Array.isArray(submittedRequest.referenceImages) &&
              submittedRequest.referenceImages.length > 0 && (
                <button
                  type="button"
                  onClick={async () => {
                    const shared = await shareCustomImagesWithText({
                      title: `Custom Cake ${submittedRequest.requestNumber}`,
                      text: submittedRequest.waText || `Custom Cake Inquiry ${submittedRequest.requestNumber}`,
                      imageSources: submittedRequest.referenceImages,
                    });
                    if (!shared) {
                      for (let idx = 0; idx < submittedRequest.referenceImages.length; idx += 1) {
                        const file = await imageSourceToFile(
                          submittedRequest.referenceImages[idx],
                          `custom-cake-${submittedRequest.requestNumber}-${idx + 1}.jpg`
                        );
                        if (file) {
                          const dlUrl = URL.createObjectURL(file);
                          const a = document.createElement('a');
                          a.href = dlUrl;
                          a.download = file.name;
                          a.click();
                          setTimeout(() => URL.revokeObjectURL(dlUrl), 4000);
                        }
                      }
                      if (submittedRequest.waUrl) {
                        window.open(submittedRequest.waUrl, '_blank', 'noopener,noreferrer');
                      }
                    }
                  }}
                  className="px-6 py-2.5 rounded-xl bg-brand-caramel hover:bg-brand-chocolate text-white font-bold text-sm inline-flex items-center justify-center gap-2 shadow-sm cursor-pointer"
                >
                  <Upload className="w-4 h-4" />
                  <span>Send Photo File to WhatsApp</span>
                </button>
              )}
            {submittedRequest.waUrl && (
              <a
                href={submittedRequest.waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm inline-flex items-center justify-center gap-2 shadow-sm"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Open Nearest Branch WhatsApp</span>
              </a>
            )}
            <Link
              href="/"
              className="px-6 py-2.5 rounded-xl bg-brand-chocolate text-brand-gold font-bold text-sm hover:bg-brand-caramel hover:text-white"
            >
              Return to Homepage
            </Link>
            <Link
              href="/cakes"
              className="px-6 py-2.5 rounded-xl bg-brand-cream text-brand-chocolate font-bold text-sm hover:bg-brand-peach"
            >
              Browse Standard Cakes
            </Link>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl sm:rounded-3xl p-4 xs:p-5 sm:p-10 border border-brand-chocolate/10 shadow-cake-soft space-y-6 sm:space-y-8"
        >
          {error && (
            <div className="p-4 rounded-xl bg-red-50 text-red-700 text-xs sm:text-sm flex items-center gap-2">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Section A: Customer Details */}
          <div>
            <h3 className="font-heading text-xl text-brand-chocolate mb-4 pb-2 border-b border-brand-chocolate/10">
              1. Contact Information
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label htmlFor="custom-name" className="text-xs font-bold text-brand-chocolate block mb-1">
                  Full Name *
                </label>
                <input
                  id="custom-name"
                  type="text"
                  required
                  placeholder="Enter your full name"
                  value={formData.customerName}
                  onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-brand-chocolate/20 text-xs sm:text-sm text-brand-chocolate focus:ring-1 focus:ring-brand-caramel"
                />
              </div>

              <div>
                <label htmlFor="custom-mobile" className="text-xs font-bold text-brand-chocolate block mb-1">
                  WhatsApp Contact Mobile *
                </label>
                <input
                  id="custom-mobile"
                  type="tel"
                  required
                  placeholder="Enter your mobile number"
                  value={formData.mobile}
                  onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-brand-chocolate/20 text-xs sm:text-sm text-brand-chocolate focus:ring-1 focus:ring-brand-caramel"
                />
              </div>

              <div>
                <label htmlFor="custom-email" className="text-xs font-bold text-brand-chocolate block mb-1">
                  Email Address *
                </label>
                <input
                  id="custom-email"
                  type="email"
                  required
                  placeholder="Enter your email address"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-brand-chocolate/20 text-xs sm:text-sm text-brand-chocolate focus:ring-1 focus:ring-brand-caramel"
                />
              </div>
            </div>
          </div>

          {/* Section B: Cake Details */}
          <div>
            <h3 className="font-heading text-xl text-brand-chocolate mb-4 pb-2 border-b border-brand-chocolate/10">
              2. Custom Cake Specifications
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label htmlFor="custom-occasion" className="text-xs font-bold text-brand-chocolate block mb-1">
                  Occasion *
                </label>
                <input
                  id="custom-occasion"
                  type="text"
                  required
                  placeholder="Enter occasion (e.g. Birthday, Wedding)"
                  value={formData.occasion}
                  onChange={(e) => setFormData({ ...formData, occasion: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-brand-chocolate/20 text-xs sm:text-sm text-brand-chocolate bg-white focus:ring-1 focus:ring-brand-caramel"
                />
              </div>

              <div>
                <label htmlFor="custom-flavour" className="text-xs font-bold text-brand-chocolate block mb-1">
                  Primary Cake Flavour *
                </label>
                <input
                  id="custom-flavour"
                  type="text"
                  required
                  placeholder="Enter cake flavour"
                  value={formData.flavour}
                  onChange={(e) => setFormData({ ...formData, flavour: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-brand-chocolate/20 text-xs sm:text-sm text-brand-chocolate bg-white focus:ring-1 focus:ring-brand-caramel"
                />
              </div>

              <div>
                <label htmlFor="custom-weight" className="text-xs font-bold text-brand-chocolate block mb-1">
                  Estimated Weight *
                </label>
                <input
                  id="custom-weight"
                  type="text"
                  required
                  placeholder="Enter estimated weight (e.g. 1 kg, 2 kg)"
                  value={formData.weight}
                  onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-brand-chocolate/20 text-xs sm:text-sm text-brand-chocolate bg-white focus:ring-1 focus:ring-brand-caramel"
                />
              </div>

              <div>
                <label htmlFor="custom-shape" className="text-xs font-bold text-brand-chocolate block mb-1">
                  Cake Architecture / Shape
                </label>
                <input
                  id="custom-shape"
                  type="text"
                  placeholder="Enter cake shape (e.g. Round, Heart)"
                  value={formData.shape}
                  onChange={(e) => setFormData({ ...formData, shape: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-brand-chocolate/20 text-xs sm:text-sm text-brand-chocolate bg-white focus:ring-1 focus:ring-brand-caramel"
                />
              </div>

              <div>
                <label htmlFor="custom-inscription" className="text-xs font-bold text-brand-chocolate block mb-1">
                  Name / Message on Cake (Optional)
                </label>
                <input
                  id="custom-inscription"
                  type="text"
                  placeholder="Enter name or message on cake"
                  value={formData.cakeInscription}
                  onChange={(e) => setFormData({ ...formData, cakeInscription: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-brand-chocolate/20 text-xs sm:text-sm text-brand-chocolate"
                />
              </div>

              <div>
                <label htmlFor="custom-theme" className="text-xs font-bold text-brand-chocolate block mb-1">
                  Theme / Concept (Optional)
                </label>
                <input
                  id="custom-theme"
                  type="text"
                  placeholder="Enter theme or concept"
                  value={formData.theme}
                  onChange={(e) => setFormData({ ...formData, theme: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-brand-chocolate/20 text-xs sm:text-sm text-brand-chocolate"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-brand-chocolate block mb-1">
                  Dietary Preference
                </label>
                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, isEggless: true })}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                      formData.isEggless
                        ? 'bg-emerald-700 text-white border-emerald-700 shadow-xs'
                        : 'bg-white text-brand-chocolate border-brand-chocolate/20 hover:bg-brand-cream'
                    }`}
                  >
                    100% Eggless
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, isEggless: false })}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                      !formData.isEggless
                        ? 'bg-brand-chocolate text-brand-gold border-brand-chocolate shadow-xs'
                        : 'bg-white text-brand-chocolate border-brand-chocolate/20 hover:bg-brand-cream'
                    }`}
                  >
                    With Egg
                  </button>
                </div>
              </div>
            </div>

            {/* Design Description */}
            <div className="mt-4">
              <label htmlFor="custom-description" className="text-xs font-bold text-brand-chocolate block mb-1">
                Detailed Cake Design Description *
              </label>
              <textarea
                id="custom-description"
                required
                rows={4}
                placeholder="Describe colors, inscription, tier designs, edible flowers, characters, textures, or specific fondant elements..."
                value={formData.cakeDesignDescription}
                onChange={(e) => setFormData({ ...formData, cakeDesignDescription: e.target.value })}
                className="w-full p-3.5 rounded-xl border border-brand-chocolate/20 text-xs sm:text-sm text-brand-chocolate focus:ring-1 focus:ring-brand-caramel"
              />
            </div>

            {/* Reference Image Upload & Style Picker */}
            <div className="mt-6 pt-5 border-t border-brand-chocolate/10 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <label className="text-xs sm:text-sm font-bold text-brand-chocolate flex items-center gap-1.5">
                    <ImagePlus className="w-4 h-4 text-brand-caramel" />
                    <span>Add Image ({selectedImages.length}/4)</span>
                  </label>
                  <p className="text-[11px] text-brand-chocolate/65 mt-0.5">
                    Upload cake reference photos from your device or paste an image link (optional).
                  </p>
                </div>
                {selectedImages.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setSelectedImages([])}
                    className="text-[11px] font-bold text-rose-700 hover:underline cursor-pointer"
                  >
                    Clear All Photos
                  </button>
                )}
              </div>

              {imageNotice && (
                <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold">
                  {imageNotice}
                </div>
              )}

              {/* Upload Dropzone */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  handleFilesSelected(e.dataTransfer.files);
                }}
                onClick={() => fileInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                className={`rounded-2xl border-2 border-dashed p-5 sm:p-6 text-center transition-all cursor-pointer ${
                  isDragging
                    ? 'border-brand-caramel bg-brand-peach/50'
                    : 'border-brand-chocolate/20 bg-brand-cream/40 hover:border-brand-caramel hover:bg-brand-peach/25'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  multiple
                  className="hidden"
                  onChange={(e) => handleFilesSelected(e.target.files)}
                />
                <div className="w-11 h-11 rounded-full bg-white border border-brand-chocolate/15 shadow-xs flex items-center justify-center mx-auto text-brand-caramel mb-2">
                  <Upload className="w-5 h-5" />
                </div>
                <p className="text-xs sm:text-sm font-bold text-brand-chocolate">
                  {uploadingFiles ? 'Optimizing selected images...' : 'Add Image (Click or Drag & Drop)'}
                </p>
                <p className="text-[11px] text-brand-chocolate/60 mt-0.5">
                  PNG, JPG, or WebP &bull; Up to 4 images
                </p>
              </div>

              {/* Selected Reference Images Preview Grid */}
              {selectedImages.length > 0 && (
                <div className="space-y-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-brand-chocolate/70 block">
                    Selected Design References
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {selectedImages.map((img) => (
                      <div
                        key={img.id}
                        className="relative group rounded-xl overflow-hidden border border-brand-chocolate/15 bg-brand-cream aspect-square shadow-xs"
                      >
                        <img
                          src={img.src}
                          alt={img.label}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/35 to-transparent p-2">
                          <p className="text-[10px] font-semibold text-white truncate">{img.label}</p>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            removeSelectedImage(img.id);
                          }}
                          aria-label={`Remove ${img.label}`}
                          className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/70 hover:bg-rose-600 text-white flex items-center justify-center shadow-xs transition-colors cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Optional External Image URL */}
              <div>
                <label htmlFor="custom-reference-url" className="text-[11px] font-bold text-brand-chocolate/80 block mb-1">
                  Have a Pinterest / Instagram Image Link? (Optional)
                </label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Link2 className="w-3.5 h-3.5 text-brand-chocolate/45 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      id="custom-reference-url"
                      type="url"
                      placeholder="https://... paste reference image link"
                      value={formData.referenceImageUrl}
                      onChange={(e) => setFormData({ ...formData, referenceImageUrl: e.target.value })}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddReferenceUrl();
                        }
                      }}
                      className="w-full pl-8 pr-3.5 py-2 rounded-xl border border-brand-chocolate/20 text-xs text-brand-chocolate"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleAddReferenceUrl}
                    disabled={!formData.referenceImageUrl.trim()}
                    className="px-4 py-2 rounded-xl bg-brand-cream border border-brand-chocolate/20 text-brand-chocolate font-bold text-xs hover:bg-brand-peach transition-colors disabled:opacity-45 cursor-pointer shrink-0"
                  >
                    Add Link
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Section C: Delivery & Timing */}
          <div>
            <h3 className="font-heading text-xl text-brand-chocolate mb-4 pb-2 border-b border-brand-chocolate/10">
              3. Event Date &amp; Location
            </h3>
            {savedAddresses.length > 0 && (
              <div className="mb-4 flex flex-wrap items-center gap-2 text-xs">
                <span className="font-bold text-brand-chocolate/75 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-brand-caramel" />
                  <span>Use Saved Address:</span>
                </span>
                {savedAddresses.map((saved) => (
                  <button
                    key={saved.id}
                    type="button"
                    onClick={() => {
                      const loc = [saved.house, saved.street, saved.area, saved.city]
                        .filter(Boolean)
                        .join(', ');
                      setFormData((prev) => ({
                        ...prev,
                        customerName: prev.customerName || saved.fullName || '',
                        mobile: prev.mobile || saved.phone || '',
                        pincode: saved.pincode,
                        deliveryLocation: loc,
                      }));
                    }}
                    className="px-3 py-1 rounded-full bg-brand-cream hover:bg-brand-peach border border-brand-chocolate/15 font-bold text-brand-chocolate cursor-pointer"
                  >
                    {saved.label}: {saved.pincode}
                    {saved.isDefault ? ' (Default)' : ''}
                  </button>
                ))}
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label htmlFor="custom-delivery-date" className="text-xs font-bold text-brand-chocolate block mb-1">
                  Required Celebration Date *
                </label>
                <input
                  id="custom-delivery-date"
                  type="date"
                  required
                  min={new Date().toISOString().split('T')[0]}
                  value={formData.deliveryDate}
                  onChange={(e) => setFormData({ ...formData, deliveryDate: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-brand-chocolate/20 text-xs sm:text-sm text-brand-chocolate"
                />
              </div>

              <div>
                <label htmlFor="custom-pincode" className="text-xs font-bold text-brand-chocolate block mb-1">
                  Delivery PIN Code *
                </label>
                <input
                  id="custom-pincode"
                  type="text"
                  inputMode="numeric"
                  required
                  maxLength={6}
                  placeholder="Enter 6-digit PIN code"
                  value={formData.pincode}
                  onChange={(e) => {
                    setFormData({ ...formData, pincode: e.target.value.replace(/\D/g, '') });
                    if (error) setError('');
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-brand-chocolate/20 text-xs sm:text-sm font-bold text-brand-chocolate placeholder:font-normal"
                />
              </div>

              <div>
                <label htmlFor="custom-venue-address" className="text-xs font-bold text-brand-chocolate block mb-1">
                  Venue / Area Address *
                </label>
                <input
                  id="custom-venue-address"
                  type="text"
                  required
                  placeholder="Enter your venue or area address"
                  value={formData.deliveryLocation}
                  onChange={(e) => setFormData({ ...formData, deliveryLocation: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-brand-chocolate/20 text-xs sm:text-sm text-brand-chocolate"
                />
              </div>
            </div>

            {/* Nearest Branch Assignment Box */}
            <div className="mt-4">
              {nearestMatch?.branch ? (
                <div className="p-3.5 rounded-2xl bg-emerald-50/75 border border-emerald-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-800 block">
                      Routed to Your Nearest Branch (PIN {cleanPincode})
                    </span>
                    <strong className="text-brand-chocolate font-bold text-sm block mt-0.5">
                      {nearestMatch.branch.name}
                    </strong>
                    <span className="text-[11px] text-brand-chocolate/70 block">
                      {nearestMatch.branch.address}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-600 text-white text-xs font-bold shrink-0">
                    <Phone className="w-3.5 h-3.5" />
                    <span>{nearestMatch.branch.phone}</span>
                  </span>
                </div>
              ) : (
                <div className="p-3 rounded-xl bg-brand-peach/50 border border-brand-chocolate/15 text-[11px] text-brand-chocolate/80 flex items-center gap-2 font-medium">
                  <MapPin className="w-4 h-4 text-brand-caramel shrink-0" />
                  <span>Enter your valid 6-digit PIN code above to assign and route your custom cake request to your nearest branch.</span>
                </div>
              )}
            </div>
          </div>

          <div className="pt-5 border-t border-brand-chocolate/10">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <p className="text-xs text-brand-chocolate/70 max-w-md">
                Add your custom cake to cart or submit your photos &amp; concept for a bespoke pastry chef quote within 3 hours.
              </p>
              <div className="flex flex-col sm:flex-row gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={handleOrderCustomCakeNow}
                  disabled={loading}
                  className="px-6 py-3.5 min-h-[48px] rounded-xl bg-brand-chocolate text-brand-gold font-bold text-sm hover:bg-brand-caramel hover:text-white transition-all shadow-md disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Order Custom Cake</span>
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-3.5 min-h-[48px] rounded-xl bg-brand-cream border border-brand-chocolate/25 text-brand-chocolate font-bold text-sm hover:bg-brand-peach transition-all disabled:opacity-50 flex items-center justify-center cursor-pointer"
                >
                  {loading ? 'Submitting...' : 'Request Chef Quote'}
                </button>
              </div>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}

