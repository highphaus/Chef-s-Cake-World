'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  BranchItem,
  NearestBranchResult,
  findNearestBranchByPincode,
} from '@/lib/branchesData';

const STORAGE_KEY = 'ccw_branch_pref';

interface StoredBranchPref {
  pincode: string;
  branchOnlyMode: boolean;
  promptDismissed: boolean;
}

interface BranchContextType {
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
}

const BranchContext = createContext<BranchContextType | undefined>(undefined);

/** Provides global PIN code detection, nearest branch state, and branch-only catalog filtering. */
export const BranchProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [pincode, setPincode] = useState('');
  const [branchResult, setBranchResult] = useState<NearestBranchResult | null>(null);
  const [branchOnlyMode, setBranchOnlyModeState] = useState(false);
  const [promptDismissed, setPromptDismissed] = useState(false);
  const [isPopupOpen, setIsPopupOpen] = useState(false);

  const persistPref = useCallback((next: StoredBranchPref) => {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed: StoredBranchPref = JSON.parse(raw);
        if (parsed.pincode) {
          const matched = findNearestBranchByPincode(parsed.pincode);
          setPincode(parsed.pincode);
          setBranchResult(matched);
          setBranchOnlyModeState(Boolean(parsed.branchOnlyMode && matched));
          setPromptDismissed(true);
          return;
        }
        if (parsed.promptDismissed) {
          setPromptDismissed(true);
          return;
        }
      }
    } catch {
      // Ignore corrupted stored preference
    }
    // First-time visitor: show the PIN code popup automatically after 10 seconds
    const timer = setTimeout(() => {
      try {
        const latest = localStorage.getItem(STORAGE_KEY);
        if (latest) {
          const parsedLatest: StoredBranchPref = JSON.parse(latest);
          if (parsedLatest.pincode || parsedLatest.promptDismissed) return;
        }
      } catch {
        // Ignore storage read errors
      }
      setIsPopupOpen(true);
    }, 10000);
    return () => clearTimeout(timer);
  }, []);

  const openPopup = useCallback(() => {
    setIsPopupOpen(true);
  }, []);

  const closePopup = useCallback(() => {
    setIsPopupOpen(false);
    setPromptDismissed(true);
    persistPref({
      pincode,
      branchOnlyMode,
      promptDismissed: true,
    });
  }, [pincode, branchOnlyMode, persistPref]);

  const applyPincode = useCallback(
    (rawPin: string): NearestBranchResult | null => {
      const cleanPin = rawPin.replace(/\D/g, '').trim();
      const matched = findNearestBranchByPincode(cleanPin);
      if (!matched) return null;
      setPincode(cleanPin);
      setBranchResult(matched);
      return matched;
    },
    []
  );

  const confirmBranchChoice = useCallback(
    (branchOnly: boolean, resultOverride?: NearestBranchResult) => {
      const activeResult = resultOverride || branchResult;
      const pinToSave = activeResult ? pincode : '';
      setBranchOnlyModeState(Boolean(branchOnly && activeResult));
      setPromptDismissed(true);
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
    setPromptDismissed(true);
    persistPref({
      pincode: '',
      branchOnlyMode: false,
      promptDismissed: true,
    });
  }, [persistPref]);

  return (
    <BranchContext.Provider
      value={{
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
