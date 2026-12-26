import { Product } from "../types";

export interface WeightPreset {
  kg: number;
  label: string;
  shortLabel: string;
}

export const WEIGHT_PRESETS: WeightPreset[] = [
  { kg: 0.25, label: "ربع كيلو (250 غ)", shortLabel: "ربع كيلو" },
  { kg: 0.5, label: "نصف كيلو (500 غ)", shortLabel: "نصف كيلو" },
  { kg: 0.75, label: "ثلاث أرباع (750 غ)", shortLabel: "750 غ" },
  { kg: 1, label: "كيلو كامل (1 كغ)", shortLabel: "كيلو كامل" },
  { kg: 1.5, label: "كيلو ونصف (1.5 كغ)", shortLabel: "كيلو ونصف" },
  { kg: 2, label: "2 كيلو (2 كغ)", shortLabel: "2 كيلو" }
];

/**
 * Returns true when a product is sold per full kilogram (e.g. "كيلو", "كغ", "1 كيلو").
 * Returns false for pre-portioned units like "نصف كيلو" or "ربع كيلو".
 */
export function isKiloUnitProduct(product?: Pick<Product, "unit"> | null): boolean {
  const unit = (product?.unit || "").trim().toLowerCase();
  if (!unit) return false;
  if (unit.includes("نصف") || unit.includes("نص") || unit.includes("ربع")) return false;
  return (
    unit === "كيلو" ||
    unit === "كيلو كامل" ||
    unit === "1 كيلو" ||
    unit === "كغ" ||
    unit === "كيلوغرام" ||
    unit === "كيلو غرام" ||
    unit === "kg" ||
    unit === "كجم"
  );
}

/**
 * Returns true if a merchant option label describes a weight preset rather than
 * a cutting/preparation/style option (like "منظف ومقطع" or "مفروم ناعم").
 */
export function isWeightOptionLabel(label?: string | null): boolean {
  const text = (label || "").trim().toLowerCase();
  if (!text) return false;
  return (
    text === "كيلو" ||
    text === "كيلو كامل" ||
    text === "1 كيلو" ||
    text === "نصف كيلو" ||
    text === "نص كيلو" ||
    text === "ربع كيلو" ||
    text === "كيلو ونصف" ||
    text === "كيلو ونص" ||
    text === "2 كيلو" ||
    text === "3 كيلو" ||
    text === "500 غ" ||
    text === "250 غ" ||
    text === "750 غ" ||
    /^\d+(\.\d+)?\s*(كيلو|كغ|kg|كجم|غ|غرام)$/.test(text)
  );
}

/**
 * Formats a weight value in kilograms into a clear Arabic label saved inside cart items.
 */
export function formatWeightLabel(kg: number): string {
  const rounded = Math.round(kg * 100) / 100;
  const preset = WEIGHT_PRESETS.find((p) => Math.abs(p.kg - rounded) < 0.001);
  if (preset) return preset.label;
  if (rounded < 1) {
    return `${Math.round(rounded * 1000)} غرام`;
  }
  if (Number.isInteger(rounded)) {
    return `${rounded} كيلو`;
  }
  return `${rounded} كيلو`;
}

/**
 * Calculates a proportional suggested price for quick-tap weight chips in merchant/admin forms.
 */
export function getSuggestedOptionPrice(optionName: string, basePrice: number): number {
  const safeBase = Number.isFinite(basePrice) && basePrice > 0 ? basePrice : 0;
  if (safeBase <= 0) return 0;

  const text = optionName.trim().toLowerCase();
  if (text.includes("ربع")) return Math.round(safeBase * 0.25);
  if (text.includes("كيلو ونصف") || text.includes("كيلو ونص") || text.includes("1.5")) {
    return Math.round(safeBase * 1.5);
  }
  if (text.includes("نصف") || text.includes("نص") || text.includes("500")) {
    return Math.round(safeBase * 0.5);
  }
  if (text.includes("2 كيلو") || text.includes("كيلوين")) return Math.round(safeBase * 2);
  if (text.includes("3 كيلو")) return Math.round(safeBase * 3);
  if (text.includes("وقية")) return Math.round(safeBase * 0.2);

  return Math.round(safeBase);
}
