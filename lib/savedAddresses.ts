export interface SavedAddressItem {
  id: string;
  _id?: string;
  label: string;
  fullName: string;
  phone: string;
  house: string;
  street: string;
  area: string;
  city: string;
  state: string;
  pincode: string;
  landmark: string;
  isDefault: boolean;
}

const STORAGE_PREFIX = 'ccw_saved_addresses_';

export const getAddressScopeKey = (user?: { id?: string; _id?: string; email?: string } | null): string => {
  const uid = user?.id || user?._id || user?.email;
  return uid ? `${STORAGE_PREFIX}${String(uid).toLowerCase()}` : `${STORAGE_PREFIX}guest`;
};

const normalizeAddressRecord = (raw: any, index = 0): SavedAddressItem => ({
  id: String(raw?._id || raw?.id || `addr_${Date.now()}_${index}`),
  ...(raw?._id ? { _id: String(raw._id) } : {}),
  label: String(raw?.label || 'Home').trim() || 'Home',
  fullName: String(raw?.fullName || '').trim(),
  phone: String(raw?.phone || '').trim(),
  house: String(raw?.house || '').trim(),
  street: String(raw?.street || '').trim(),
  area: String(raw?.area || '').trim(),
  city: String(raw?.city || '').trim(),
  state: String(raw?.state || 'Kerala').trim() || 'Kerala',
  pincode: String(raw?.pincode || '').replace(/\D/g, '').trim(),
  landmark: String(raw?.landmark || '').trim(),
  isDefault: Boolean(raw?.isDefault),
});

export const normalizeAddressList = (list: any[]): SavedAddressItem[] => {
  if (!Array.isArray(list)) return [];
  const cleaned = list
    .map((item, idx) => normalizeAddressRecord(item, idx))
    .filter((a) => Boolean(a.house || a.street || a.pincode));
  if (cleaned.length > 0 && !cleaned.some((a) => a.isDefault)) {
    cleaned[0].isDefault = true;
  }
  return cleaned;
};

export const readSavedAddresses = (scopeKey: string): SavedAddressItem[] => {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(scopeKey);
    let parsed = raw ? JSON.parse(raw) : [];
    // If logged-in scope is empty, merge any guest addresses saved earlier on this browser
    if ((!Array.isArray(parsed) || parsed.length === 0) && scopeKey !== `${STORAGE_PREFIX}guest`) {
      const guestRaw = localStorage.getItem(`${STORAGE_PREFIX}guest`);
      const guestParsed = guestRaw ? JSON.parse(guestRaw) : [];
      if (Array.isArray(guestParsed) && guestParsed.length > 0) {
        parsed = guestParsed;
      }
    }
    return normalizeAddressList(parsed);
  } catch {
    return [];
  }
};

export const writeSavedAddresses = (scopeKey: string, list: SavedAddressItem[]) => {
  if (typeof window === 'undefined') return;
  try {
    const normalized = normalizeAddressList(list);
    localStorage.setItem(scopeKey, JSON.stringify(normalized));
    if (scopeKey !== `${STORAGE_PREFIX}guest`) {
      localStorage.setItem(`${STORAGE_PREFIX}guest`, JSON.stringify(normalized));
    }
    window.dispatchEvent(new Event('ccw:addresses-updated'));
  } catch {
    // Ignore storage quota restrictions
  }
};

export const getDefaultSavedAddress = (list: SavedAddressItem[]): SavedAddressItem | null => {
  if (!Array.isArray(list) || list.length === 0) return null;
  return list.find((a) => a.isDefault) || list[0];
};

export const upsertLocalSavedAddress = (
  scopeKey: string,
  input: Partial<SavedAddressItem>
): SavedAddressItem[] => {
  const existing = readSavedAddresses(scopeKey);
  const pincode = String(input.pincode || '').replace(/\D/g, '').trim();
  const house = String(input.house || '').trim();
  const street = String(input.street || '').trim();
  if (!house || !street || pincode.length !== 6) return existing;

  const setAsDefault = input.isDefault === true || existing.length === 0;
  const targetId = input.id || input._id;

  const matchIdx = targetId
    ? existing.findIndex((a) => a.id === targetId || (a._id && a._id === targetId))
    : existing.findIndex(
        (a) =>
          a.house.toLowerCase() === house.toLowerCase() &&
          a.street.toLowerCase() === street.toLowerCase() &&
          a.pincode === pincode
      );

  const nextRecord: SavedAddressItem = {
    id:
      matchIdx > -1
        ? existing[matchIdx].id
        : String(targetId || `addr_${Date.now()}_${Math.floor(100 + Math.random() * 900)}`),
    ...(matchIdx > -1 && existing[matchIdx]._id ? { _id: existing[matchIdx]._id } : {}),
    ...(input._id ? { _id: String(input._id) } : {}),
    label: String(input.label || (matchIdx > -1 ? existing[matchIdx].label : 'Home') || 'Home').trim(),
    fullName: String(input.fullName || (matchIdx > -1 ? existing[matchIdx].fullName : '') || '').trim(),
    phone: String(input.phone || (matchIdx > -1 ? existing[matchIdx].phone : '') || '').trim(),
    house,
    street,
    area: String(input.area || (matchIdx > -1 ? existing[matchIdx].area : '') || '').trim(),
    city: String(input.city || (matchIdx > -1 ? existing[matchIdx].city : '') || '').trim(),
    state: String(input.state || 'Kerala').trim() || 'Kerala',
    pincode,
    landmark: String(input.landmark || (matchIdx > -1 ? existing[matchIdx].landmark : '') || '').trim(),
    isDefault: setAsDefault || (matchIdx > -1 && existing[matchIdx].isDefault),
  };

  let nextList = existing.map((item) => ({
    ...item,
    isDefault: setAsDefault ? false : item.isDefault,
  }));

  if (matchIdx > -1) {
    nextList[matchIdx] = nextRecord;
  } else {
    nextList = [nextRecord, ...nextList];
  }

  const normalized = normalizeAddressList(nextList).slice(0, 10);
  writeSavedAddresses(scopeKey, normalized);
  return normalized;
};

export const setDefaultLocalSavedAddress = (
  scopeKey: string,
  addressId: string
): SavedAddressItem[] => {
  const existing = readSavedAddresses(scopeKey);
  const next = existing.map((item) => ({
    ...item,
    isDefault: item.id === addressId || item._id === addressId,
  }));
  const normalized = normalizeAddressList(next);
  writeSavedAddresses(scopeKey, normalized);
  return normalized;
};

export const deleteLocalSavedAddress = (
  scopeKey: string,
  addressId: string
): SavedAddressItem[] => {
  const existing = readSavedAddresses(scopeKey);
  const filtered = existing.filter(
    (item) => item.id !== addressId && item._id !== addressId
  );
  const normalized = normalizeAddressList(filtered);
  writeSavedAddresses(scopeKey, normalized);
  return normalized;
};
