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
import {
  CustomCakeConfig,
  CustomCakeStatus,
  DEFAULT_CUSTOM_CAKE_CONFIG,
  DEFAULT_CUSTOM_CAKE_SCHEDULE,
  evaluateCustomCakeVisibility,
} from '@/lib/customCakeVisibility';

const STORAGE_KEY = 'ccw_branch_pref';
const CUSTOM_CAKE_SETTING_KEY = 'ccw_custom_cake_enabled';
const CUSTOM_CAKE_CONFIG_KEY = 'ccw_custom_cake_config';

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
  customCakeEnabled: boolean;
  customCakeConfig: CustomCakeConfig;
  customCakeStatus: CustomCakeStatus;
  setCustomCakeEnabled: (enabled: boolean) => Promise<void>;
  saveCustomCakeConfig: (nextConfig: CustomCakeConfig) => Promise<void>;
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
  const cleanStr = (val: unknown) =>
    typeof val === 'string' ? val.replace(/attingal/gi, 'Alamcode') : '';
  const cleanRawName = cleanStr(raw.name);
  const shortFromName = cleanRawName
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
    name: matchedStatic?.name || cleanRawName || "Chef's Cake World",
    shortName: matchedStatic?.shortName || cleanStr(raw.shortName) || shortFromName || cleanStr(raw.city) || 'Branch',
    address: matchedStatic?.address || cleanStr(raw.address) || '',
    phone: phoneStr,
    rawPhone: rawDigits,
    email: matchedStatic?.email || raw.email || 'chefs.cakeworld@gmail.com',
    openingHours: matchedStatic?.openingHours || raw.openingHours || '09:00 AM - 10:30 PM',
    serviceablePincodes:
      matchedStatic?.serviceablePincodes && matchedStatic.serviceablePincodes.length > 0
        ? matchedStatic.serviceablePincodes
        : Array.isArray(raw.serviceablePincodes) && raw.serviceablePincodes.length > 0
        ? raw.serviceablePincodes
        : [raw.pincode].filter(Boolean),
    city: matchedStatic?.city || cleanStr(raw.city) || 'Kerala',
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
  const [customCakeConfig, setCustomCakeConfigState] = useState<CustomCakeConfig>(
    DEFAULT_CUSTOM_CAKE_CONFIG
  );
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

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

    // Defer PIN code popup until user scrolls past hero or interacts with branch/cart controls
    const isAdminRoute = window.location.pathname.startsWith('/admin');
    const dismissedThisSession = (() => {
      try {
        return sessionStorage.getItem('ccw_pincode_dismissed') === '1';
      } catch {
        return false;
      }
    })();
    let scrollTriggerAttached = false;
    const handleScrollTrigger = () => {
      if (window.scrollY > 220) {
        window.removeEventListener('scroll', handleScrollTrigger);
        scrollTriggerAttached = false;
        setIsPopupOpen(true);
      }
    };
    if (!hasMatchedPincode && !isAdminRoute && !dismissedThisSession) {
      scrollTriggerAttached = true;
      window.addEventListener('scroll', handleScrollTrigger, { passive: true });
    }

    const handleBranchUpdate = () => {
      const next = applyAdminBranchOverrides(OFFICIAL_BRANCHES);
      setBranches(next);
    };
    const syncCustomCakeSetting = () => {
      try {
        const rawConfig = localStorage.getItem(CUSTOM_CAKE_CONFIG_KEY);
        if (rawConfig) {
          const parsed = JSON.parse(rawConfig);
          setCustomCakeConfigState({
            customCakeEnabled: parsed?.customCakeEnabled !== false,
            customCakeSchedule: {
              ...DEFAULT_CUSTOM_CAKE_SCHEDULE,
              ...(parsed?.customCakeSchedule || {}),
            },
          });
          return;
        }
        const raw = localStorage.getItem(CUSTOM_CAKE_SETTING_KEY);
        if (raw === 'false' || raw === 'true') {
          setCustomCakeConfigState({
            customCakeEnabled: raw !== 'false',
            customCakeSchedule: DEFAULT_CUSTOM_CAKE_SCHEDULE,
          });
        }
      } catch {
        // Ignore storage restrictions
      }
    };
    syncCustomCakeSetting();
    api
      .getPublicSettings()
      .then((res) => {
        if (res?.success) {
          const nextCfg: CustomCakeConfig = {
            customCakeEnabled: res.customCakeEnabled !== false,
            customCakeSchedule: {
              ...DEFAULT_CUSTOM_CAKE_SCHEDULE,
              ...(res.customCakeSchedule || {}),
            },
          };
          setCustomCakeConfigState(nextCfg);
          try {
            localStorage.setItem(CUSTOM_CAKE_CONFIG_KEY, JSON.stringify(nextCfg));
            localStorage.setItem(
              CUSTOM_CAKE_SETTING_KEY,
              String(evaluateCustomCakeVisibility(nextCfg).isVisible)
            );
          } catch {
            // Ignore storage restrictions
          }
        }
      })
      .catch(() => null);

    const tickNow = () => setNowMs(Date.now());
    const scheduleTimer = setInterval(tickNow, 60000);
    window.addEventListener('focus', tickNow);
    window.addEventListener('ccw:branches-updated', handleBranchUpdate);
    window.addEventListener('ccw:site-settings-updated', syncCustomCakeSetting);
    return () => {
      if (idleId !== null && typeof winWithIdle.cancelIdleCallback === 'function') {
        winWithIdle.cancelIdleCallback(idleId);
      }
      if (idleTimer !== null) clearTimeout(idleTimer);
      if (scrollTriggerAttached) {
        window.removeEventListener('scroll', handleScrollTrigger);
      }
      clearInterval(scheduleTimer);
      window.removeEventListener('focus', tickNow);
      window.removeEventListener('ccw:branches-updated', handleBranchUpdate);
      window.removeEventListener('ccw:site-settings-updated', syncCustomCakeSetting);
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
        email: branchInput.email?.trim() || 'chefs.cakeworld@gmail.com',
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

  const customCakeStatus = evaluateCustomCakeVisibility(customCakeConfig, nowMs);
  const customCakeEnabled = customCakeStatus.isVisible;

  const saveCustomCakeConfig = useCallback(async (nextConfig: CustomCakeConfig) => {
    setCustomCakeConfigState(nextConfig);
    setNowMs(Date.now());
    const effectiveVisible = evaluateCustomCakeVisibility(nextConfig).isVisible;
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(CUSTOM_CAKE_CONFIG_KEY, JSON.stringify(nextConfig));
        localStorage.setItem(CUSTOM_CAKE_SETTING_KEY, String(effectiveVisible));
        window.dispatchEvent(new Event('ccw:site-settings-updated'));
      } catch {
        // Ignore storage restrictions
      }
    }
    try {
      await api.updateStoreSettings({
        customCakeEnabled: nextConfig.customCakeEnabled,
        customCakeSchedule: nextConfig.customCakeSchedule,
      });
    } catch {
      // Local setting applied immediately; backend syncs when online/authenticated
    }
  }, []);

  const setCustomCakeEnabled = useCallback(
    async (enabled: boolean) => {
      const nextSchedule =
        enabled && customCakeStatus.reason === 'season_active'
          ? { ...customCakeConfig.customCakeSchedule, enabled: false }
          : customCakeConfig.customCakeSchedule;
      await saveCustomCakeConfig({
        customCakeEnabled: enabled,
        customCakeSchedule: nextSchedule,
      });
    },
    [customCakeConfig, customCakeStatus.reason, saveCustomCakeConfig]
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
        customCakeEnabled,
        customCakeConfig,
        customCakeStatus,
        setCustomCakeEnabled,
        saveCustomCakeConfig,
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
