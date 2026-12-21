import { Product, Store, StoreAddition, StoreSize } from "../types";

const ARABIC_INDIC_MAP: Record<string, string> = {
  "٠": "0", "١": "1", "٢": "2", "٣": "3", "٤": "4",
  "٥": "5", "٦": "6", "٧": "7", "٨": "8", "٩": "9",
  "۰": "0", "۱": "1", "۲": "2", "۳": "3", "۴": "4",
  "۵": "5", "۶": "6", "۷": "7", "۸": "8", "۹": "9"
};

/**
 * Converts Arabic-Indic and Persian digits into standard Western ASCII digits.
 */
export function normalizeDigits(input: string): string {
  return input.replace(/[٠-٩۰-۹]/g, (ch) => ARABIC_INDIC_MAP[ch] ?? ch);
}

/**
 * Clamps a numeric or string discount percentage into an integer within 0..99.
 */
export function normalizeDiscountPercent(value?: number | string | null): number {
  if (value === undefined || value === null || value === "") return 0;
  const cleaned = typeof value === "string"
    ? normalizeDigits(value).replace(/[^0-9.]/g, "")
    : String(value);
  const num = Number(cleaned);
  if (!Number.isFinite(num) || num <= 0) return 0;
  return Math.min(99, Math.round(num));
}

/**
 * Extracts a store-wide discount percentage from Arabic/English offer text.
 * Examples:
 *  - "خصم خاص 20% لجميع زبائن التطبيق" -> 20
 *  - "تخفيض ٢٠٪" -> 20
 *  - "عرض 15 بالمية" -> 15
 *  - "خصم 25 بالمئة على كل شيء" -> 25
 */
export function extractDiscountPercentFromText(text?: string | null): number {
  if (!text || typeof text !== "string") return 0;
  const normalized = normalizeDigits(text);

  // Explicit percentage sign (% or Arabic ٪)
  const percentSignMatch = normalized.match(/(?:^|[^\d])(\d{1,2})\s*[%٪]/);
  if (percentSignMatch) {
    const val = Number(percentSignMatch[1]);
    if (val >= 1 && val <= 99) return val;
  }

  // Arabic worded percentage ("20 بالمية", "20 بالمئة", "20 بالمائة", "20 في المية")
  const wordedMatch = normalized.match(/(?:^|[^\d])(\d{1,2})\s*(?:بالمي[ةه]|بالمئ[ةه]|بالمائ[ةه]|في\s+الم[يئ][ةه])/);
  if (wordedMatch) {
    const val = Number(wordedMatch[1]);
    if (val >= 1 && val <= 99) return val;
  }

  // Keyword + number ("خصم 20", "تخفيض 15")
  const keywordMatch = normalized.match(/(?:خصم|تخفيض|حسم)\s*(?:خاص|كبير|بنسبة|قدر[ةه])?\s*(\d{1,2})(?!\s*(?:ل\.?س|ليرة|دقيقة|ساعة|يوم|قطعة|وجبة|صنف|أصناف|دينار|ريال|دولار|\$))/);
  if (keywordMatch) {
    const val = Number(keywordMatch[1]);
    if (val >= 1 && val <= 99) return val;
  }

  return 0;
}

/**
 * Resolves the active store-wide discount percentage.
 * An explicit numeric `store.discountPercent` (including 0 when canceled) takes precedence.
 * If undefined, falls back to auto-detecting a percentage from `store.tickerAnnouncement`.
 */
export function getStoreDiscountPercent(
  store?: Pick<Store, "discountPercent" | "tickerAnnouncement"> | null
): number {
  if (!store) return 0;
  if (typeof store.discountPercent === "number" && Number.isFinite(store.discountPercent)) {
    return normalizeDiscountPercent(store.discountPercent);
  }
  return extractDiscountPercentFromText(store.tickerAnnouncement);
}

/**
 * Applies a percentage discount to a base price, rounding to the nearest whole number.
 */
export function applyDiscount(price: number, discountPercent: number): number {
  const safePrice = Number.isFinite(Number(price)) ? Math.max(0, Number(price)) : 0;
  const pct = normalizeDiscountPercent(discountPercent);
  if (pct <= 0 || safePrice <= 0) return safePrice;
  return Math.max(0, Math.round(safePrice * (1 - pct / 100)));
}

export interface EffectiveProductPricing {
  originalPrice: number | null;
  finalPrice: number;
  discountPercent: number;
  hasDiscount: boolean;
  isStoreWide: boolean;
  badgeLabel: string | null;
}

/**
 * Computes consistent before/after pricing for any product, combining
 * per-product offers (`originalPrice` > `price`) and store-wide discounts.
 * Never double-discounts a product that already carries its own higher discount.
 */
export function getEffectiveProductPricing(
  product: Pick<Product, "price" | "originalPrice" | "isOffer" | "offerLabel">,
  store?: Pick<Store, "discountPercent" | "tickerAnnouncement"> | null
): EffectiveProductPricing {
  const rawPrice = Number(product.price);
  const basePrice = Number.isFinite(rawPrice) && rawPrice > 0 ? rawPrice : 0;

  const rawOriginal = Number(product.originalPrice);
  const hasOwnOriginal = Number.isFinite(rawOriginal) && rawOriginal > basePrice;
  const ownDiscountPercent = hasOwnOriginal
    ? Math.max(1, Math.min(99, Math.round(((rawOriginal - basePrice) / rawOriginal) * 100)))
    : 0;

  const storePct = getStoreDiscountPercent(store);

  if (storePct > 0 && basePrice > 0) {
    // Prevent double-discounting when a product already has an equal or higher individual offer
    if (hasOwnOriginal && ownDiscountPercent >= storePct) {
      return {
        originalPrice: rawOriginal,
        finalPrice: basePrice,
        discountPercent: ownDiscountPercent,
        hasDiscount: true,
        isStoreWide: false,
        badgeLabel: product.offerLabel || `خصم ${ownDiscountPercent}%`
      };
    }

    const referenceOriginal = hasOwnOriginal ? rawOriginal : basePrice;
    const discountedPrice = applyDiscount(referenceOriginal, storePct);
    if (discountedPrice < referenceOriginal) {
      return {
        originalPrice: referenceOriginal,
        finalPrice: discountedPrice,
        discountPercent: storePct,
        hasDiscount: true,
        isStoreWide: true,
        badgeLabel: `خصم ${storePct}%`
      };
    }
  }

  if (hasOwnOriginal) {
    return {
      originalPrice: rawOriginal,
      finalPrice: basePrice,
      discountPercent: ownDiscountPercent,
      hasDiscount: true,
      isStoreWide: false,
      badgeLabel: product.offerLabel || `خصم ${ownDiscountPercent}%`
    };
  }

  return {
    originalPrice: null,
    finalPrice: basePrice,
    discountPercent: 0,
    hasDiscount: false,
    isStoreWide: false,
    badgeLabel: product.isOffer ? (product.offerLabel || "عرض خاص") : null
  };
}

/**
 * Computes discounted pricing for a specific product size option.
 */
export function getEffectiveSizePricing(
  sizePrice: number,
  product: Pick<Product, "price" | "originalPrice" | "isOffer" | "offerLabel">,
  store?: Pick<Store, "discountPercent" | "tickerAnnouncement"> | null
): { originalPrice: number | null; finalPrice: number; discountPercent: number; hasDiscount: boolean } {
  const safeSizePrice = Number.isFinite(Number(sizePrice)) && Number(sizePrice) > 0 ? Number(sizePrice) : 0;
  const storePct = getStoreDiscountPercent(store);

  if (storePct > 0 && safeSizePrice > 0) {
    const finalPrice = applyDiscount(safeSizePrice, storePct);
    if (finalPrice < safeSizePrice) {
      return {
        originalPrice: safeSizePrice,
        finalPrice,
        discountPercent: storePct,
        hasDiscount: true
      };
    }
  }

  return {
    originalPrice: null,
    finalPrice: safeSizePrice,
    discountPercent: 0,
    hasDiscount: false
  };
}

export interface CartItemPricing {
  unitOriginalBasePrice: number;
  unitFinalBasePrice: number;
  additionsTotal: number;
  originalTotalItemPrice: number;
  totalItemPrice: number;
  discountPercent: number;
  hasDiscount: boolean;
}

/**
 * Computes exact cart unit pricing (before and after discount) for a product with optional size/additions.
 * Discounts apply to the product/size price; optional paid additions are summed as-is.
 */
export function getCartItemPricing(
  product: Pick<Product, "price" | "originalPrice" | "isOffer" | "offerLabel">,
  store?: Pick<Store, "discountPercent" | "tickerAnnouncement"> | null,
  selectedSize?: StoreSize,
  selectedAdditions: StoreAddition[] = []
): CartItemPricing {
  const additionsTotal = selectedAdditions.reduce((sum, a) => sum + (Number(a.price) || 0), 0);

  if (selectedSize) {
    const szPricing = getEffectiveSizePricing(selectedSize.price, product, store);
    const origBase = szPricing.originalPrice ?? szPricing.finalPrice;
    return {
      unitOriginalBasePrice: origBase,
      unitFinalBasePrice: szPricing.finalPrice,
      additionsTotal,
      originalTotalItemPrice: origBase + additionsTotal,
      totalItemPrice: szPricing.finalPrice + additionsTotal,
      discountPercent: szPricing.discountPercent,
      hasDiscount: szPricing.hasDiscount
    };
  }

  const prodPricing = getEffectiveProductPricing(product, store);
  const origBase = prodPricing.originalPrice ?? prodPricing.finalPrice;
  return {
    unitOriginalBasePrice: origBase,
    unitFinalBasePrice: prodPricing.finalPrice,
    additionsTotal,
    originalTotalItemPrice: origBase + additionsTotal,
    totalItemPrice: prodPricing.finalPrice + additionsTotal,
    discountPercent: prodPricing.discountPercent,
    hasDiscount: prodPricing.hasDiscount
  };
}
