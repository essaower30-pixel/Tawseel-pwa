import React, { useState, useMemo, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  ArrowRight, ShoppingCart, Plus, Minus, Star, Clock, Check, X, Shield, Phone, 
  Sparkles, Send, MessageSquare, Pill, Stethoscope, ShoppingBag, Edit3, 
  SlidersHorizontal, RotateCcw, Search, Tag, ArrowUpDown, ThumbsUp, Award, 
  Heart, MessageCircle, Copy, PhoneCall, CheckCircle2, Car, Wrench, ShieldCheck,
  MapPin, CheckCircle, Info, Truck, Utensils, Shirt, Beef, Leaf, CakeSlice, Store as StoreIcon, Fuel
} from "lucide-react";
import { CartItem, Order, Product, Store, StoreAddition, StoreReview, StoreSize, UserProfile } from "../types";
import { ContactActions } from "./ContactActions";
import { PrescriptionModal } from "./PrescriptionModal";
import { CustomStoreOrderModal } from "./CustomStoreOrderModal";
import { StoreReviewModal } from "./StoreReviewModal";
import { openWhatsApp, formatWhatsAppPhone } from "../utils/whatsapp";
import { matchesArabicSearch } from "../utils/arabicSearch";
import {
  getCartItemPricing,
  getEffectiveProductPricing,
  getEffectiveSizePricing,
  getStoreDiscountPercent
} from "../utils/pricing";
import { getStoreProfile } from "../utils/storeProfiles";
import { StoreProfileIcon } from "./StoreProfileIcon";
import {
  WEIGHT_PRESETS,
  formatWeightLabel,
  isKiloUnitProduct,
  isWeightOptionLabel
} from "../utils/weight";

interface StoreDetailsProps {
  store: Store;
  onBack: () => void;
  cartItems: CartItem[];
  onAddToCart: (product: Product, selectedSize?: StoreSize, selectedAdditions?: StoreAddition[], itemNote?: string) => void;
  onRemoveFromCart: (product: Product, selectedSize?: StoreSize, selectedAdditions?: StoreAddition[], itemNote?: string) => void;
  onViewCart: () => void;
  products: Product[];
  customerUser: UserProfile | null;
  onSubmitCustomOrder?: (orderData: any) => void;
  landmarks?: string[];
  currentLandmark?: string;
  reviews?: StoreReview[];
  onAddReview?: (review: Omit<StoreReview, "id" | "createdAt">) => void;
  userOrders?: Order[];
  isEmergencyRush?: boolean;
  initialOnlyOffers?: boolean;
}

export const StoreDetails: React.FC<StoreDetailsProps> = ({
  store,
  onBack,
  cartItems,
  onAddToCart,
  onRemoveFromCart,
  onViewCart,
  products,
  customerUser,
  onSubmitCustomOrder,
  landmarks = ["دوار الساعة (وسط البلد)", "تقاطع الشمال", "تقاطع الجنوب", "مفرق الشرق", "مستودع الغرب", "مسجد الروضة الكبير", "مدرسة المتفوقين الثانوية", "مستوصف القرية الصحي", "ساحة البلدية والديوان", "مجمع الياسمين السكني"],
  currentLandmark = "دوار الساعة (وسط البلد)",
  reviews = [],
  onAddReview,
  userOrders = [],
  isEmergencyRush,
  initialOnlyOffers = false
}) => {
  const isStoreClosed = store.status === "closed";
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedSize, setSelectedSize] = useState<StoreSize | null>(null);
  const [selectedAdditions, setSelectedAdditions] = useState<StoreAddition[]>([]);
  const [selectedWeightKg, setSelectedWeightKg] = useState<number>(1);
  const [selectedWeightInput, setSelectedWeightInput] = useState<string>("1");
  const [selectedCutNote, setSelectedCutNote] = useState<string>("");
  const [itemNote, setItemNote] = useState<string>("");

  // Price & Budget Slider State
  const [maxPriceFilter, setMaxPriceFilter] = useState<number | null>(null);
  const [onlyOffers, setOnlyOffers] = useState<boolean>(initialOnlyOffers);
  const [sortBy, setSortBy] = useState<"default" | "price_asc" | "price_desc">("default");
  const [showPriceSlider, setShowPriceSlider] = useState<boolean>(false);

  // Special Modals
  const [showPrescriptionModal, setShowPrescriptionModal] = useState(false);
  const [showCustomOrderModal, setShowCustomOrderModal] = useState(false);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);

  // Background scroll lock for StoreDetails modals
  useEffect(() => {
    const isModalOpen = Boolean(
      selectedProduct ||
      showCustomOrderModal ||
      showPrescriptionModal ||
      isReviewModalOpen
    );

    if (isModalOpen) {
      document.body.classList.add("modal-open");
      document.body.style.overflow = "hidden";
    } else {
      document.body.classList.remove("modal-open");
      document.body.style.overflow = "";
    }

    return () => {
      document.body.classList.remove("modal-open");
      document.body.style.overflow = "";
    };
  }, [selectedProduct, showCustomOrderModal, showPrescriptionModal, isReviewModalOpen]);

  // Main Tabs: "products" (menu) vs "reviews" (ratings & feedback)
  const [activeMainTab, setActiveMainTab] = useState<"products" | "reviews">("products");
  const [reviewStarFilter, setReviewStarFilter] = useState<"all" | "5" | "4" | "with_comments">("all");

  // Helper to format review date safely
  const formatReviewDate = (dateStr?: string) => {
    if (!dateStr) return "مؤخراً";
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return "مؤخراً";
      return d.toLocaleDateString("ar-SY", {
        year: "numeric",
        month: "short",
        day: "numeric"
      });
    } catch {
      return "مؤخراً";
    }
  };

  // Reviews list for this store
  const storeReviewsList = useMemo(() => {
    return (reviews || []).filter(
      (r) => r && (r.storeId === store.id || (r.storeName && store.name && r.storeName === store.name))
    );
  }, [reviews, store.id, store.name]);

  // Computed Rating Statistics
  const ratingStats = useMemo(() => {
    if (!storeReviewsList || storeReviewsList.length === 0) {
      const initialAvg = (store.rating !== undefined && store.rating !== null) ? Number(store.rating) : 0;
      return {
        average: initialAvg,
        totalCount: store.ratingCount || 0,
        breakdown: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 } as Record<number, number>,
        hasReviews: false
      };
    }
    const ratedReviews = storeReviewsList.filter((r) => r && typeof r.rating === "number" && r.rating > 0);
    const sum = ratedReviews.reduce((acc, curr) => acc + Number(curr.rating), 0);
    const avg = ratedReviews.length > 0 ? Number((sum / ratedReviews.length).toFixed(1)) : (store.rating !== undefined && store.rating !== null ? Number(store.rating) : 0);
    const breakdown: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    storeReviewsList.forEach((r) => {
      const star = Math.round(Number(r?.rating) || 0);
      if (star >= 1 && star <= 5) {
        breakdown[star] = (breakdown[star] || 0) + 1;
      }
    });
    return {
      average: avg,
      totalCount: storeReviewsList.length,
      breakdown,
      hasReviews: true
    };
  }, [storeReviewsList, store.rating, store.ratingCount]);

  // Filtered reviews based on user selection
  const filteredReviews = useMemo(() => {
    return storeReviewsList.filter((r) => {
      if (!r) return false;
      const numRating = typeof r.rating === "number" ? r.rating : (Number(r.rating) || 0);
      if (reviewStarFilter === "5") return Math.round(numRating) === 5;
      if (reviewStarFilter === "4") return numRating >= 4;
      if (reviewStarFilter === "with_comments") return Boolean(r.comment && r.comment.trim().length > 0);
      return true;
    });
  }, [storeReviewsList, reviewStarFilter]);

  // Check if customer has an eligible completed order that can be reviewed
  const eligibleDeliveredOrder = useMemo(() => {
    if (!userOrders || userOrders.length === 0) return null;
    return userOrders.find((o) => {
      if (!o) return false;
      const isThisStore = o.storeId === store.id || (o.storeName && store.name && o.storeName === store.name);
      const isDelivered = o.status === "delivered";
      const alreadyReviewed = storeReviewsList.some((r) => r.orderId === o.id);
      return isThisStore && isDelivered && !alreadyReviewed;
    });
  }, [userOrders, store.id, store.name, storeReviewsList]);

  const allStoreProducts = useMemo(() => {
    return products.filter(
      (p) =>
        p.storeId === store.id &&
        !p.isHidden &&
        p.isApproved !== false &&
        p.approvalStatus !== "pending" &&
        p.approvalStatus !== "rejected"
    );
  }, [products, store.id]);

  // Safe item price parser (handles numbers, strings with commas or non-digits)
  const parseItemPrice = useCallback((price: any): number => {
    if (typeof price === "number") return isNaN(price) ? 0 : price;
    if (typeof price === "string") {
      const cleaned = price.replace(/[^0-9.]/g, "");
      const val = parseFloat(cleaned);
      return isNaN(val) ? 0 : val;
    }
    return 0;
  }, []);

  const storeDiscountPercent = useMemo(() => getStoreDiscountPercent(store), [store]);

  // Compute safe non-locking price range across all products & their sizes (using effective discounted prices)
  const storePriceRange = useMemo(() => {
    if (allStoreProducts.length === 0) return { min: 0, max: 10000 };
    const allPrices: number[] = [];
    allStoreProducts.forEach((p) => {
      const base = getEffectiveProductPricing(
        { ...p, price: parseItemPrice(p.price) },
        store
      ).finalPrice;
      if (base > 0) allPrices.push(base);
      if (p.sizes && p.sizes.length > 0) {
        p.sizes.forEach((s) => {
          const sPrice = getEffectiveSizePricing(parseItemPrice(s.price), p, store).finalPrice;
          if (sPrice > 0) allPrices.push(sPrice);
        });
      }
    });

    if (allPrices.length === 0) return { min: 0, max: 10000 };
    const minVal = Math.min(...allPrices);
    const maxVal = Math.max(...allPrices);

    // If min and max are identical (e.g., 1 product or all uniform), provide a workable range so slider never locks
    const safeMin = minVal === maxVal ? 0 : minVal;
    const safeMax = minVal === maxVal ? Math.max(minVal + 1000, Math.ceil(minVal * 1.5)) : maxVal;

    return { min: safeMin, max: safeMax };
  }, [allStoreProducts, parseItemPrice, store]);

  const minStorePrice = storePriceRange.min;
  const maxStorePrice = storePriceRange.max;

  // Current slider value (if null, equals maxStorePrice)
  const currentMaxPrice = useMemo(() => {
    if (maxPriceFilter === null) return maxStorePrice;
    return Math.min(maxStorePrice, Math.max(minStorePrice, maxPriceFilter));
  }, [maxPriceFilter, minStorePrice, maxStorePrice]);

  // Step for smooth slider adjustments (fine-grained for all price scales)
  const sliderStep = useMemo(() => {
    const diff = maxStorePrice - minStorePrice;
    if (diff <= 100) return 1;
    if (diff <= 1000) return 5;
    if (diff <= 5000) return 25;
    if (diff <= 20000) return 100;
    if (diff <= 100000) return 500;
    return 1000;
  }, [minStorePrice, maxStorePrice]);

  // Helper to snap values to valid slider step grid
  const snapToStep = useCallback((val: number) => {
    const clamped = Math.min(maxStorePrice, Math.max(minStorePrice, val));
    const stepCount = Math.round((clamped - minStorePrice) / sliderStep);
    return minStorePrice + stepCount * sliderStep;
  }, [minStorePrice, maxStorePrice, sliderStep]);

  const economicPrice = useMemo(() => {
    return snapToStep(minStorePrice + (maxStorePrice - minStorePrice) * 0.33);
  }, [minStorePrice, maxStorePrice, snapToStep]);

  const mediumPrice = useMemo(() => {
    return snapToStep(minStorePrice + (maxStorePrice - minStorePrice) * 0.66);
  }, [minStorePrice, maxStorePrice, snapToStep]);

  const isPriceFiltered = maxPriceFilter !== null && maxPriceFilter < maxStorePrice;

  // Percentage for floating visual label badge and track progress fill
  const pricePercentage = useMemo(() => {
    if (maxStorePrice <= minStorePrice) return 100;
    const pct = ((currentMaxPrice - minStorePrice) / (maxStorePrice - minStorePrice)) * 100;
    return Math.min(100, Math.max(0, pct));
  }, [currentMaxPrice, minStorePrice, maxStorePrice]);

  // Filtered & Sorted products (accurate matching on effective discounted price and options)
  const storeProducts = useMemo(() => {
    return allStoreProducts
      .filter((p) => {
        const prodText = `${p.name} ${p.description || ""} ${p.category || ""}`;
        const matchesSearch = matchesArabicSearch(prodText, searchQuery);

        // Price check: considers effective discounted base price or cheapest size option
        const basePrice = getEffectiveProductPricing(
          { ...p, price: parseItemPrice(p.price) },
          store
        ).finalPrice;
        const minSizePrice = p.sizes && p.sizes.length > 0
          ? Math.min(...p.sizes.map((s) => getEffectiveSizePricing(parseItemPrice(s.price), p, store).finalPrice))
          : basePrice;
        const effectiveItemPrice = Math.min(basePrice, minSizePrice);
        const matchesPrice = maxPriceFilter === null ? true : effectiveItemPrice <= maxPriceFilter;

        const matchesOffers = onlyOffers ? (!!p.isOffer || storeDiscountPercent > 0) : true;
        return matchesSearch && matchesPrice && matchesOffers;
      })
      .sort((a, b) => {
        const priceA = getEffectiveProductPricing({ ...a, price: parseItemPrice(a.price) }, store).finalPrice;
        const priceB = getEffectiveProductPricing({ ...b, price: parseItemPrice(b.price) }, store).finalPrice;
        if (sortBy === "price_asc") return priceA - priceB;
        if (sortBy === "price_desc") return priceB - priceA;
        return 0;
      });
  }, [allStoreProducts, searchQuery, maxPriceFilter, onlyOffers, sortBy, parseItemPrice, store, storeDiscountPercent]);

  const getProductCountInCart = (productId: string) => {
    return cartItems
      .filter((item) => item.product.id === productId)
      .reduce((sum, item) => sum + item.quantity, 0);
  };

  const totalCartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const getKiloBasePrice = useCallback((product: Product): number => {
    const fullKiloOption = product.sizes?.find((s) => {
      const n = (s.name || "").trim();
      return n === "كيلو" || n === "كيلو كامل" || n === "1 كيلو";
    });
    if (fullKiloOption && parseItemPrice(fullKiloOption.price) > 0) {
      return parseItemPrice(fullKiloOption.price);
    }
    return parseItemPrice(product.price);
  }, [parseItemPrice]);

  const buildWeightSelectedSize = useCallback(
    (product: Product, weightKg: number, cutNote?: string): StoreSize => {
      const safeWeight = Number.isFinite(weightKg) && weightKg >= 0.1 ? Math.round(weightKg * 100) / 100 : 1;
      const basePerKg = getKiloBasePrice(product);
      const label = formatWeightLabel(safeWeight);
      return {
        name: cutNote ? `${label} • ${cutNote}` : label,
        price: Math.round(basePerKg * safeWeight)
      };
    },
    [getKiloBasePrice]
  );

  const handleOpenCustomization = (product: Product) => {
    if (isStoreClosed) {
      alert(`عذراً، متجر (${store.name}) مغلق حالياً من قِبل صاحبه ولا يستقبل طلبات جديدة.`);
      return;
    }
    if (isEmergencyRush) {
      alert("عذراً، تم تجميد استقبال الطلبات مؤقتاً بسبب ضغط العمل العالي. لا يمكن إضافة أصناف للسلة حالياً.");
      return;
    }
    const isKilo = isKiloUnitProduct(product);
    if (isKilo || (product.sizes && product.sizes.length > 0) || (product.additions && product.additions.length > 0)) {
      setSelectedProduct(product);
      setSelectedWeightKg(1);
      setSelectedWeightInput("1");
      setSelectedCutNote("");
      setItemNote("");
      setSelectedSize(isKilo ? buildWeightSelectedSize(product, 1) : (product.sizes && product.sizes.length > 0 ? product.sizes[0] : null));
      setSelectedAdditions([]);
    } else {
      onAddToCart(product);
    }
  };

  const toggleAddition = (addition: StoreAddition) => {
    setSelectedAdditions((prev) =>
      prev.find((a) => a.name === addition.name)
        ? prev.filter((a) => a.name !== addition.name)
        : [...prev, addition]
    );
  };

  const handleSelectWeight = (weightKg: number) => {
    if (!selectedProduct) return;
    const maxWeight =
      selectedProduct.stock !== undefined && selectedProduct.stock >= 0.1
        ? selectedProduct.stock
        : 50;
    const clamped = Math.min(maxWeight, Math.max(0.1, Math.round(weightKg * 100) / 100));
    setSelectedWeightKg(clamped);
    setSelectedWeightInput(String(clamped));
    setSelectedSize(buildWeightSelectedSize(selectedProduct, clamped, selectedCutNote));
  };

  const confirmCustomizationAdd = () => {
    if (isStoreClosed) {
      alert(`عذراً، متجر (${store.name}) مغلق حالياً.`);
      return;
    }
    if (isEmergencyRush) {
      alert("عذراً، تم تجميد استقبال الطلبات مؤقتاً بسبب ضغط العمل العالي.");
      return;
    }
    if (selectedProduct) {
      const sizeToAdd = isKiloUnitProduct(selectedProduct)
        ? buildWeightSelectedSize(selectedProduct, selectedWeightKg, selectedCutNote)
        : (selectedSize || undefined);
      onAddToCart(selectedProduct, sizeToAdd, selectedAdditions, itemNote.trim() || undefined);
      setSelectedProduct(null);
      setSelectedSize(null);
      setSelectedAdditions([]);
      setSelectedWeightKg(1);
      setSelectedWeightInput("1");
      setSelectedCutNote("");
      setItemNote("");
    }
  };

  const calculateCustomPricing = () => {
    if (!selectedProduct) {
      return { originalTotalItemPrice: 0, totalItemPrice: 0, hasDiscount: false, discountPercent: 0 };
    }
    if (isKiloUnitProduct(selectedProduct)) {
      const weightSize = buildWeightSelectedSize(selectedProduct, selectedWeightKg, selectedCutNote);
      const basePricing = getCartItemPricing(selectedProduct, store, weightSize, selectedAdditions);
      // If the product has its own originalPrice > price (and no store-wide discount already applied),
      // show the proportionally scaled original price before offer.
      const ownOrig = Number(selectedProduct.originalPrice);
      const perKg = getKiloBasePrice(selectedProduct);
      if (!basePricing.hasDiscount && Number.isFinite(ownOrig) && ownOrig > perKg) {
        const origScaled = Math.round(ownOrig * selectedWeightKg) + basePricing.additionsTotal;
        return {
          ...basePricing,
          originalTotalItemPrice: origScaled,
          hasDiscount: true,
          discountPercent: Math.max(1, Math.min(99, Math.round(((ownOrig - perKg) / ownOrig) * 100)))
        };
      }
      return basePricing;
    }
    return getCartItemPricing(selectedProduct, store, selectedSize || undefined, selectedAdditions);
  };

  const isPharmacy = store.category === "pharmacies" || store.id === "store_shifa" || store.name.includes("صيدل");
  const isDoctor = store.category === "doctors" || store.name.includes("طبيب") || store.name.includes("دكتور") || store.name.includes("عيادة");
  const isDriver =
    store.category === "drivers" ||
    store.category === "taxi" ||
    store.category?.includes("سائق") ||
    store.category?.includes("تكسي") ||
    store.category?.includes("تاكسي") ||
    store.category?.includes("توصيل") ||
    store.id.includes("taxi") ||
    store.id.includes("driver") ||
    store.name.includes("سائق") ||
    store.name.includes("توصيل") ||
    store.name.includes("كابتن") ||
    store.name.includes("تكسي") ||
    store.name.includes("تاكسي");
  const isCraftsman =
    store.category === "crafts" ||
    store.category === "craftsmen" ||
    store.category === "craftsman" ||
    store.category === "services" ||
    store.category === "maintenance" ||
    store.category?.includes("مهن") ||
    store.category?.includes("حرف") ||
    store.category?.includes("صيان") ||
    store.category?.includes("خدم") ||
    store.id.includes("blacksmith") ||
    store.id.includes("painter") ||
    store.id.includes("plumber") ||
    store.id.includes("carpenter") ||
    store.id.includes("electrician") ||
    store.id.includes("gypsum") ||
    store.name.includes("حدادة") ||
    store.name.includes("دهان") ||
    store.name.includes("نجارة") ||
    store.name.includes("سباكة") ||
    store.name.includes("كهربا") ||
    store.name.includes("صيانة") ||
    store.name.includes("ديكور") ||
    store.name.includes("ورشة") ||
    store.name.includes("جبس") ||
    store.name.includes("تصليح") ||
    store.name.includes("فني") ||
    (store.isService && !isPharmacy && !isDoctor && !isDriver);
  const isDriverOrCraft = isDriver || isCraftsman;
  const storeProfile = useMemo(() => {
    const inferredCategory = isDoctor
      ? "doctors"
      : isPharmacy
      ? "pharmacies"
      : isDriver
      ? "drivers"
      : isCraftsman
      ? "crafts"
      : store.category;
    return getStoreProfile(inferredCategory, store.name, store.isService);
  }, [isDoctor, isPharmacy, isDriver, isCraftsman, store.category, store.name, store.isService]);

  const contactPhone = store.contactPhone || store.ownerPhone || "0966778899";
  const [copiedPhone, setCopiedPhone] = useState(false);

  const handleCopyPhone = (num: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(num);
    }
    setCopiedPhone(true);
    setTimeout(() => setCopiedPhone(false), 2200);
  };

  return (
    <div className="space-y-4 max-w-5xl mx-auto px-4 sm:px-6 pt-2 pb-36" dir="rtl">
      {/* Top Header & Compact Identification Banner (Raised to top, containing ONLY store name & activity type) */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="flex items-center gap-1.5 text-xs font-black text-slate-700 bg-white hover:bg-slate-50 py-2 px-3.5 rounded-xl border border-slate-200 shadow-xs cursor-pointer transition-all active:scale-95"
          >
            <ArrowRight className="w-4 h-4 text-orange-500" />
            <span>
              {isCraftsman ? "الرجوع للمهن والخدمات" : isDriver ? "الرجوع لخدمات التوصيل" : "الرجوع للمتاجر"}
            </span>
          </button>

          {totalCartCount > 0 && (
            <button
              type="button"
              onClick={onViewCart}
              className="flex items-center gap-2 text-xs font-black text-white bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 py-2 px-3.5 rounded-xl shadow-md shadow-orange-500/25 cursor-pointer active:scale-95"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>عرض السلة ({totalCartCount} سلع)</span>
            </button>
          )}
        </div>

        {/* Elevated Compact Identification Banner: Name + Activity Type ONLY */}
        <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 text-white rounded-2xl sm:rounded-3xl p-4 sm:p-5 border border-slate-800 shadow-lg relative overflow-hidden text-right">
          <div
            className="absolute inset-0 bg-cover bg-center opacity-15 pointer-events-none"
            style={{ backgroundImage: `url('${store.image}')` }}
          />
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1.5">
              <h2 className="text-xl sm:text-2xl md:text-3xl font-black text-white tracking-tight flex items-center gap-2">
                <span>{store.name}</span>
              </h2>

              <div className="flex flex-wrap items-center gap-2">
                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black border ${storeProfile.badgeDarkClass}`}>
                  <StoreProfileIcon profileId={storeProfile.id} className="w-3.5 h-3.5" />
                  <span>{storeProfile.activityLabel}</span>
                </span>

                {store.status === "closed" ? (
                  <span className="bg-rose-500/25 text-rose-300 border border-rose-500/40 text-[11px] font-black px-2.5 py-0.5 rounded-full flex items-center gap-1.5 shadow-sm">
                    <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                    <span>مغلق حالياً 🔴</span>
                  </span>
                ) : (
                  <span className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[11px] font-black px-2.5 py-0.5 rounded-full flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span>مفتوح ومتاح الآن 🟢</span>
                  </span>
                )}
              </div>
            </div>

            <a
              href="#store-full-details"
              className="self-start sm:self-center text-[11px] font-bold text-slate-300 hover:text-white bg-slate-800/90 hover:bg-slate-800 px-3.5 py-2 rounded-xl border border-slate-700 flex items-center gap-1.5 transition-all shadow-xs cursor-pointer select-none active:scale-95"
            >
              <Info className="w-3.5 h-3.5 text-orange-400" />
              <span>تفاصيل ومعلومات النشاط بالأسفل ⬇️</span>
            </a>
          </div>
        </div>
      </div>

      {/* Activity-Tailored Info Strip */}
      <div className={`border rounded-2xl px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-right shadow-xs ${storeProfile.stripBgClass}`}>
        <div className="flex items-center gap-2 min-w-0">
          <span className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 shadow-xs ${storeProfile.stripIconBgClass}`}>
            <StoreProfileIcon profileId={storeProfile.id} className="w-4 h-4" />
          </span>
          <span className={`text-xs font-black leading-snug ${storeProfile.stripTitleClass}`}>
            {storeProfile.stripText}
          </span>
        </div>
        <span className={`text-[10px] font-black border px-2.5 py-1 rounded-full shrink-0 ${storeProfile.stripPillClass}`}>
          {storeProfile.stripBadge}
        </span>
      </div>

      {/* Store Closed Warning Banner */}
      {store.status === "closed" && (
        <div
          className="bg-rose-600 text-white p-4 sm:p-5 rounded-2xl sm:rounded-3xl shadow-xl flex items-center justify-between gap-4 border border-rose-500 text-right animate-fade-in"
          dir="rtl"
        >
          <div className="flex items-center gap-3">
            <span className="text-3xl shrink-0">🔒</span>
            <div>
              <h4 className="font-black text-sm sm:text-base">
                تنبيه: متجر ({store.name}) مغلق حالياً
              </h4>
              <p className="text-xs text-rose-100 mt-1 leading-relaxed">
                قام صاحب المتجر بإغلاقه مؤقتاً، وتم إيقاف استقبال الطلبات والإضافة للسلة حتى يعاد فتحه من جديد.
              </p>
            </div>
          </div>
          <span className="bg-white/20 text-white text-[11px] font-black px-3 py-1.5 rounded-xl shrink-0 whitespace-nowrap">
            مغلق مؤقتاً 🔴
          </span>
        </div>
      )}

      {/* Emergency Rush Freeze Notice Banner */}
      {isEmergencyRush && (
        <div
          className="bg-red-600 text-white p-4 sm:p-5 rounded-2xl sm:rounded-3xl shadow-xl flex items-center justify-between gap-4 border border-red-500 text-right animate-pulse"
          dir="rtl"
        >
          <div className="flex items-center gap-3">
            <span className="text-3xl shrink-0">🚨</span>
            <div>
              <h4 className="font-black text-sm sm:text-base">
                تنبيه: تم تجميد استقبال الطلبات مؤقتاً بسبب ضغط العمل العالي
              </h4>
              <p className="text-xs text-red-100 mt-1 leading-relaxed">
                نعمل بكامل طاقتنا لتجهيز وتوصيل الطلبات الحالية. إضافة منتجات للسلة وإرسال الطلبات معطّل مؤقتاً لحين انتهاء الضغط واستئناف الخدمة قريباً.
              </p>
            </div>
          </div>
          <span className="bg-white/20 text-white text-[11px] font-black px-3 py-1.5 rounded-xl shrink-0 whitespace-nowrap">
            وضع الضغط
          </span>
        </div>
      )}

      {/* Main View Selector Tabs (Menu/Contact vs Reviews) */}
      <div className="flex items-center p-1.5 bg-slate-200/70 backdrop-blur-xs rounded-2xl border border-slate-200 gap-1.5 select-none">
        <button
          type="button"
          onClick={() => setActiveMainTab("products")}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl font-black text-xs sm:text-sm transition-all cursor-pointer ${
            activeMainTab === "products"
              ? "bg-white text-orange-600 shadow-sm border border-slate-200/60"
              : "text-slate-600 hover:text-slate-900 hover:bg-white/40"
          }`}
        >
          {isDriverOrCraft ? (
            <>
              <PhoneCall className="w-4 h-4" />
              <span>بطاقة ومعلومات التواصل المباشر</span>
            </>
          ) : (
            <>
              <ShoppingBag className="w-4 h-4" />
              <span>الأصناف والمنتجات ({allStoreProducts.length})</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveMainTab("reviews")}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl font-black text-xs sm:text-sm transition-all cursor-pointer ${
            activeMainTab === "reviews"
              ? "bg-white text-orange-600 shadow-sm border border-slate-200/60"
              : "text-slate-600 hover:text-slate-900 hover:bg-white/40"
          }`}
        >
          <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
          <span>تقييمات وآراء الزبائن ({storeReviewsList.length})</span>
          <span className="bg-amber-100 text-amber-800 font-black text-[10px] sm:text-xs px-2 py-0.5 rounded-full">
            {ratingStats.average === 0 ? "0 (جديد)" : `${ratingStats.average} ★`}
          </span>
        </button>
      </div>

      {/* Main Tab 1: Products or Driver/Craftsman Profile */}
      {activeMainTab === "products" && (
        <>
          {isDriverOrCraft ? (
            /* Dedicated Driver / Craftsman Direct Contact Profile Card */
            <div className="space-y-4 text-right">
              <div className="bg-white rounded-3xl p-5 sm:p-7 border border-slate-200/80 shadow-md space-y-4">
                
                {/* Compact Direct Header: Name, Profession Badge & Rating (No scrolling needed) */}
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-orange-50 text-orange-700 border border-orange-200/70 rounded-full text-xs font-black">
                        {isDriver ? <Car className="w-3.5 h-3.5 text-orange-600" /> : <Wrench className="w-3.5 h-3.5 text-orange-600" />}
                        <span>{isDriver ? "سائق توصيل وتكاسي خاص" : "صاحب مهنة وحرفي محلي موثوق"}</span>
                      </div>
                      <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-black px-2.5 py-0.5 rounded-full flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        متاح الآن للتواصل المباشر
                      </span>
                    </div>
                    <h3 className="text-xl sm:text-2xl font-black text-slate-900">
                      {store.name}
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveMainTab("reviews")}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200/80 rounded-xl text-xs font-black transition-all cursor-pointer active:scale-95"
                    title="انقر لعرض آراء وتقييمات الزبائن"
                  >
                    <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                    <span>{ratingStats.average === 0 ? "0 (جديد)" : ratingStats.average}</span>
                    <span className="text-amber-700 text-[10px]">
                      ({ratingStats.totalCount > 0 ? `${ratingStats.totalCount} تقييم` : (ratingStats.average === 0 ? "بدون تقييم" : "تقييم أولي")})
                    </span>
                  </button>
                </div>

                {/* Direct Phone Highlight Box */}
                <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 shadow-xl space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <span className="text-orange-400 text-xs font-extrabold flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5" />
                        رقم الموبايل للتواصل المباشر:
                      </span>
                      <div className="text-2xl sm:text-3xl font-black tracking-wider text-white font-mono" dir="ltr">
                        {contactPhone}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleCopyPhone(contactPhone)}
                      className={`inline-flex items-center justify-center gap-2 text-xs sm:text-sm font-black py-3 px-5 rounded-xl border transition-all cursor-pointer active:scale-95 shadow-sm ${
                        copiedPhone
                          ? "bg-emerald-500 text-white border-emerald-400"
                          : "bg-slate-800 hover:bg-slate-700 text-slate-100 border-slate-700 hover:border-slate-600"
                      }`}
                    >
                      {copiedPhone ? (
                        <>
                          <CheckCircle2 className="w-4 h-4" />
                          <span>تم نسخ الرقم بنجاح!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4 text-orange-400" />
                          <span>نسخ رقم الهاتف</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* The 3 Direct Action Buttons: Phone Call, WhatsApp Regular, WhatsApp Business */}
                  <div className="pt-2 border-t border-slate-700/80">
                    <p className="text-xs font-black text-slate-300 mb-3">
                      اختر طريقة التواصل المباشرة والسريعة:
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {/* 1. Normal Call (اتصال عادي) */}
                      <a
                        href={`tel:${formatWhatsAppPhone(contactPhone)}`}
                        className="bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-black text-xs sm:text-sm py-3.5 px-4 rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-blue-600/30 hover:shadow-blue-600/40 transition-all cursor-pointer active:scale-95 text-center group"
                      >
                        <PhoneCall className="w-4 h-4 group-hover:scale-110 transition-transform" />
                        <span>اتصال عادي مباشر 📞</span>
                      </a>

                      {/* 2. WhatsApp Regular (الواتس العادي) */}
                      <button
                        type="button"
                        onClick={() =>
                          openWhatsApp({
                            phone: contactPhone,
                            message: isDriver
                              ? `مرحباً كابتن (${store.name})، أود طلب وحجز مشوار خاص.`
                              : `مرحباً أستاذ (${store.name})، أود الاستفسار عن تنفيذ خدمة وأعمال صيانة.`,
                            type: "regular",
                          })
                        }
                        className="bg-[#25D366] hover:bg-[#20ba56] active:bg-[#1caa4f] text-white font-black text-xs sm:text-sm py-3.5 px-4 rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/30 hover:shadow-emerald-600/40 transition-all cursor-pointer active:scale-95 text-center group"
                      >
                        <MessageSquare className="w-4 h-4 group-hover:scale-110 transition-transform" />
                        <span>واتساب العادي 💬</span>
                      </button>

                      {/* 3. WhatsApp Business (واتس الأعمال) */}
                      <button
                        type="button"
                        onClick={() =>
                          openWhatsApp({
                            phone: contactPhone,
                            message: isDriver
                              ? `مرحباً كابتن (${store.name})، أود طلب وحجز مشوار خاص.`
                              : `مرحباً أستاذ (${store.name})، أود الاستفسار عن تنفيذ خدمة وأعمال صيانة.`,
                            type: "business",
                          })
                        }
                        className="bg-[#075E54] hover:bg-[#054a43] active:bg-[#043d37] text-white font-black text-xs sm:text-sm py-3.5 px-4 rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-teal-900/30 hover:shadow-teal-900/40 transition-all cursor-pointer active:scale-95 text-center group border border-teal-600/30"
                      >
                        <MessageCircle className="w-4 h-4 group-hover:scale-110 transition-transform" />
                        <span>واتساب أعمال 💼</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Service Features & Information Card */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
                  <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 space-y-1.5">
                    <div className="flex items-center gap-2 text-slate-800 font-extrabold text-xs">
                      <ShieldCheck className="w-4 h-4 text-orange-500" />
                      <span>{isDriver ? "نطاق التوصيل والمشاوير" : "مجالات الخدمة والعمل"}</span>
                    </div>
                    <p className="text-slate-600 text-xs font-medium leading-relaxed">
                      {isDriver
                        ? "تغطية شاملة لكافة أحياء القرية والمزارع والمناطق والمدن المجاورة مع الالتزام بالمواعيد."
                        : "تنفيذ الأعمال بأدوات حديثة وخبرة متقنة مع ضمان الجودة ورضا العميل."}
                    </p>
                  </div>

                  <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 space-y-1.5">
                    <div className="flex items-center gap-2 text-slate-800 font-extrabold text-xs">
                      <Clock className="w-4 h-4 text-orange-500" />
                      <span>أوقات العمل والجاهزية</span>
                    </div>
                    <p className="text-slate-600 text-xs font-medium leading-relaxed">
                      {store.workingHours
                        ? `الدوام المعتاد: ${store.workingHours}`
                        : "متاح للتواصل المباشر والاتفاق على التوقيت المناسب على مدار اليوم."}
                    </p>
                  </div>
                </div>

                {/* Customer Reviews & Feedback Card */}
                <div className="bg-amber-50/70 border border-amber-200/80 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-3 text-right">
                    <div className="w-10 h-10 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center font-black text-lg shrink-0 shadow-xs">
                      ⭐
                    </div>
                    <div>
                      <h4 className="font-black text-slate-900 text-xs sm:text-sm">
                        تقييم {isDriver ? "السائق" : "المهني"}: {ratingStats.average} من 5 نجوم
                      </h4>
                      <p className="text-slate-600 text-[11px] font-semibold mt-0.5">
                        بناءً على {ratingStats.totalCount} تقييم من أهالي وزبائن القرية.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    <button
                      type="button"
                      onClick={() => setActiveMainTab("reviews")}
                      className="flex-1 sm:flex-initial bg-white hover:bg-slate-100 text-slate-800 font-black text-xs py-2.5 px-4 rounded-xl border border-slate-200 shadow-xs transition-all cursor-pointer active:scale-95 whitespace-nowrap text-center"
                    >
                      عرض كافة الآراء ⭐
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsReviewModalOpen(true)}
                      className="flex-1 sm:flex-initial bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs py-2.5 px-4 rounded-xl shadow-xs transition-all cursor-pointer active:scale-95 whitespace-nowrap text-center"
                    >
                      أضف تقييمك ✍️
                    </button>
                  </div>
                </div>

              </div>
            </div>
          ) : (
            /* Regular Stores Content: Store Discount Banner + Search/Filters + Products Grid + Custom Order at Bottom */
            <>
      {storeDiscountPercent > 0 && (
        <div className="bg-gradient-to-l from-red-600 via-orange-600 to-amber-500 text-white rounded-2xl sm:rounded-3xl p-3.5 sm:p-4 shadow-md border border-red-400/50 flex items-center justify-between gap-3 text-right">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-xs flex items-center justify-center font-black text-xs sm:text-sm shrink-0">
              {storeDiscountPercent}%
            </div>
            <div className="min-w-0">
              <h4 className="font-black text-xs sm:text-sm leading-snug">
                خصم خاص {storeDiscountPercent}% على جميع منتجات المتجر!
              </h4>
              <p className="text-[11px] font-bold text-white/90 truncate">
                {store.tickerAnnouncement?.trim() || "تظهر أسعار جميع المنتجات قبل وبعد الخصم وتُحسب تلقائياً في السلة"}
              </p>
            </div>
          </div>
          <span className="hidden sm:inline-flex items-center gap-1 bg-white text-red-700 text-[11px] font-black px-3 py-1 rounded-full shrink-0 shadow-xs">
            مفعّل الآن
          </span>
        </div>
      )}

      {/* Search & Price Filter Controls */}
      <div className="bg-white p-4 rounded-3xl border border-slate-200/80 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          {/* Search Input with Clear Button */}
          <div className="relative flex-1">
            <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-slate-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={storeProfile.searchPlaceholder}
              className="w-full bg-slate-50 border border-slate-200 focus:border-orange-500 focus:bg-white rounded-2xl py-2.5 pr-10 pl-9 text-xs font-bold outline-none text-slate-800 transition-all text-right"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Controls: Price Slider Toggle, Offers Toggle, Sort */}
          <div className="grid grid-cols-3 sm:flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Price Filter Toggle Button */}
            <button
              type="button"
              onClick={() => setShowPriceSlider(!showPriceSlider)}
              className={`flex items-center justify-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs font-black py-2.5 px-2.5 sm:px-3.5 rounded-2xl border transition-all cursor-pointer select-none active:scale-95 ${
                isPriceFiltered || showPriceSlider
                  ? "bg-orange-500 text-white border-orange-600 shadow-md shadow-orange-500/20 ring-2 ring-orange-400/30"
                  : "bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200"
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span className="truncate">
                {isPriceFiltered ? `مؤشر: حتى ${currentMaxPrice.toLocaleString()} ل.س` : "مؤشر الأسعار 💰"}
              </span>
              {isPriceFiltered && (
                <span className="w-2 h-2 rounded-full bg-white animate-pulse shrink-0" />
              )}
            </button>

            {/* Special Offers Toggle Button */}
            <button
              type="button"
              onClick={() => setOnlyOffers(!onlyOffers)}
              className={`flex items-center justify-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs font-black py-2.5 px-2.5 sm:px-3.5 rounded-2xl border transition-all cursor-pointer select-none active:scale-95 ${
                onlyOffers
                  ? "bg-rose-500 text-white border-rose-600 shadow-md shadow-rose-500/20 ring-2 ring-rose-400/30"
                  : "bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200"
              }`}
            >
              <Tag className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
              <span className="truncate">العروض 🔥</span>
            </button>

            {/* Sort Dropdown */}
            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="w-full bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 py-2.5 px-2 sm:px-3 rounded-2xl text-[11px] sm:text-xs font-bold outline-none cursor-pointer text-right appearance-none pr-2 sm:pr-3 pl-6 sm:pl-8 truncate"
              >
                <option value="default">الترتيب: الافتراضي</option>
                <option value="price_asc">الأقل سعراً ⬆️</option>
                <option value="price_desc">الأعلى سعراً ⬇️</option>
              </select>
              <ArrowUpDown className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-slate-400 absolute left-2 sm:left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Interactive Price Range Slider Section with Visual Indicator */}
        <AnimatePresence>
          {(showPriceSlider || isPriceFiltered) && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden pt-1"
            >
              <div className="bg-gradient-to-br from-orange-50/95 via-amber-50/80 to-orange-100/50 p-4 sm:p-5 rounded-3xl border border-orange-200 shadow-sm space-y-4">
                {/* Header of the Slider Card */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-orange-500 to-amber-500 text-white flex items-center justify-center font-bold text-sm shadow-md shadow-orange-500/25 shrink-0">
                      💰
                    </span>
                    <div>
                      <h5 className="font-black text-slate-900 text-xs sm:text-sm flex items-center gap-1.5">
                        <span>مؤشر وتصفية الأسعار</span>
                        {isPriceFiltered ? (
                          <span className="text-[10px] bg-orange-600 text-white font-extrabold px-2 py-0.5 rounded-full shadow-xs">
                            نشط (حتى {currentMaxPrice.toLocaleString()} ل.س)
                          </span>
                        ) : (
                          <span className="text-[10px] bg-slate-200/80 text-slate-700 font-extrabold px-2 py-0.5 rounded-full">
                            عرض الكل
                          </span>
                        )}
                      </h5>
                      <p className="text-[10px] sm:text-[11px] text-slate-500 font-semibold leading-tight mt-0.5">
                        اسحب المؤشر أو اضغط [+] و [−] لتحديد سقف السعر الأقصى للأصناف المعروضة
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {isPriceFiltered && (
                      <button
                        type="button"
                        onClick={() => setMaxPriceFilter(null)}
                        className="text-[10px] sm:text-[11px] text-slate-700 hover:text-red-600 bg-white hover:bg-red-50 border border-slate-200 hover:border-red-200 py-1.5 px-3 rounded-xl flex items-center gap-1 font-bold cursor-pointer transition-all active:scale-95 shadow-xs"
                        title="إلغاء تصفية السعر"
                      >
                        <RotateCcw className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                        <span>إعادة ضبط</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setShowPriceSlider(false)}
                      className="text-slate-400 hover:text-slate-700 bg-white/80 hover:bg-white p-1.5 rounded-xl border border-slate-200 transition-all cursor-pointer"
                      title="إخفاء لوحة المؤشر"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Floating Visual Price Indicator & Track */}
                <div className="relative pt-7 pb-2 select-none">
                  {/* Stepper Buttons and Slider Track */}
                  <div className="flex items-center gap-2 sm:gap-3" dir="ltr">
                    <button
                      type="button"
                      onClick={() => {
                        const nextVal = Math.max(minStorePrice, currentMaxPrice - sliderStep);
                        setMaxPriceFilter(nextVal);
                      }}
                      disabled={currentMaxPrice <= minStorePrice}
                      className="w-9 h-9 rounded-xl bg-white hover:bg-orange-100 text-slate-800 hover:text-orange-700 border border-orange-200 flex items-center justify-center font-black text-xl shrink-0 transition-all active:scale-90 disabled:opacity-35 disabled:cursor-not-allowed shadow-xs cursor-pointer select-none"
                      title="تقليل السقف السعري"
                      aria-label="تقليل السعر"
                    >
                      −
                    </button>

                    <div className="relative flex-1 py-2">
                      {/* Floating Dynamic Label Indicator */}
                      <div
                        className="absolute -top-7 -translate-x-1/2 transition-all duration-75 pointer-events-none z-20"
                        style={{
                          left: `${Math.min(92, Math.max(8, pricePercentage))}%`
                        }}
                      >
                        <div className="relative flex flex-col items-center">
                          <div className="bg-slate-900 text-white text-[10px] sm:text-xs font-black py-1 px-2.5 rounded-xl shadow-lg shadow-slate-900/30 whitespace-nowrap flex items-center gap-1 border border-slate-700">
                            <span>سقف السعر:</span>
                            <span className="text-amber-400 font-extrabold text-xs sm:text-sm font-mono">
                              {currentMaxPrice.toLocaleString()}
                            </span>
                            <span className="text-[9px] text-slate-300">ل.س</span>
                          </div>
                          <div className="w-0 h-0 border-x-4 border-x-transparent border-t-[5px] border-t-slate-900 -mt-[1px]" />
                        </div>
                      </div>

                      {/* Interactive Range Input with Dynamic Colored Gradient Fill */}
                      <input
                        type="range"
                        dir="ltr"
                        min={minStorePrice}
                        max={maxStorePrice}
                        step={sliderStep}
                        value={currentMaxPrice}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          setMaxPriceFilter(val);
                        }}
                        onInput={(e) => {
                          const val = Number((e.target as HTMLInputElement).value);
                          setMaxPriceFilter(val);
                        }}
                        className="w-full h-4 rounded-full appearance-none cursor-pointer accent-orange-600 focus:outline-none transition-all shadow-inner border border-orange-200/80"
                        style={{
                          background: `linear-gradient(to right, #ea580c 0%, #ea580c ${pricePercentage}%, #e2e8f0 ${pricePercentage}%, #e2e8f0 100%)`,
                          WebkitAppearance: "none",
                          touchAction: "pan-y"
                        }}
                      />

                      {/* Min / Max Range Markers */}
                      <div className="flex justify-between items-center text-[10px] sm:text-[11px] font-black text-slate-500 pt-2" dir="ltr">
                        <span className="bg-white/90 px-2 py-0.5 rounded-lg border border-orange-200/70 shadow-xs">
                          الأدنى: {minStorePrice.toLocaleString()} ل.س
                        </span>
                        <span className="text-orange-700 font-bold text-[10px]">
                          {storeProducts.length} صنف متاح بهذا السعر
                        </span>
                        <span className="bg-white/90 px-2 py-0.5 rounded-lg border border-orange-200/70 shadow-xs">
                          الأعلى: {maxStorePrice.toLocaleString()} ل.س
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        const nextVal = Math.min(maxStorePrice, currentMaxPrice + sliderStep);
                        setMaxPriceFilter(nextVal);
                      }}
                      disabled={currentMaxPrice >= maxStorePrice}
                      className="w-9 h-9 rounded-xl bg-white hover:bg-orange-100 text-slate-800 hover:text-orange-700 border border-orange-200 flex items-center justify-center font-black text-xl shrink-0 transition-all active:scale-90 disabled:opacity-35 disabled:cursor-not-allowed shadow-xs cursor-pointer select-none"
                      title="زيادة السقف السعري"
                      aria-label="زيادة السعر"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Quick Budget Presets Chips */}
                <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-orange-200/70">
                  <span className="text-[10px] font-black text-slate-600 ml-1">ميزانيات مقترحة:</span>
                  <button
                    type="button"
                    onClick={() => setMaxPriceFilter(null)}
                    className={`text-[10px] sm:text-[11px] font-black px-2.5 sm:px-3 py-1.5 rounded-xl transition-all cursor-pointer border active:scale-95 ${
                      maxPriceFilter === null
                        ? "bg-orange-600 text-white border-orange-600 shadow-xs"
                        : "bg-white text-slate-700 border-slate-200 hover:bg-orange-50"
                    }`}
                  >
                    عرض كل الأصناف
                  </button>
                  {maxStorePrice > minStorePrice && (
                    <>
                      <button
                        type="button"
                        onClick={() => setMaxPriceFilter(economicPrice)}
                        className={`text-[10px] sm:text-[11px] font-black px-2.5 sm:px-3 py-1.5 rounded-xl transition-all cursor-pointer border active:scale-95 ${
                          maxPriceFilter === economicPrice
                            ? "bg-orange-600 text-white border-orange-600 shadow-xs"
                            : "bg-white text-slate-700 border-slate-200 hover:bg-orange-50"
                        }`}
                      >
                        اقتصادي ({economicPrice.toLocaleString()} ل.س)
                      </button>
                      <button
                        type="button"
                        onClick={() => setMaxPriceFilter(mediumPrice)}
                        className={`text-[10px] sm:text-[11px] font-black px-2.5 sm:px-3 py-1.5 rounded-xl transition-all cursor-pointer border active:scale-95 ${
                          maxPriceFilter === mediumPrice
                            ? "bg-orange-600 text-white border-orange-600 shadow-xs"
                            : "bg-white text-slate-700 border-slate-200 hover:bg-orange-50"
                        }`}
                      >
                        متوسط ({mediumPrice.toLocaleString()} ل.س)
                      </button>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Active Filters Summary Bar */}
        {(searchQuery || isPriceFiltered || onlyOffers || sortBy !== "default") && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs">
            <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold text-slate-600">
              <span>الفلاتر النشطة:</span>
              {searchQuery && (
                <span className="inline-flex items-center gap-1 bg-slate-100 text-slate-800 px-2 py-0.5 rounded-lg border border-slate-200">
                  بحث: "{searchQuery}"
                  <button type="button" onClick={() => setSearchQuery("")} className="hover:text-red-500 cursor-pointer">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
              {isPriceFiltered && (
                <span className="inline-flex items-center gap-1 bg-orange-100 text-orange-900 px-2 py-0.5 rounded-lg border border-orange-200">
                  سعر ≤ {currentMaxPrice.toLocaleString()} ل.س
                  <button type="button" onClick={() => setMaxPriceFilter(null)} className="hover:text-red-500 cursor-pointer">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
              {onlyOffers && (
                <span className="inline-flex items-center gap-1 bg-rose-100 text-rose-900 px-2 py-0.5 rounded-lg border border-rose-200">
                  العروض فقط
                  <button type="button" onClick={() => setOnlyOffers(false)} className="hover:text-red-500 cursor-pointer">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
            </div>

            <div className="text-xs font-black text-black">
              عرض {storeProducts.length} من أصل {allStoreProducts.length} منتج
            </div>
          </div>
        )}
      </div>

      {/* Products Grid (2 columns on mobile side-by-side, smaller image, compact cards) */}
      <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-3.5">
        {storeProducts.length === 0 ? (
          <div className="col-span-full bg-white rounded-3xl p-6 sm:p-10 text-center border border-slate-200/80 space-y-4">
            <p className="text-4xl">🔍</p>
            <div className="space-y-1">
              <h4 className="font-extrabold text-slate-800 text-sm sm:text-base">
                {isPriceFiltered || searchQuery || onlyOffers
                  ? "لا توجد أصناف تطابق معايير التصفية المحددة"
                  : "لا توجد منتجات مسجلة حالياً في هذا المتجر"}
              </h4>
              <p className="text-slate-500 text-xs max-w-md mx-auto">
                {isPriceFiltered || searchQuery || onlyOffers
                  ? "جرّب توسيع نطاق السعر أو إلغاء كلمة البحث، أو اطلب ما تريده مباشرة كطلب خاص وسنقوم بتأمينه لك."
                  : storeProfile.emptySubtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
              {(isPriceFiltered || searchQuery || onlyOffers) && (
                <button
                  type="button"
                  onClick={() => {
                    setMaxPriceFilter(null);
                    setSearchQuery("");
                    setOnlyOffers(false);
                  }}
                  className="inline-flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs py-2.5 px-5 rounded-2xl transition-all cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>إلغاء كافة الفلاتر</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setShowCustomOrderModal(true)}
                className="inline-flex items-center gap-2 bg-orange-600 hover:bg-orange-700 text-white font-black text-xs py-2.5 px-6 rounded-2xl shadow-sm cursor-pointer transition-all active:scale-95"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>طلب هذا المنتج بالاسم / بالصورة 🛍️</span>
              </button>
            </div>
          </div>
        ) : (
          storeProducts.map((product) => {
            const count = getProductCountInCart(product.id);
            const isKilo = isKiloUnitProduct(product);
            const hasOptions = isKilo || (product.sizes && product.sizes.length > 0) || (product.additions && product.additions.length > 0);
            const isOutOfStock = product.isAvailable === false || product.inStock === false || (product.stock !== undefined && product.stock <= 0);
            const pricing = getEffectiveProductPricing({ ...product, price: parseItemPrice(product.price) }, store);

            return (
              <div
                key={product.id}
                className={`bg-white rounded-2xl sm:rounded-3xl p-2 sm:p-3.5 border shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-2 relative text-right ${
                  isOutOfStock
                    ? "border-slate-200 bg-slate-50/70 opacity-90"
                    : pricing.hasDiscount
                    ? "border-red-200 ring-1 ring-red-100"
                    : storeProfile.cardBorderClass
                }`}
              >
                {/* Badges */}
                <div className="absolute top-2 left-2 flex flex-col gap-1 z-10">
                  {isOutOfStock && (
                    <span className="bg-red-600 text-white text-[8px] sm:text-[10px] font-black px-1.5 sm:px-2 py-0.5 rounded-full shadow-xs">
                      نفذت الكمية ❌
                    </span>
                  )}
                  {!isOutOfStock && (pricing.hasDiscount || product.isOffer) && (
                    <span className="bg-red-600 text-white text-[9px] sm:text-[10px] font-black px-2 py-0.5 rounded-full shadow-md">
                      {pricing.badgeLabel || product.offerLabel || "عرض خاص"}
                    </span>
                  )}
                </div>

                <div className="space-y-1.5">
                  {/* Smaller compact image */}
                  <div className="h-24 sm:h-32 rounded-xl sm:rounded-2xl overflow-hidden bg-slate-100 relative group">
                    <img
                      src={product.image}
                      alt={product.name}
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        const target = e.currentTarget;
                        target.onerror = null;
                        target.src = storeProfile.defaultImage;
                      }}
                      className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 ${
                        isOutOfStock ? "grayscale-[60%] opacity-80" : ""
                      }`}
                    />
                    {product.stock !== undefined && (
                      <span className={`absolute bottom-1.5 right-1.5 text-[8px] sm:text-[10px] font-black px-1.5 py-0.5 rounded-md shadow-xs ${
                        isOutOfStock 
                          ? "bg-red-600 text-white" 
                          : product.stock <= 5 
                          ? "bg-amber-500 text-white animate-pulse" 
                          : "bg-slate-900/80 text-white backdrop-blur-xs"
                      }`}>
                        {isOutOfStock ? "نفذت الكمية" : `المتوفر: ${product.stock} ${product.unit || storeProfile.customer.unitInlineLabel}`}
                      </span>
                    )}
                  </div>

                  <div>
                    <div className="flex items-start justify-between gap-1">
                      <h3 className="font-black text-slate-950 text-xs sm:text-sm leading-snug break-words">{product.name}</h3>
                      {product.soldCount && product.soldCount > 0 ? (
                        <span className="text-[8px] sm:text-[9px] font-black text-orange-600 bg-orange-50 px-1 py-0.5 rounded shrink-0">
                          🔥 {product.soldCount}
                        </span>
                      ) : null}
                    </div>
                    {product.description && (
                      <p className="text-slate-900 font-bold text-[11px] sm:text-xs leading-relaxed mt-1 break-words">
                        {product.description}
                      </p>
                    )}
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-200 flex flex-col xs:flex-row items-start xs:items-center justify-between gap-1.5">
                  <div className="min-w-0">
                    {pricing.hasDiscount && pricing.originalPrice && (
                      <div className="flex items-center gap-1 flex-wrap mb-0.5">
                        <span className="text-[9px] sm:text-[10px] text-slate-500 font-black">قبل:</span>
                        <span className="text-[10px] sm:text-xs text-slate-400 font-bold line-through">
                          {pricing.originalPrice.toLocaleString()} ل.س
                        </span>
                        <span className="text-[8px] sm:text-[9px] font-black text-red-700 bg-red-50 border border-red-200 px-1 py-0.2 rounded">
                          -{pricing.discountPercent}%
                        </span>
                      </div>
                    )}
                    <div className="flex items-baseline gap-1 flex-wrap">
                      {pricing.hasDiscount && pricing.originalPrice && (
                        <span className="text-[9px] sm:text-[10px] font-black text-red-600">بعد:</span>
                      )}
                      <span className={`text-xs sm:text-sm md:text-base font-black ${pricing.hasDiscount ? "text-red-600" : "text-slate-950"}`}>
                        {pricing.finalPrice.toLocaleString()} <span className={`text-[9px] sm:text-[10px] font-black ${pricing.hasDiscount ? "text-red-600" : "text-slate-950"}`}>ل.س</span>
                      </span>
                    </div>
                    {product.unit && (
                      <span className={`inline-flex items-center text-[9px] sm:text-[10px] border font-black px-2 py-0.5 rounded-full mt-1 ${storeProfile.unitPillClass}`}>
                        {storeProfile.unitPrefix}{product.unit}
                      </span>
                    )}
                  </div>

                  {isStoreClosed ? (
                    <button
                      type="button"
                      disabled
                      className="w-full xs:w-auto bg-rose-50 text-rose-600 border border-rose-200 font-black text-[10px] sm:text-xs py-1.5 px-2.5 rounded-xl cursor-not-allowed flex items-center justify-center gap-1 opacity-80"
                    >
                      <span>المتجر مغلق 🔒</span>
                    </button>
                  ) : isOutOfStock ? (
                    <button
                      type="button"
                      disabled
                      className="w-full xs:w-auto bg-slate-100 text-slate-400 border border-slate-200 font-black text-[10px] sm:text-xs py-1.5 px-2.5 rounded-xl cursor-not-allowed flex items-center justify-center gap-1 opacity-70"
                    >
                      <span>غير متوفر</span>
                    </button>
                  ) : hasOptions ? (
                    <button
                      type="button"
                      onClick={() => handleOpenCustomization(product)}
                      className={`w-full xs:w-auto border font-black text-[10px] sm:text-xs py-1.5 px-2.5 sm:px-3 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1 active:scale-95 shrink-0 ${storeProfile.customer.optionTriggerClass}`}
                    >
                      <Plus className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                      <span>{isKilo ? "اختر الوزن" : storeProfile.customizeButtonLabel}</span>
                    </button>
                  ) : count > 0 ? (
                    <div className="flex items-center gap-1 sm:gap-1.5 bg-slate-100 p-0.5 sm:p-1 rounded-xl shrink-0 self-end xs:self-auto">
                      <button
                        type="button"
                        onClick={() => onRemoveFromCart(product)}
                        className="w-6 h-6 sm:w-7 sm:h-7 bg-white hover:bg-red-50 text-slate-700 hover:text-red-600 rounded-lg flex items-center justify-center shadow-xs font-bold transition-all text-xs"
                      >
                        <Minus className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                      </button>
                      <span className="text-[11px] sm:text-xs font-black text-slate-800 min-w-3 text-center">{count}</span>
                      <button
                        type="button"
                        disabled={product.stock !== undefined && count >= product.stock}
                        onClick={() => onAddToCart(product)}
                        className={`w-6 h-6 sm:w-7 sm:h-7 rounded-lg flex items-center justify-center shadow-xs font-bold transition-all text-xs ${
                          product.stock !== undefined && count >= product.stock
                            ? "bg-slate-200 text-slate-400 cursor-not-allowed"
                            : storeProfile.customer.addButtonClass
                        }`}
                        title={product.stock !== undefined && count >= product.stock ? "وصلت للحد الأقصى المتوفر بالمخزون" : "إضافة"}
                      >
                        <Plus className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onAddToCart(product)}
                      className={`w-full xs:w-auto font-black text-[11px] sm:text-xs py-1.5 px-2.5 sm:py-2 sm:px-3 rounded-xl transition-all shadow-xs cursor-pointer flex items-center justify-center gap-1 active:scale-95 shrink-0 ${storeProfile.customer.addButtonClass}`}
                    >
                      <Plus className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                      <span>{storeProfile.addButtonLabel}</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Special Quick Action Buttons for Pharmacy or Doctors (Moved to bottom below products) */}
      {isPharmacy && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-right">
          <div>
            <h4 className="font-black text-emerald-900 text-sm">💊 خدمة طلب واستشارة الوصفات والراشيتات الطبية</h4>
            <p className="text-emerald-700 text-xs font-semibold mt-0.5">
              يمكنك تصوير الراشيتة بالكاميرا فوراً أو استيرادها من الاستديو ليقوم الصيدلاني بتجهيزها وصرفها لك.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              if (isStoreClosed) {
                alert(`عذراً، الصيدلية (${store.name}) مغلقة حالياً من قبل الصيدلاني ولا تستقبل طلبات.`);
                return;
              }
              setShowPrescriptionModal(true);
            }}
            disabled={isStoreClosed}
            className={`w-full sm:w-auto text-white font-black text-xs py-2.5 px-5 rounded-xl shadow-sm transition-all whitespace-nowrap flex items-center justify-center gap-1.5 ${
              isStoreClosed
                ? "bg-slate-400 cursor-not-allowed opacity-75"
                : "bg-emerald-600 hover:bg-emerald-700 cursor-pointer"
            }`}
          >
            <Pill className="w-4 h-4" />
            <span>{isStoreClosed ? "الصيدلية مغلقة 🔒" : "طلب أدوية وراشيتة طبية 📋"}</span>
          </button>
        </div>
      )}

      {isDoctor && (
        <div className="bg-cyan-50 border border-cyan-200 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-right">
          <div>
            <h4 className="font-black text-cyan-950 text-sm">🩺 استشارة طبية وطلب فحص / راشيتة أدوية</h4>
            <p className="text-cyan-800 text-xs font-semibold mt-0.5">
              يمكنك إرفاق صورة الراشيتة الطبية (كاميرا أو استديو) واستشارة الطبيب مباشرة وتحديد الموعد.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              if (isStoreClosed) {
                alert(`عذراً، (${store.name}) غير متاح حالياً.`);
                return;
              }
              setShowPrescriptionModal(true);
            }}
            disabled={isStoreClosed}
            className={`w-full sm:w-auto text-white font-black text-xs py-2.5 px-5 rounded-xl shadow-sm transition-all whitespace-nowrap flex items-center justify-center gap-1.5 ${
              isStoreClosed
                ? "bg-slate-400 cursor-not-allowed opacity-75"
                : "bg-cyan-700 hover:bg-cyan-800 cursor-pointer"
            }`}
          >
            <Stethoscope className="w-4 h-4" />
            <span>{isStoreClosed ? "العيادة مغلقة 🔒" : "إرسال راشيتة / استشارة للطبيب 📋"}</span>
          </button>
        </div>
      )}

      {/* CUSTOM STORE ORDER BANNER (Moved to bottom below products display) */}
      <div className={`${
        isPharmacy
          ? "bg-gradient-to-r from-emerald-500/15 via-teal-500/10 to-emerald-500/10 border-2 border-emerald-400/80 hover:border-emerald-500"
          : "bg-gradient-to-r from-orange-500/15 via-amber-500/10 to-orange-500/10 border-2 border-orange-400/80 hover:border-orange-500"
      } rounded-3xl p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-3.5 text-right shadow-sm hover:shadow-md transition-all`}>
        <div className="flex items-center gap-3.5 w-full sm:w-auto">
          <div className={`w-12 h-12 rounded-2xl ${
            isPharmacy
              ? "bg-gradient-to-tr from-emerald-600 to-teal-600 text-white shadow-emerald-500/25"
              : "bg-gradient-to-tr from-orange-500 to-amber-500 text-white shadow-orange-500/25"
          } flex items-center justify-center font-black text-2xl shrink-0 shadow-md`}>
            {isPharmacy ? "💊" : "🛍️"}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className={`${
                isPharmacy ? "bg-emerald-600" : "bg-orange-500"
              } text-white font-black text-[9px] sm:text-[10px] px-2.5 py-0.5 rounded-full uppercase`}>
                {isPharmacy ? "طلب دواء أو روشتة 🩺" : "طلب حر ✍️"}
              </span>
              <h4 className="font-black text-slate-950 text-xs sm:text-sm">
                {isPharmacy
                  ? `لم تجد دواءك في القائمة؟ طلب خاص من (${store.name})`
                  : `لم تجد طلبك في القائمة؟ طلب خاص من (${store.name})`}
              </h4>
            </div>
            <p className="text-slate-950 text-xs font-black mt-1 leading-relaxed">
              {isPharmacy
                ? "اكتب اسم الدواء والعيار أو صوّر الروشتة/علبة الدواء وسيقوم الصيدلي بتجهيزها وصرفها فوراً!"
                : "اكتب قائمة مقاضيك أو صوّر ورقة الطلبات بالكاميرا وسيحضرها لك المتجر والكابتن فوراً!"}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            if (isStoreClosed) {
              alert(`عذراً، متجر (${store.name}) مغلق حالياً من قبل صاحبه ولا يستقبل طلبات جديدة.`);
              return;
            }
            if (isEmergencyRush) {
              alert("عذراً، تم تجميد استقبال الطلبات مؤقتاً بسبب ضغط العمل العالي لدى المحلات وأسطول التوصيل. يرجى المحاولة لاحقاً بعد انتهاء الضغط.");
              return;
            }
            setShowCustomOrderModal(true);
          }}
          disabled={isStoreClosed}
          className={`w-full sm:w-auto text-white font-black text-xs py-3 px-5 rounded-2xl shadow-md transition-all whitespace-nowrap flex items-center justify-center gap-2 shrink-0 ${
            isStoreClosed
              ? "bg-slate-400 cursor-not-allowed opacity-75"
              : isEmergencyRush
              ? "bg-red-600/90 hover:bg-red-700 cursor-pointer active:scale-95"
              : isPharmacy
              ? "bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/25 cursor-pointer active:scale-95"
              : "bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 shadow-orange-500/25 cursor-pointer active:scale-95"
          }`}
        >
          {isPharmacy ? (
            <>
              <Pill className="w-4 h-4" />
              <span>
                {isStoreClosed
                  ? "الصيدلية مغلقة حالياً 🔒"
                  : isEmergencyRush
                  ? "🚨 استقبال الطلبات مجمّد حالياً"
                  : "طلب دواء أو روشتة خاصة 💊"}
              </span>
            </>
          ) : (
            <>
              <Edit3 className="w-4 h-4" />
              <span>
                {isStoreClosed
                  ? "المتجر مغلق حالياً 🔒"
                  : isEmergencyRush
                  ? "🚨 استقبال الطلبات مجمّد حالياً"
                  : "اطلب منتج غير معروض الآن 🚀"}
              </span>
            </>
          )}
        </button>
      </div>

      {/* Full Details & Store Info Card at the Bottom of the Page (Placed at the end of products display) */}
      <div id="store-full-details" className="mt-8 bg-slate-900 text-white rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-xl relative overflow-hidden text-right space-y-6">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-10 pointer-events-none"
          style={{ backgroundImage: `url('${store.image}')` }}
        />
        
        {/* Top Header: Badge, Name, Description & Reviews Button */}
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-800">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-orange-500/20 text-orange-400 border border-orange-500/30 rounded-full text-xs font-black">
              <Sparkles className="w-3.5 h-3.5" />
              <span>معلومات وتفاصيل النشاط الرسمية المعتمدة</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-black text-white">{store.name}</h3>
            <p className="text-slate-300 text-xs sm:text-sm max-w-2xl leading-relaxed font-medium">
              {store.description && !store.description.includes("بانتظار اعتماد") && !store.description.includes("بانتظار الاعتماد")
                ? store.description
                : (store.isApproved !== false ? "أفضل وأجود المنتجات والخدمات المحلية مع تواصل فوري وسريع." : "متجر محلي مسجل قيد مراجعة واعتماد الإدارة.")}
            </p>
          </div>

          {/* Rating Summary Card */}
          <button
            type="button"
            onClick={() => {
              setActiveMainTab("reviews");
              window.scrollTo({ top: 150, behavior: "smooth" });
            }}
            className="bg-slate-800/90 hover:bg-slate-800 hover:border-amber-400/60 p-4 rounded-2xl border border-slate-700 transition-all cursor-pointer group text-right space-y-1.5 shrink-0 active:scale-95 shadow-md"
            title="انقر لعرض آراء وتقييمات الزبائن"
          >
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1">
                <Star className="w-4 h-4 text-amber-400 fill-amber-400 group-hover:scale-110 transition-transform" />
                <span className="font-black text-amber-300 text-base">
                  {ratingStats.average === 0 ? "0 (جديد)" : ratingStats.average}
                </span>
              </div>
              <span className="text-[11px] text-slate-400">
                ({ratingStats.totalCount > 0 ? `${ratingStats.totalCount} تقييم` : "بدون تقييم"})
              </span>
            </div>
            <span className="text-[11px] font-bold text-orange-400 group-hover:underline flex items-center gap-1">
              <span>عرض كافة الآراء والتقييمات</span>
              <ArrowRight className="w-3 h-3 rotate-180" />
            </span>
          </button>
        </div>

        {/* Key Info Cards Grid */}
        <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5 text-xs">
          {/* Delivery Time */}
          <div className="bg-slate-800/80 p-4 rounded-2xl border border-slate-700/80 flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-slate-700 text-orange-400 flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <span className="text-slate-400 text-[11px] font-bold block">مدة التوصيل التقديرية</span>
              <span className="text-white font-black text-sm">{store.deliveryTime || "تواصل وتوصيل مباشر"}</span>
            </div>
          </div>

          {/* Delivery Fee */}
          <div className="bg-slate-800/80 p-4 rounded-2xl border border-slate-700/80 flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-slate-700 text-emerald-400 flex items-center justify-center shrink-0">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <span className="text-slate-400 text-[11px] font-bold block">أجور التوصيل للقرية</span>
              <span className="text-white font-black text-sm">
                {store.deliveryFee === 0 || store.deliveryFee === undefined ? "مجاناً (0 ل.س)" : `${store.deliveryFee.toLocaleString()} ل.س`}
              </span>
            </div>
          </div>

          {/* Working Hours */}
          <div className="bg-slate-800/80 p-4 rounded-2xl border border-slate-700/80 flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-slate-700 text-amber-400 flex items-center justify-center shrink-0">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <span className="text-slate-400 text-[11px] font-bold block">أوقات وساعات الدوام</span>
              <span className="text-white font-black text-sm">{store.workingHours || "يومياً طوال فترة الدوام"}</span>
            </div>
          </div>
        </div>

        {/* Contact & Direct Actions Box */}
        {contactPhone && (
          <div className="relative z-10 bg-slate-950/80 p-4 sm:p-5 rounded-2xl border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="space-y-1 text-center md:text-right">
              <span className="text-orange-400 text-xs font-bold flex items-center justify-center md:justify-start gap-1.5">
                <Phone className="w-3.5 h-3.5" />
                <span>للتواصل المباشر مع إدارة المتجر أو الاستفسار:</span>
              </span>
              <div className="text-xl font-black text-white font-mono" dir="ltr">
                {contactPhone}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2">
              <ContactActions
                phone={contactPhone}
                name={store.name}
                defaultMessage={`مرحباً أستاذ (${store.name})، أود الاستفسار عن منتجاتكم وخدماتكم المتاحة.`}
                variant="pills"
              />
              <button
                type="button"
                onClick={() => handleCopyPhone(contactPhone)}
                className="text-xs font-bold text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 py-2.5 px-3.5 rounded-xl border border-slate-700 transition-all cursor-pointer flex items-center gap-1.5 active:scale-95"
              >
                {copiedPhone ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4 text-slate-400" />}
                <span>{copiedPhone ? "تم النسخ!" : "نسخ الرقم"}</span>
              </button>
            </div>
          </div>
        )}
      </div>
            </>
          )}
        </>
      )}

      {/* Main Tab 2: Store Reviews & Ratings */}
      {activeMainTab === "reviews" && (
        <div className="space-y-6">
          {/* Ratings Overview Card */}
          <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-xs space-y-6">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              {/* Left: Overall Big Score */}
              <div className="flex flex-col items-center justify-center text-center p-5 bg-gradient-to-b from-amber-50 to-orange-50/50 rounded-3xl border border-amber-200/80 w-full md:w-64 shrink-0 space-y-2">
                <span className="text-5xl sm:text-6xl font-black text-slate-900 tracking-tight">
                  {ratingStats.average.toFixed(1)}
                </span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`w-5 h-5 ${
                        star <= Math.round(ratingStats.average)
                          ? "text-amber-400 fill-amber-400"
                          : "text-slate-300 stroke-[1.5]"
                      }`}
                    />
                  ))}
                </div>
                <p className="text-xs font-black text-slate-600">
                  {ratingStats.totalCount > 0
                    ? `بناءً على ${ratingStats.totalCount} تقييم من الزبائن`
                    : "لا توجد تقييمات مسجلة بعد"}
                </p>
                <div className="inline-flex items-center gap-1 px-3 py-1 bg-amber-200/60 text-amber-900 rounded-full text-[10px] font-black">
                  <Award className="w-3 h-3 text-amber-700" />
                  <span>متجر معتمد بالقرية</span>
                </div>
              </div>

              {/* Right: Star Distribution Bars */}
              <div className="flex-1 w-full space-y-2.5">
                <h4 className="text-xs font-black text-slate-700 mb-2">توزيع التقييمات حسب النجوم:</h4>
                {[5, 4, 3, 2, 1].map((star) => {
                  const count = (ratingStats.breakdown as any)[star] || 0;
                  const pct = ratingStats.totalCount > 0 ? Math.round((count / ratingStats.totalCount) * 100) : 0;
                  return (
                    <div key={star} className="flex items-center gap-3 text-xs">
                      <span className="w-12 font-bold text-slate-600 text-left flex items-center justify-end gap-1 shrink-0" dir="ltr">
                        <span>{star}</span>
                        <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                      </span>
                      <div className="flex-1 h-3 bg-slate-100 rounded-full overflow-hidden border border-slate-200/60 relative">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            star >= 4
                              ? "bg-amber-400"
                              : star === 3
                              ? "bg-yellow-400"
                              : "bg-orange-400"
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="w-16 text-slate-500 font-bold text-[11px] text-right shrink-0">
                        {count} ({pct}%)
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Customer Write Review Callout Banner */}
            <div className="bg-gradient-to-r from-orange-50 via-amber-50 to-orange-50 border border-orange-200/80 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-right">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-orange-500 text-white flex items-center justify-center font-black text-lg shrink-0 shadow-sm">
                  ⭐
                </div>
                <div>
                  <h4 className="font-black text-slate-900 text-xs sm:text-sm">
                    {eligibleDeliveredOrder
                      ? "🎉 قمت بالشراء من هذا المتجر مؤخراً! شاركنا تقييمك"
                      : "هل قمت بالطلب من هذا المتجر؟"}
                  </h4>
                  <p className="text-slate-600 text-[11px] font-semibold mt-0.5">
                    {eligibleDeliveredOrder
                      ? "رأيك يساعد أهل القرية في التعرف على جودة الخدمة والأصناف المميزة."
                      : "التقييمات مخصصة لزبائن المنصة بعد إتمام الطلب وتوصيله لضمان أعلى مصداقية."}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsReviewModalOpen(true)}
                className="w-full sm:w-auto bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-black text-xs py-2.5 px-5 rounded-xl shadow-md shadow-orange-500/20 transition-all cursor-pointer whitespace-nowrap flex items-center justify-center gap-1.5 active:scale-95 shrink-0"
              >
                <Star className="w-3.5 h-3.5 text-amber-200 fill-amber-200" />
                <span>أضف تقييمك وتجربتك ⭐</span>
              </button>
            </div>

            {/* Filter Chips Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-black text-slate-600 ml-1">تصفية التقييمات:</span>
                <button
                  type="button"
                  onClick={() => setReviewStarFilter("all")}
                  className={`text-xs font-bold px-3 py-1.5 rounded-xl border transition-all cursor-pointer ${
                    reviewStarFilter === "all"
                      ? "bg-slate-900 text-white border-slate-900 shadow-xs"
                      : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  الكل ({storeReviewsList.length})
                </button>
                <button
                  type="button"
                  onClick={() => setReviewStarFilter("5")}
                  className={`text-xs font-bold px-3 py-1.5 rounded-xl border transition-all cursor-pointer ${
                    reviewStarFilter === "5"
                      ? "bg-amber-500 text-white border-amber-600 shadow-xs"
                      : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  5 نجوم فقط ⭐ ({ratingStats.breakdown[5] || 0})
                </button>
                <button
                  type="button"
                  onClick={() => setReviewStarFilter("4")}
                  className={`text-xs font-bold px-3 py-1.5 rounded-xl border transition-all cursor-pointer ${
                    reviewStarFilter === "4"
                      ? "bg-amber-500 text-white border-amber-600 shadow-xs"
                      : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  4 نجوم فأعلى 🌟 ({(ratingStats.breakdown[5] || 0) + (ratingStats.breakdown[4] || 0)})
                </button>
                <button
                  type="button"
                  onClick={() => setReviewStarFilter("with_comments")}
                  className={`text-xs font-bold px-3 py-1.5 rounded-xl border transition-all cursor-pointer ${
                    reviewStarFilter === "with_comments"
                      ? "bg-orange-500 text-white border-orange-600 shadow-xs"
                      : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  مع تعليق نصي 💬 ({storeReviewsList.filter((r) => r.comment && r.comment.trim()).length})
                </button>
              </div>
            </div>
          </div>

          {/* Reviews List */}
          {filteredReviews.length === 0 ? (
            <div className="bg-white rounded-3xl p-10 text-center border border-slate-200/80 space-y-3">
              <div className="w-14 h-14 rounded-full bg-amber-50 text-amber-500 flex items-center justify-center mx-auto text-2xl">
                ⭐
              </div>
              <h4 className="font-extrabold text-slate-800 text-base">لا توجد مراجعات تطابق الفلتر المختار</h4>
              <p className="text-slate-500 text-xs max-w-sm mx-auto">
                جرّب اختيار فلتر آخر أو كن أول من يكتب مراجعة لهذا المتجر بعد استلام طلبك!
              </p>
              <button
                type="button"
                onClick={() => setReviewStarFilter("all")}
                className="text-xs font-bold text-orange-600 hover:underline cursor-pointer pt-1"
              >
                عرض جميع التقييمات
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredReviews.map((rev) => (
                <div
                  key={rev.id}
                  className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between space-y-3 text-right"
                >
                  <div className="space-y-2.5">
                    {/* Review Card Header */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-orange-400 to-amber-500 text-white font-black text-sm flex items-center justify-center shadow-xs shrink-0">
                          {rev.customerName ? rev.customerName.charAt(0) : "ز"}
                        </div>
                        <div>
                          <h5 className="font-black text-slate-900 text-xs sm:text-sm flex items-center gap-1.5">
                            <span>{rev.customerName || "زبون المنصة"}</span>
                            <span className="inline-flex items-center text-[10px] text-emerald-700 bg-emerald-50 border border-emerald-200/60 px-1.5 py-0.5 rounded-md font-bold">
                              ✓ مشتري معتمد
                            </span>
                          </h5>
                          <span className="text-[10px] text-slate-400 font-semibold block">
                            {formatReviewDate(rev.createdAt)}
                          </span>
                        </div>
                      </div>

                      {/* Stars Badge */}
                      <div className="flex items-center gap-0.5 bg-amber-50 border border-amber-200/70 px-2 py-1 rounded-xl shrink-0">
                        <Star className={`w-3.5 h-3.5 ${rev.rating === 0 ? "text-slate-300 stroke-[1.5]" : "text-amber-400 fill-amber-400"}`} />
                        <span className="font-black text-amber-800 text-xs">
                          {rev.rating !== undefined && rev.rating !== null ? (rev.rating === 0 ? "0 (بدون تقييم)" : Number(rev.rating).toFixed(1)) : "0 (بدون تقييم)"}
                        </span>
                      </div>
                    </div>

                    {/* Tags */}
                    {rev.tags && rev.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 pt-1">
                        {rev.tags.map((t, idx) => (
                          <span
                            key={idx}
                            className="text-[10px] font-bold px-2 py-0.5 rounded-lg bg-slate-100 text-slate-700 border border-slate-200/60"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Comment Text */}
                    {rev.comment && (
                      <p className="text-xs sm:text-sm text-slate-700 font-medium leading-relaxed bg-slate-50/70 p-3 rounded-2xl border border-slate-100">
                        "{rev.comment}"
                      </p>
                    )}
                  </div>

                  {/* Owner Reply if available */}
                  {rev.reply && (
                    <div className="bg-orange-50/80 border border-orange-200 rounded-2xl p-3 space-y-1 mt-1 text-right">
                      <div className="flex items-center gap-1.5 text-[11px] font-black text-orange-900">
                        <MessageCircle className="w-3.5 h-3.5 text-orange-600" />
                        <span>رد صاحب المتجر ({store.name}):</span>
                      </div>
                      <p className="text-xs text-orange-800 font-semibold leading-relaxed">
                        {rev.reply}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Sticky Bottom Cart Bar if items exist - Positioned cleanly ABOVE bottom navigation */}
      <AnimatePresence>
        {totalCartCount > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            transition={{ duration: 0.2 }}
            className="fixed left-3 right-3 sm:left-4 sm:right-4 max-w-lg mx-auto z-40"
            style={{ bottom: "calc(env(safe-area-inset-bottom, 0px) + 4.75rem)" }}
            dir="rtl"
          >
            <div className="bg-slate-900 text-white rounded-2xl p-3 sm:p-4 shadow-2xl border border-slate-700/80 flex items-center justify-between gap-3 backdrop-blur-md">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-orange-500 rounded-xl flex items-center justify-center font-black text-white shrink-0">
                  <ShoppingCart className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-extrabold text-sm text-white flex items-center gap-1.5">
                    <span>السلة الحالية</span>
                    <span className="bg-white/20 text-white text-[10px] px-2 py-0.5 rounded-full">
                      {totalCartCount} {totalCartCount === 1 ? "عنصر" : "عناصر"}
                    </span>
                  </div>
                  <p className="text-slate-400 text-xs font-semibold mt-0.5">
                    اضغط لمعاينة وتأكيد عنوان التوصيل
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onViewCart}
                className="bg-orange-500 hover:bg-orange-600 text-white font-black text-xs sm:text-sm py-2.5 px-4 sm:px-5 rounded-xl shadow-md transition-all cursor-pointer flex items-center gap-1.5 shrink-0 active:scale-95"
              >
                <span>معاينة السلة</span>
                <ArrowRight className="w-4 h-4 rotate-180" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Product Customization Modal (Sizes & Additions) */}
      <AnimatePresence>
        {selectedProduct && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4" dir="rtl">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.2 }}
              className="bg-white rounded-3xl max-w-md w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6 shadow-2xl space-y-4 text-right"
            >
              <div className="flex items-center justify-between border-b pb-3">
                <div>
                  <h3 className="font-black text-black text-base">{selectedProduct.name}</h3>
                  <p className="text-slate-900 text-xs font-bold">
                    {isKiloUnitProduct(selectedProduct)
                      ? "حدد الوزن المطلوب (ربع، نصف، كيلو ونصف...) أو أدخل وزناً مخصصاً"
                      : "اختر الحجم والإضافات المفضلة"}
                    {selectedProduct.stock !== undefined && (
                      <span className="text-orange-600 mr-1.5 font-black">
                        (المتوفر بالمخزون: {selectedProduct.stock} {selectedProduct.unit || storeProfile.customer.unitInlineLabel})
                      </span>
                    )}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedProduct(null)}
                  className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center text-sm font-bold cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Weight Selector for Kilo-Based Products (meat, poultry, veggies, sweets, etc.) */}
              {isKiloUnitProduct(selectedProduct) ? (() => {
                const perKg = getKiloBasePrice(selectedProduct);
                const maxWeight =
                  selectedProduct.stock !== undefined && selectedProduct.stock >= 0.1
                    ? selectedProduct.stock
                    : 50;
                const prodPricing = getEffectiveProductPricing(
                  { ...selectedProduct, price: perKg },
                  store
                );
                const nonWeightOptions = (selectedProduct.sizes || []).filter(
                  (sz) => !isWeightOptionLabel(sz.name)
                );

                return (
                  <div className="space-y-3">
                    <div className="space-y-2">
                      <label className="text-xs font-black text-black flex items-center justify-between">
                        <span>حدد الوزن المطلوب:</span>
                        <span className="text-[11px] font-black text-slate-500">
                          سعر الكيلو:{" "}
                          <span className={prodPricing.hasDiscount ? "text-red-600" : "text-slate-900"}>
                            {prodPricing.finalPrice.toLocaleString()} ل.س
                          </span>
                        </span>
                      </label>

                      <div className="grid grid-cols-3 gap-2">
                        {WEIGHT_PRESETS.map((preset) => {
                          const isDisabled = preset.kg > maxWeight;
                          const isSelected = Math.abs(selectedWeightKg - preset.kg) < 0.001;
                          const presetFinal = Math.round(prodPricing.finalPrice * preset.kg);
                          const presetOrig =
                            prodPricing.hasDiscount && prodPricing.originalPrice
                              ? Math.round(prodPricing.originalPrice * preset.kg)
                              : null;

                          return (
                            <button
                              key={preset.kg}
                              type="button"
                              disabled={isDisabled}
                              onClick={() => handleSelectWeight(preset.kg)}
                              className={`p-2 rounded-xl border text-xs transition-all flex flex-col items-center gap-0.5 ${
                                isDisabled
                                  ? "border-slate-100 bg-slate-50 text-slate-300 cursor-not-allowed"
                                  : isSelected
                                  ? `${storeProfile.customer.optionActiveClass} font-black cursor-pointer`
                                  : "border-slate-200 text-black hover:bg-slate-50 font-bold cursor-pointer"
                              }`}
                            >
                              <span className="font-black text-[11px] leading-tight">{preset.shortLabel}</span>
                              {presetOrig && (
                                <span className="text-[9px] text-slate-400 line-through font-bold">
                                  {presetOrig.toLocaleString()}
                                </span>
                              )}
                              <span
                                className={`font-black text-[10px] sm:text-[11px] ${
                                  isDisabled
                                    ? "text-slate-300"
                                    : prodPricing.hasDiscount
                                    ? "text-red-600"
                                    : "text-slate-800"
                                }`}
                              >
                                {presetFinal.toLocaleString()} ل.س
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Custom Weight Stepper & Direct Input */}
                    <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3 flex items-center justify-between gap-2">
                      <span className="text-[11px] font-black text-slate-800 shrink-0">وزن مخصص:</span>
                      <div className="flex items-center gap-1.5" dir="ltr">
                        <button
                          type="button"
                          onClick={() => handleSelectWeight(selectedWeightKg - 0.25)}
                          disabled={selectedWeightKg <= 0.25}
                          className="w-8 h-8 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-slate-800 font-black flex items-center justify-center cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed active:scale-95"
                          title="إنقاص ربع كيلو"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <input
                          type="number"
                          inputMode="decimal"
                          step="0.25"
                          min="0.1"
                          max={maxWeight}
                          value={selectedWeightInput}
                          onChange={(e) => {
                            const val = e.target.value;
                            setSelectedWeightInput(val);
                            const num = parseFloat(val);
                            if (Number.isFinite(num) && num >= 0.1) {
                              const clamped = Math.min(maxWeight, Math.round(num * 100) / 100);
                              setSelectedWeightKg(clamped);
                              setSelectedSize(buildWeightSelectedSize(selectedProduct, clamped, selectedCutNote));
                            }
                          }}
                          className="w-16 text-center py-1.5 px-1 bg-white border border-slate-300 rounded-xl font-black text-sm text-slate-900 focus:outline-hidden focus:border-orange-500"
                        />
                        <span className="text-xs font-black text-slate-700">كغ</span>
                        <button
                          type="button"
                          onClick={() => handleSelectWeight(selectedWeightKg + 0.25)}
                          disabled={selectedWeightKg + 0.25 > maxWeight}
                          className="w-8 h-8 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-slate-800 font-black flex items-center justify-center cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed active:scale-95"
                          title="زيادة ربع كيلو"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Non-weight cutting / preparation options if merchant defined any */}
                    {nonWeightOptions.length > 0 && (
                      <div className="space-y-1.5">
                        <label className="text-xs font-black text-black block">
                          طريقة التقطيع أو التجهيز (اختياري):
                        </label>
                        <div className="flex flex-wrap gap-1.5">
                          {nonWeightOptions.map((opt) => {
                            const isActive = selectedCutNote === opt.name;
                            return (
                              <button
                                key={opt.name}
                                type="button"
                                onClick={() => {
                                  const nextNote = isActive ? "" : opt.name;
                                  setSelectedCutNote(nextNote);
                                  setSelectedSize(buildWeightSelectedSize(selectedProduct, selectedWeightKg, nextNote));
                                }}
                                className={`px-3 py-1.5 rounded-xl border text-xs font-black transition-all cursor-pointer ${
                                  isActive
                                    ? storeProfile.customer.optionActiveClass
                                    : "bg-white border-slate-200 text-slate-800 hover:bg-slate-50"
                                }`}
                              >
                                {opt.name}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })() : (
                /* Regular Sizes / Capacities / Service Types */
                selectedProduct.sizes && selectedProduct.sizes.length > 0 && (
                  <div className="space-y-2">
                    <label className="text-xs font-black text-black block">
                      {storeProfile.customer.sizeModalLabel}
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {selectedProduct.sizes.map((sz) => {
                        const szPricing = getEffectiveSizePricing(sz.price, selectedProduct, store);
                        return (
                          <button
                            key={sz.name}
                            type="button"
                            onClick={() => setSelectedSize(sz)}
                            className={`p-2.5 rounded-xl border text-xs font-bold transition-all cursor-pointer flex flex-col items-center gap-0.5 ${
                              selectedSize?.name === sz.name
                                ? `${storeProfile.customer.optionActiveClass} font-black`
                                : "border-slate-200 text-black hover:bg-slate-50 font-bold"
                            }`}
                          >
                            <span className="font-black">{sz.name}</span>
                            {szPricing.hasDiscount && szPricing.originalPrice && (
                              <span className="text-[9px] text-slate-400 line-through font-bold">
                                {szPricing.originalPrice.toLocaleString()} ل.س
                              </span>
                            )}
                            <span className={`font-black ${szPricing.hasDiscount ? "text-red-600" : "text-black"}`}>
                              {szPricing.finalPrice.toLocaleString()} ل.س
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )
              )}

              {/* Additions / Colors / Preparation / Packaging */}
              {selectedProduct.additions && selectedProduct.additions.length > 0 && (
                <div className="space-y-2">
                  <label className="text-xs font-black text-black block">
                    {storeProfile.customer.additionsModalLabel}
                  </label>
                  <div className="space-y-1.5 max-h-48 overflow-y-auto">
                    {selectedProduct.additions.map((add) => {
                      const isChecked = selectedAdditions.some((a) => a.name === add.name);
                      return (
                        <div
                          key={add.name}
                          onClick={() => toggleAddition(add)}
                          className={`p-2.5 rounded-xl border flex items-center justify-between text-xs font-bold cursor-pointer transition-all ${
                            isChecked
                              ? `${storeProfile.customer.additionActiveClass} font-black`
                              : "border-slate-200 text-black hover:bg-slate-50 font-bold"
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <div
                              className={`w-4 h-4 rounded-md flex items-center justify-center border ${
                                isChecked ? storeProfile.customer.additionCheckClass : "border-slate-300 bg-white"
                              }`}
                            >
                              {isChecked && <Check className="w-3 h-3" />}
                            </div>
                            <span className="font-black text-black">{add.name}</span>
                          </div>
                          <span className={`font-black ${add.price > 0 ? "text-black" : "text-emerald-700"}`}>
                            {add.price > 0 ? `+${add.price.toLocaleString()} ل.س` : "مجاني"}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Optional Customer Per-Item Note (empty by default with tailored example) */}
              <div className="space-y-1.5 pt-1">
                <label className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                  <Edit3 className="w-3.5 h-3.5 text-orange-500" />
                  <span>{storeProfile.customer.itemNoteLabel}</span>
                </label>
                <textarea
                  rows={2}
                  value={itemNote}
                  onChange={(e) => setItemNote(e.target.value)}
                  maxLength={300}
                  placeholder={storeProfile.customer.itemNotePlaceholder}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-orange-500 focus:bg-white rounded-xl p-2.5 text-xs font-bold text-slate-900 placeholder:text-slate-400 placeholder:font-medium outline-none resize-none transition-colors leading-relaxed"
                />
              </div>

              {/* Modal Footer */}
              {(() => {
                const customPricing = calculateCustomPricing();
                return (
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                    <div>
                      <span className="text-[10px] text-slate-500 block font-bold">
                        {isKiloUnitProduct(selectedProduct)
                          ? `السعر لـ ${formatWeightLabel(selectedWeightKg)}`
                          : "السعر النهائي"}
                      </span>
                      <div className="flex items-baseline gap-1.5 flex-wrap">
                        <span className={`text-lg font-black ${customPricing.hasDiscount ? "text-red-600" : "text-slate-900"}`}>
                          {customPricing.totalItemPrice.toLocaleString()} ل.س
                        </span>
                        {customPricing.hasDiscount && (
                          <span className="text-xs font-bold text-slate-400 line-through">
                            {customPricing.originalTotalItemPrice.toLocaleString()} ل.س
                          </span>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={confirmCustomizationAdd}
                      className={`${storeProfile.customer.addButtonClass} font-black text-xs py-3 px-6 rounded-xl shadow-md transition-all cursor-pointer active:scale-95 whitespace-nowrap`}
                    >
                      تأكيد وإضافة للسلة
                    </button>
                  </div>
                );
              })()}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Prescription Modal */}
      <PrescriptionModal
        isOpen={showPrescriptionModal}
        onClose={() => setShowPrescriptionModal(false)}
        stores={[store]}
        defaultStoreId={store.id}
        defaultStoreCategory={store.category}
        userProfile={customerUser}
        landmarks={landmarks}
        currentLandmark={currentLandmark}
        onSubmit={(orderData) => {
          if (onSubmitCustomOrder) {
            onSubmitCustomOrder(orderData);
          }
        }}
      />

      {/* Custom Store Order Modal */}
      <CustomStoreOrderModal
        isOpen={showCustomOrderModal}
        onClose={() => setShowCustomOrderModal(false)}
        stores={[store]}
        defaultStoreId={store.id}
        userProfile={customerUser}
        landmarks={landmarks}
        currentLandmark={currentLandmark}
        isEmergencyRush={isEmergencyRush}
        onSubmit={(orderData) => {
          if (onSubmitCustomOrder) {
            onSubmitCustomOrder(orderData);
          }
        }}
      />

      {/* Store Review Modal */}
      <StoreReviewModal
        isOpen={isReviewModalOpen}
        onClose={() => setIsReviewModalOpen(false)}
        storeName={store.name}
        storeId={store.id}
        storeCategory={store.category}
        isService={store.isService || store.category === "crafts" || store.category === "drivers" || store.category === "doctors"}
        orderId={eligibleDeliveredOrder?.id}
        customerName={customerUser?.name || "زبون المنصة"}
        customerPhone={customerUser?.phone}
        onSubmit={(reviewData) => {
          if (onAddReview) {
            onAddReview(reviewData);
          }
        }}
      />
    </div>
  );
};
