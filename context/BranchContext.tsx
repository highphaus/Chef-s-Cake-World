'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  BranchItem,
  OFFICIAL_BRANCHES,
  NearestBranchResult,
  findNearestBranchByPincode,
  applyAdminBranchOverrides,
  readAdminBranchesOverride,
  writeAdminBranchesOverride,
} from '@/lib/branchesData';
import { api } from '@/lib/api';
import { normalizeLocalAssetPath } from '@/lib/imageUtils';

const STORAGE_KEY = 'ccw_branch_pref';

interface StoredBranchPref {
  pincode: string;
  branchOnlyMode: boolean;
  promptDismissed: boolean;
}

interface BranchContextType {
  branches: BranchItem[];
  pincode: string;
  branchResult: NearestBranchResult | null;
  selectedBranch: BranchItem | null;
  branchOnlyMode: boolean;
  isPopupOpen: boolean;
  openPopup: () => void;
  closePopup: () => void;
  applyPincode: (rawPin: string) => NearestBranchResult | null;
  confirmBranchChoice: (branchOnly: boolean, resultOverride?: NearestBranchResult) => void;
  setBranchOnlyMode: (enabled: boolean) => void;
  clearBranchSelection: () => void;
  addBranch: (branchInput: Partial<BranchItem>) => Promise<BranchItem>;
  updateBranch: (branchKey: string, updates: Partial<BranchItem>) => Promise<void>;
  deleteBranch: (branchKey: string) => Promise<void>;
  refreshBranches: () => Promise<void>;
}

const BranchContext = createContext<BranchContextType | undefined>(undefined);

const normalizeApiBranch = (raw: any): BranchItem => {
  const shortFromName = String(raw.name || '')
    .replace(/^Chef's Cake World[\s,\-]+/i, '')
    .trim();
  const matchedStatic = OFFICIAL_BRANCHES.find(
    (b) => b.branchCode.toUpperCase() === String(raw.branchCode || '').toUpperCase()
  );
  const phoneStr = String(matchedStatic?.phone || raw.phone || '+91 98479 60677');
  const rawDigits = matchedStatic?.rawPhone || phoneStr.replace(/\D/g, '').slice(-10) || '9847960677';

  return {
    _id: raw._id,
    branchCode: String(matchedStatic?.branchCode || raw.branchCode || '').toUpperCase(),
    name: matchedStatic?.name || raw.name || "Chef's Cake World",
    shortName: matchedStatic?.shortName || raw.shortName || shortFromName || raw.city || 'Branch',
    address: matchedStatic?.address || raw.address || '',
    phone: phoneStr,
    rawPhone: rawDigits,
    email: matchedStatic?.email || raw.email || 'orders@chefscakeworld.com',
    openingHours: matchedStatic?.openingHours || raw.openingHours || '09:00 AM - 10:30 PM',
    serviceablePincodes:
      matchedStatic?.serviceablePincodes && matchedStatic.serviceablePincodes.length > 0
        ? matchedStatic.serviceablePincodes
        : Array.isArray(raw.serviceablePincodes) && raw.serviceablePincodes.length > 0
        ? raw.serviceablePincodes
        : [raw.pincode].filter(Boolean),
    city: matchedStatic?.city || raw.city || 'Kerala',
    pickupAvailable: raw.pickupAvailable !== undefined ? Boolean(raw.pickupAvailable) : true,
    mapQuery: matchedStatic?.mapQuery || raw.mapQuery || `${raw.name || ''} ${raw.city || ''}`,
    mapUrl: matchedStatic?.mapUrl || raw.mapUrl,
    landmark: matchedStatic?.landmark || raw.landmark || raw.address || '',
    image: normalizeLocalAssetPath(
      matchedStatic?.image?.startsWith('/Branches/')
        ? matchedStatic.image
        : raw.image || matchedStatic?.image || '/Branches/Ambalathinkara.webp'
    ),
    imageZoomOut: raw.imageZoomOut ?? matchedStatic?.imageZoomOut ?? false,
    defaultDeliveryFee:
      matchedStatic?.defaultDeliveryFee ??
      (Array.isArray(raw.deliveryZones) && raw.deliveryZones[0]?.deliveryFee
        ? raw.deliveryZones[0].deliveryFee
        : undefined),
  };
};

/** Provides global live branches, PIN code detection, nearest branch routing, and branch-only filtering. */
export const BranchProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [branches, setBranches] = useState<BranchItem[]>(() => OFFICIAL_BRANCHES);
  const [pincode, setPincode] = useState('');
  const [branchResult, setBranchResult] = useState<NearestBranchResult | null>(null);
  const [branchOnlyMode, setBranchOnlyModeState] = useState(false);
  const [isPopupOpen, setIsPopupOpen] = useState(false);

  const persistPref = useCallback((next: StoredBranchPref) => {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  }, []);

  const refreshBranches = useCallback(async () => {
    let baseList: BranchItem[] = OFFICIAL_BRANCHES;
    try {
      const res = await api.getBranches();
      if (res?.success && Array.isArray(res.branches) && res.branches.length > 0) {
        const apiBranches = res.branches.map(normalizeApiBranch);
        const apiMap = new Map(apiBranches.map((b) => [b.branchCode.toUpperCase(), b]));
        const orderedOfficial = OFFICIAL_BRANCHES.map((b) => apiMap.get(b.branchCode.toUpperCase()) || b);
        const officialCodes = new Set(OFFICIAL_BRANCHES.map((b) => b.branchCode.toUpperCase()));
        baseList = [
          ...orderedOfficial,
          ...apiBranches.filter((b) => !officialCodes.has(b.branchCode.toUpperCase())),
        ];
      }
    } catch {
      // Fall back to static official list + local overrides
    }
    const effective = applyAdminBranchOverrides(baseList);
    setBranches(effective);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const localEffective = applyAdminBranchOverrides(OFFICIAL_BRANCHES);
    setBranches(localEffective);

    let idleId: number | null = null;
    let idleTimer: ReturnType<typeof setTimeout> | null = null;
    const winWithIdle = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof winWithIdle.requestIdleCallback === 'function') {
      idleId = winWithIdle.requestIdleCallback(() => refreshBranches(), { timeout: 1500 });
    } else {
      idleTimer = setTimeout(() => refreshBranches(), 700);
    }

    let hasMatchedPincode = false;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed: StoredBranchPref = JSON.parse(raw);
        if (parsed.pincode) {
          const matched = findNearestBranchByPincode(parsed.pincode, localEffective);
          if (matched) {
            hasMatchedPincode = true;
            setPincode(parsed.pincode);
            setBranchResult(matched);
            setBranchOnlyModeState(Boolean(parsed.branchOnlyMode));
          }
        }
      }
    } catch {
      // Ignore corrupted stored preference
    }

    // Show PIN code popup after initial hero paint when user enters without a saved nearest branch
    const isAdminRoute = window.location.pathname.startsWith('/admin');
    const dismissedThisSession = (() => {
      try {
        return sessionStorage.getItem('ccw_pincode_dismissed') === '1';
      } catch {
        return false;
      }
    })();
    let popupTimer: ReturnType<typeof setTimeout> | null = null;
    if (!hasMatchedPincode && !isAdminRoute && !dismissedThisSession) {
      popupTimer = setTimeout(() => setIsPopupOpen(true), 250);
    }

    const handleBranchUpdate = () => {
      const next = applyAdminBranchOverrides(OFFICIAL_BRANCHES);
      setBranches(next);
    };
    window.addEventListener('ccw:branches-updated', handleBranchUpdate);
    return () => {
      if (idleId !== null && typeof winWithIdle.cancelIdleCallback === 'function') {
        winWithIdle.cancelIdleCallback(idleId);
      }
      if (idleTimer !== null) clearTimeout(idleTimer);
      if (popupTimer !== null) clearTimeout(popupTimer);
      window.removeEventListener('ccw:branches-updated', handleBranchUpdate);
    };
  }, [refreshBranches]);

  // Keep current branchResult synchronized when branches are edited/added/deleted
  useEffect(() => {
    if (!pincode) return;
    const matched = findNearestBranchByPincode(pincode, branches);
    setBranchResult(matched);
  }, [branches, pincode]);

  const openPopup = useCallback(() => {
    setIsPopupOpen(true);
  }, []);

  const closePopup = useCallback(() => {
    setIsPopupOpen(false);
    try {
      sessionStorage.setItem('ccw_pincode_dismissed', '1');
    } catch {
      // Ignore sessionStorage restrictions
    }
    const nextBranchOnly = branchResult ? true : branchOnlyMode;
    if (branchResult && !branchOnlyMode) {
      setBranchOnlyModeState(true);
    }
    persistPref({
      pincode: branchResult ? pincode : '',
      branchOnlyMode: nextBranchOnly,
      promptDismissed: true,
    });
  }, [pincode, branchResult, branchOnlyMode, persistPref]);

  const applyPincode = useCallback(
    (rawPin: string): NearestBranchResult | null => {
      const cleanPin = rawPin.replace(/\D/g, '').trim();
      const matched = findNearestBranchByPincode(cleanPin, branches);
      if (!matched) return null;
      setPincode(cleanPin);
      setBranchResult(matched);
      setBranchOnlyModeState(true);
      persistPref({
        pincode: cleanPin,
        branchOnlyMode: true,
        promptDismissed: true,
      });
      return matched;
    },
    [branches, persistPref]
  );

  const confirmBranchChoice = useCallback(
    (branchOnly: boolean, resultOverride?: NearestBranchResult) => {
      const activeResult = resultOverride || branchResult;
      const pinToSave = activeResult ? pincode : '';
      setBranchOnlyModeState(Boolean(branchOnly && activeResult));
      setIsPopupOpen(false);
      persistPref({
        pincode: pinToSave,
        branchOnlyMode: Boolean(branchOnly && activeResult),
        promptDismissed: true,
      });
    },
    [branchResult, pincode, persistPref]
  );

  const setBranchOnlyMode = useCallback(
    (enabled: boolean) => {
      const next = Boolean(enabled && branchResult);
      setBranchOnlyModeState(next);
      persistPref({
        pincode,
        branchOnlyMode: next,
        promptDismissed: true,
      });
    },
    [branchResult, pincode, persistPref]
  );

  const clearBranchSelection = useCallback(() => {
    setPincode('');
    setBranchResult(null);
    setBranchOnlyModeState(false);
    persistPref({
      pincode: '',
      branchOnlyMode: false,
      promptDismissed: true,
    });
  }, [persistPref]);

  const addBranch = useCallback(
    async (branchInput: Partial<BranchItem>): Promise<BranchItem> => {
      const shortName = String(branchInput.shortName || branchInput.city || 'New Shop').trim();
      const code = String(
        branchInput.branchCode || `CCW-KL-${String(branches.length + 1).padStart(2, '0')}`
      )
        .toUpperCase()
        .trim();
      const phoneStr = String(branchInput.phone || '+91 98479 60677').trim();
      const pins = Array.isArray(branchInput.serviceablePincodes)
        ? branchInput.serviceablePincodes
        : [];

      const newBranch: BranchItem = {
        branchCode: code,
        name: branchInput.name?.trim() || `Chef's Cake World, ${shortName}`,
        shortName,
        address: branchInput.address?.trim() || `${shortName}, Kerala`,
        phone: phoneStr,
        rawPhone: phoneStr.replace(/\D/g, '').slice(-10) || '9847960677',
        email: branchInput.email?.trim() || `${shortName.toLowerCase().replace(/\s+/g, '')}@chefscakeworld.com`,
        openingHours: branchInput.openingHours?.trim() || '09:00 AM - 10:30 PM',
        serviceablePincodes: pins,
        city: branchInput.city?.trim() || shortName,
        pickupAvailable: true,
        mapQuery: `Chef's Cake World ${shortName}`,
        landmark: branchInput.landmark?.trim() || shortName,
        image: branchInput.image?.trim() || '/Branches/Ambalathinkara.webp',
        defaultDeliveryFee: branchInput.defaultDeliveryFee ?? 40,
      };

      try {
        const res = await api.createBranch({
          ...newBranch,
          pincode: pins[0] || '695101',
        });
        if (res?.success && res.branch) {
          newBranch._id = res.branch._id;
        }
      } catch {
        // Persist in local override so Admin changes remain live offline too
      }

      const override = readAdminBranchesOverride();
      override.deletedCodes = override.deletedCodes.filter((c) => c.toUpperCase() !== code);
      override.added = [...override.added.filter((b) => b.branchCode.toUpperCase() !== code), newBranch];
      writeAdminBranchesOverride(override);
      setBranches((prev) => applyAdminBranchOverrides([...prev.filter((b) => b.branchCode !== code), newBranch]));
      return newBranch;
    },
    [branches.length]
  );

  const updateBranch = useCallback(
    async (branchKey: string, updates: Partial<BranchItem>) => {
      const target = branches.find(
        (b) => b.branchCode === branchKey || b._id === branchKey
      );
      if (!target) return;

      const updatedItem: BranchItem = {
        ...target,
        ...updates,
        rawPhone: (updates.phone || target.phone).replace(/\D/g, '').slice(-10) || target.rawPhone,
      };

      if (target._id) {
        try {
          await api.updateBranch(target._id, {
            ...updates,
            pincode: updatedItem.serviceablePincodes?.[0] || '695101',
          });
        } catch {
          // Offline fallback updates cleanly below
        }
      }

      const override = readAdminBranchesOverride();
      override.updated[target.branchCode] = updatedItem;
      writeAdminBranchesOverride(override);
      setBranches((prev) =>
        applyAdminBranchOverrides(
          prev.map((b) => (b.branchCode === target.branchCode ? updatedItem : b))
        )
      );
    },
    [branches]
  );

  const deleteBranch = useCallback(
    async (branchKey: string) => {
      const target = branches.find(
        (b) => b.branchCode === branchKey || b._id === branchKey
      );
      if (!target) return;

      if (target._id) {
        try {
          await api.deleteBranch(target._id);
        } catch {
          // Offline fallback deletes cleanly below
        }
      }

      const override = readAdminBranchesOverride();
      override.added = override.added.filter((b) => b.branchCode !== target.branchCode);
      delete override.updated[target.branchCode];
      if (!override.deletedCodes.includes(target.branchCode)) {
        override.deletedCodes.push(target.branchCode);
      }
      writeAdminBranchesOverride(override);
      setBranches((prev) => applyAdminBranchOverrides(prev.filter((b) => b.branchCode !== target.branchCode)));
    },
    [branches]
  );

  return (
    <BranchContext.Provider
      value={{
        branches,
        pincode,
        branchResult,
        selectedBranch: branchResult?.branch || null,
        branchOnlyMode,
        isPopupOpen,
        openPopup,
        closePopup,
        applyPincode,
        confirmBranchChoice,
        setBranchOnlyMode,
        clearBranchSelection,
        addBranch,
        updateBranch,
        deleteBranch,
        refreshBranches,
      }}
    >
      {children}
    </BranchContext.Provider>
  );
};

export const useBranch = () => {
  const ctx = useContext(BranchContext);
  if (!ctx) {
    throw new Error('useBranch must be used within a BranchProvider');
  }
  return ctx;
};
