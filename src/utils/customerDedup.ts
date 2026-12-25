import { RegisteredCustomer } from "../types";

const ARABIC_INDIC_MAP: Record<string, string> = {
  "٠": "0", "١": "1", "٢": "2", "٣": "3", "٤": "4",
  "٥": "5", "٦": "6", "٧": "7", "٨": "8", "٩": "9",
  "۰": "0", "۱": "1", "۲": "2", "۳": "3", "۴": "4",
  "۵": "5", "۶": "6", "۷": "7", "۸": "8", "۹": "9"
};

/**
 * Normalizes a customer phone number so variants like
 * "0951854257", "963951854257", "+963 951 854 257", and "٠٩٥١٨٥٤٢٥٧"
 * all map to the exact same canonical string.
 */
export function normalizeCustomerPhone(phone?: string | null): string {
  if (!phone) return "";
  const ascii = String(phone).replace(/[٠-٩۰-۹]/g, (ch) => ARABIC_INDIC_MAP[ch] ?? ch);
  let digits = ascii.replace(/[^0-9]/g, "");
  if (!digits) return "";

  if (digits.startsWith("00963")) {
    digits = digits.slice(5);
    if (digits.startsWith("0")) digits = digits.slice(1);
    return digits.startsWith("9") ? `0${digits}` : digits;
  }
  if (digits.startsWith("963")) {
    digits = digits.slice(3);
    if (digits.startsWith("0")) digits = digits.slice(1);
    return digits.startsWith("9") ? `0${digits}` : digits;
  }
  if (digits.length === 9 && digits.startsWith("9")) {
    return `0${digits}`;
  }
  return digits;
}

/**
 * Returns a deterministic ID for a customer account based on normalized phone
 * so simultaneous sign-ups from different devices target the exact same document.
 */
export function buildCanonicalCustomerId(phone?: string | null, fallbackId?: string): string {
  const norm = normalizeCustomerPhone(phone);
  if (norm) return `cust_${norm}`;
  return fallbackId || `cust_${Date.now()}`;
}

function getRecencyMs(c: RegisteredCustomer): number {
  const raw = c.lastLogin || c.registeredAt || "";
  if (!raw) return 0;
  const parsed = Date.parse(raw);
  return Number.isFinite(parsed) ? parsed : 0;
}

function countFilledFields(c: RegisteredCustomer): number {
  let score = 0;
  if (c.name && c.name.trim()) score += 1;
  if (c.username && c.username.trim()) score += 2;
  if (c.password && c.password.trim()) score += 2;
  if (c.pin && c.pin.trim()) score += 1;
  if (c.addressLandmark && c.addressLandmark.trim()) score += 1;
  if (c.addressDetails && c.addressDetails.trim()) score += 1;
  if (c.notes && c.notes.trim()) score += 1;
  if (c.avatar && c.avatar.trim()) score += 1;
  return score;
}

function pickCanonicalId(a: RegisteredCustomer, b: RegisteredCustomer, normPhone: string): string {
  const canonicalForPhone = normPhone ? `cust_${normPhone}` : "";
  if (canonicalForPhone && a.id === canonicalForPhone) return a.id;
  if (canonicalForPhone && b.id === canonicalForPhone) return b.id;
  // Prefer non-placeholder IDs
  const aTemp = !a.id || a.id === "cust_saved";
  const bTemp = !b.id || b.id === "cust_saved";
  if (!aTemp && bTemp) return a.id;
  if (aTemp && !bTemp) return b.id;
  // Otherwise deterministic tie-breaker so all devices keep the same doc
  return (a.id || "").localeCompare(b.id || "") <= 0 ? (a.id || b.id) : (b.id || a.id);
}

/**
 * Merges two duplicate customer records for the same phone number without losing any data.
 */
export function mergeCustomerRecords(
  first: RegisteredCustomer,
  second: RegisteredCustomer
): RegisteredCustomer {
  const normPhone = normalizeCustomerPhone(first.phone || second.phone);
  const firstTime = getRecencyMs(first);
  const secondTime = getRecencyMs(second);

  // Newer record takes precedence for mutable profile/auth fields; tie breaks on richer record
  const primary =
    secondTime > firstTime
      ? second
      : firstTime > secondTime
      ? first
      : countFilledFields(second) > countFilledFields(first)
      ? second
      : first;
  const secondary = primary === first ? second : first;

  const isGenericName = (n?: string) => {
    const clean = (n || "").trim();
    return !clean || clean === "زبون متسوق" || clean === "زبون" || /^زبون\s+\d+$/.test(clean);
  };

  const mergedName =
    !isGenericName(primary.name)
      ? primary.name
      : !isGenericName(secondary.name)
      ? secondary.name
      : primary.name || secondary.name;

  const mergedPin = primary.pin || secondary.pin || primary.password || secondary.password;
  const mergedPassword = primary.password || secondary.password || mergedPin;

  return {
    ...secondary,
    ...primary,
    id: pickCanonicalId(first, second, normPhone),
    name: mergedName,
    phone: normPhone || primary.phone || secondary.phone,
    username: primary.username || secondary.username,
    password: mergedPassword,
    pin: mergedPin,
    addressLandmark: primary.addressLandmark || secondary.addressLandmark,
    addressDetails: primary.addressDetails || secondary.addressDetails,
    notes: primary.notes || secondary.notes,
    avatar: primary.avatar || secondary.avatar,
    registeredBy: primary.registeredBy || secondary.registeredBy,
    registeredAt:
      secondary.registeredAt && primary.registeredAt
        ? (Date.parse(secondary.registeredAt) < Date.parse(primary.registeredAt)
            ? secondary.registeredAt
            : primary.registeredAt)
        : (primary.registeredAt || secondary.registeredAt),
    lastLogin:
      secondTime >= firstTime
        ? (second.lastLogin || first.lastLogin)
        : (first.lastLogin || second.lastLogin),
    totalOrdersCount: Math.max(first.totalOrdersCount || 0, second.totalOrdersCount || 0),
    totalSpent: Math.max(first.totalSpent || 0, second.totalSpent || 0)
  };
}

export interface DeduplicationResult {
  unique: RegisteredCustomer[];
  duplicateIds: string[];
  hadDuplicates: boolean;
}

/**
 * Deduplicates a list of RegisteredCustomer records by normalized phone number.
 * Returns the merged unique list plus IDs of redundant duplicate documents so callers
 * can clean them up in Firestore / server storage.
 */
export function deduplicateCustomers(customers: RegisteredCustomer[]): DeduplicationResult {
  const map = new Map<string, RegisteredCustomer>();
  const duplicateIds = new Set<string>();
  const seenIds = new Set<string>();
  let hadDuplicates = false;

  for (const raw of customers) {
    if (!raw) continue;
    const normPhone = normalizeCustomerPhone(raw.phone);
    const key = normPhone ? `phone:${normPhone}` : `id:${raw.id || raw.name}`;

    if (map.has(key)) {
      hadDuplicates = true;
      const existing = map.get(key)!;
      const merged = mergeCustomerRecords(existing, raw);
      if (existing.id && existing.id !== merged.id) duplicateIds.add(existing.id);
      if (raw.id && raw.id !== merged.id) duplicateIds.add(raw.id);
      map.set(key, merged);
    } else {
      const normalizedRecord: RegisteredCustomer = normPhone
        ? { ...raw, phone: normPhone }
        : raw;
      map.set(key, normalizedRecord);
      if (raw.id && seenIds.has(raw.id)) {
        hadDuplicates = true;
      }
      if (raw.id) seenIds.add(raw.id);
    }
  }

  // Never mark a kept canonical ID as duplicate
  const keptIds = new Set(Array.from(map.values()).map((c) => c.id));
  const finalDuplicateIds = Array.from(duplicateIds).filter((id) => id && !keptIds.has(id));

  return {
    unique: Array.from(map.values()),
    duplicateIds: finalDuplicateIds,
    hadDuplicates
  };
}
