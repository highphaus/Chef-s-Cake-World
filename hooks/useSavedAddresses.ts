'use client';

import { useCallback, useEffect, useState } from 'react';
import { api } from '@/lib/api';
import {
  SavedAddressItem,
  getAddressScopeKey,
  getDefaultSavedAddress,
  normalizeAddressList,
  readSavedAddresses,
  writeSavedAddresses,
  upsertLocalSavedAddress,
  setDefaultLocalSavedAddress,
  deleteLocalSavedAddress,
} from '@/lib/savedAddresses';

/** Syncs Amazon-style saved delivery addresses & default selection across localStorage and MongoDB. */
export function useSavedAddresses(user: any) {
  const scopeKey = getAddressScopeKey(user);
  const [addresses, setAddresses] = useState<SavedAddressItem[]>([]);
  const [loadingAddresses, setLoadingAddresses] = useState(false);

  const loadAddresses = useCallback(async () => {
    const localList = readSavedAddresses(scopeKey);
    const userEmbedded = Array.isArray(user?.savedAddresses)
      ? normalizeAddressList(user.savedAddresses)
      : [];

    if (userEmbedded.length > 0 && localList.length === 0) {
      writeSavedAddresses(scopeKey, userEmbedded);
      setAddresses(userEmbedded);
    } else {
      setAddresses(localList);
    }

    if (!user) return;
    const token =
      typeof window !== 'undefined' ? localStorage.getItem('ccw_auth_token') || '' : '';
    if (!token || token.startsWith('mock_token_')) return;

    try {
      setLoadingAddresses(true);
      const res = await api.getSavedAddresses();
      if (res?.success && Array.isArray(res.addresses) && res.addresses.length > 0) {
        const normalized = normalizeAddressList(res.addresses);
        writeSavedAddresses(scopeKey, normalized);
        setAddresses(normalized);
      } else if (localList.length > 0 && (!res?.addresses || res.addresses.length === 0)) {
        // Push local default address up to account on first login sync
        const def = getDefaultSavedAddress(localList);
        if (def) {
          void api.saveUserAddress(def).catch(() => null);
        }
      }
    } catch {
      // Keep local addresses seamlessly when offline
    } finally {
      setLoadingAddresses(false);
    }
  }, [scopeKey, user]);

  useEffect(() => {
    loadAddresses();
    const onUpdated = () => setAddresses(readSavedAddresses(scopeKey));
    window.addEventListener('ccw:addresses-updated', onUpdated);
    return () => window.removeEventListener('ccw:addresses-updated', onUpdated);
  }, [loadAddresses, scopeKey]);

  const saveAddress = useCallback(
    async (input: Partial<SavedAddressItem>): Promise<SavedAddressItem[]> => {
      const nextLocal = upsertLocalSavedAddress(scopeKey, input);
      setAddresses(nextLocal);

      if (user) {
        const token =
          typeof window !== 'undefined' ? localStorage.getItem('ccw_auth_token') || '' : '';
        if (token && !token.startsWith('mock_token_')) {
          try {
            const res = await api.saveUserAddress(input);
            if (res?.success && Array.isArray(res.addresses)) {
              const normalized = normalizeAddressList(res.addresses);
              writeSavedAddresses(scopeKey, normalized);
              setAddresses(normalized);
              return normalized;
            }
          } catch {
            // Local address already persisted
          }
        }
      }
      return nextLocal;
    },
    [scopeKey, user]
  );

  const setDefaultAddress = useCallback(
    async (addressId: string): Promise<SavedAddressItem[]> => {
      const nextLocal = setDefaultLocalSavedAddress(scopeKey, addressId);
      setAddresses(nextLocal);

      if (user) {
        const token =
          typeof window !== 'undefined' ? localStorage.getItem('ccw_auth_token') || '' : '';
        if (token && !token.startsWith('mock_token_')) {
          try {
            const res = await api.setDefaultUserAddress(addressId);
            if (res?.success && Array.isArray(res.addresses)) {
              const normalized = normalizeAddressList(res.addresses);
              writeSavedAddresses(scopeKey, normalized);
              setAddresses(normalized);
              return normalized;
            }
          } catch {
            // Local default already persisted
          }
        }
      }
      return nextLocal;
    },
    [scopeKey, user]
  );

  const deleteAddress = useCallback(
    async (addressId: string): Promise<SavedAddressItem[]> => {
      const nextLocal = deleteLocalSavedAddress(scopeKey, addressId);
      setAddresses(nextLocal);

      if (user) {
        const token =
          typeof window !== 'undefined' ? localStorage.getItem('ccw_auth_token') || '' : '';
        if (token && !token.startsWith('mock_token_')) {
          try {
            const res = await api.deleteUserAddress(addressId);
            if (res?.success && Array.isArray(res.addresses)) {
              const normalized = normalizeAddressList(res.addresses);
              writeSavedAddresses(scopeKey, normalized);
              setAddresses(normalized);
              return normalized;
            }
          } catch {
            // Local delete already persisted
          }
        }
      }
      return nextLocal;
    },
    [scopeKey, user]
  );

  return {
    addresses,
    defaultAddress: getDefaultSavedAddress(addresses),
    loadingAddresses,
    saveAddress,
    setDefaultAddress,
    deleteAddress,
  };
}
