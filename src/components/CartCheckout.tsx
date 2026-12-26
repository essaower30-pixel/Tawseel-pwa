import React, { useState } from "react";
import { ArrowRight, Trash2, Plus, Minus, Tag, Check, MapPin, Phone, User, ShoppingCart, ShieldCheck, Sparkles, X, Gift, Scale, Edit3 } from "lucide-react";
import { CartItem, Coupon, MapNode, Store, StoreAddition, StoreSize, UserProfile } from "../types";
import { initialCoupons } from "../data/adminInitialData";
import { TermsAgreementModal } from "./TermsAgreementModal";
import { requestNotificationPermission } from "../utils/soundNotifications";
import { subscribeToPushNotifications, isPushSupported } from "../utils/pushManager";
import { getStoreProfile } from "../utils/storeProfiles";

interface CartCheckoutProps {
  cartItems: CartItem[];
  onAddToCart: (product: any, selectedSize?: StoreSize, selectedAdditions?: StoreAddition[], itemNote?: string) => void;
  onRemoveFromCart: (product: any, selectedSize?: StoreSize, selectedAdditions?: StoreAddition[], itemNote?: string) => void;
  onUpdateItemNote?: (index: number, note: string) => void;
  onClearCart: () => void;
  onCheckout: (orderDetails: any) => void;
  onBackToShopping: () => void;
  selectedLandmark: string;
  onSelectLandmark: (id: string) => void;
  mapNodes: MapNode[];
  stores: Store[];
  customerUser: UserProfile | null;
  coupons?: Coupon[];
  isEmergencyRush?: boolean;
}

export const CartCheckout: React.FC<CartCheckoutProps> = ({
  cartItems,
  onAddToCart,
  onRemoveFromCart,
  onUpdateItemNote,
  onClearCart,
  onCheckout,
  onBackToShopping,
  selectedLandmark,
  onSelectLandmark,
  mapNodes,
  stores,
  customerUser,
  coupons,
  isEmergencyRush
}) => {
  const [customerName, setCustomerName] = useState(customerUser?.name || "");
  const [customerPhone, setCustomerPhone] = useState(customerUser?.phone || "");
  const [notes, setNotes] = useState("");
  const [addressDetails, setAddressDetails] = useState("");
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discountPercent: number; calculatedDiscount: number } | null>(null);
  const [couponError, setCouponError] = useState("");
  const [couponSuccess, setCouponSuccess] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"cash" | "electronic">("cash");
  const [showTermsModal, setShowTermsModal] = useState(false);

  // Get available active coupons
  const activeCoupons: Coupon[] = (() => {
    if (coupons && coupons.length > 0) {
      return coupons.filter(c => c.isActive !== false);
    }
    try {
      const saved = localStorage.getItem("tw_coupons");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.filter((c: Coupon) => c.isActive !== false);
        }
      }
    } catch {}
    return initialCoupons.filter(c => c.isActive !== false);
  })();

  const currentStoreId = cartItems.length > 0 ? cartItems[0].product.storeId : "";
  const currentStore = stores.find((s) => s.id === currentStoreId);
  const storeProfile = getStoreProfile(currentStore?.category, currentStore?.name, currentStore?.isService);

  const subtotal = cartItems.reduce((sum, item) => sum + item.totalItemPrice * item.quantity, 0);
  const totalItemOfferSavings = cartItems.reduce((sum, item) => {
    const orig = item.originalItemPrice && item.originalItemPrice > item.totalItemPrice
      ? item.originalItemPrice
      : item.totalItemPrice;
    return sum + (orig - item.totalItemPrice) * item.quantity;
  }, 0);
  const deliveryFee = currentStore && currentStore.deliveryFee !== undefined && currentStore.deliveryFee !== null ? Number(currentStore.deliveryFee) : 0;

  const calculateDiscount = (coupon: { discountPercent: number; maxDiscount?: number }) => {
    let raw = (subtotal * coupon.discountPercent) / 100;
    if (coupon.maxDiscount && coupon.maxDiscount > 0) {
      raw = Math.min(raw, coupon.maxDiscount);
    }
    return Math.round(raw);
  };

  const discountAmount = appliedCoupon ? calculateDiscount(appliedCoupon) : 0;
  const total = Math.max(0, subtotal - discountAmount + deliveryFee);

  const applyCouponByCode = (inputCode: string) => {
    setCouponError("");
    setCouponSuccess("");
    const cleanCode = inputCode.trim().toUpperCase();
    if (!cleanCode) return;

    // Search in activeCoupons or fallback built-ins
    const matched = activeCoupons.find((c) => c.code.toUpperCase() === cleanCode) || 
      (cleanCode === "TAWSEEL" ? { code: "TAWSEEL", discountPercent: 15, maxDiscount: 25000, minOrder: 0, isActive: true } :
       cleanCode === "WELCOME" ? { code: "WELCOME", discountPercent: 20, maxDiscount: 30000, minOrder: 0, isActive: true } :
       cleanCode === "KORAYA" ? { code: "KORAYA", discountPercent: 15, maxDiscount: 20000, minOrder: 0, isActive: true } : null);

    if (!matched) {
      setCouponError("كود الخصم غير صالح أو منتهي الصلاحية.");
      return;
    }

    if (matched.minOrder && subtotal < matched.minOrder) {
      setCouponError(`الحد الأدنى لقيمة الطلب لتطبيق هذا الكوبون هو ${matched.minOrder.toLocaleString()} ل.س`);
      return;
    }

    const calcDisc = calculateDiscount(matched);
    setAppliedCoupon({
      code: matched.code,
      discountPercent: matched.discountPercent,
      calculatedDiscount: calcDisc
    });
    setCouponSuccess(`تم تفعيل كود الخصم (${matched.code}) بنجاح! تم توفير ${calcDisc.toLocaleString()} ل.س 🎉`);
    setCouponInput("");
  };

  const handleApplyCouponForm = (e: React.FormEvent) => {
    e.preventDefault();
    applyCouponByCode(couponInput);
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponSuccess("");
    setCouponError("");
  };

  const handleConfirmOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (cartItems.length === 0) return;

    if (currentStore && currentStore.status === "closed") {
      alert(`عذراً، متجر (${currentStore.name}) مغلق حالياً من قِبل صاحبه ولا يستقبل طلبات جديدة حتى يعاد فتحه.`);
      return;
    }

    if (isEmergencyRush) {
      alert("عذراً، تم تجميد استقبال الطلبات مؤقتاً في التطبيق بسبب ضغط العمل العالي لدى المحلات وأسطول التوصيل. يرجى المحاولة لاحقاً بعد استئناف الاستقبال.");
      return;
    }

    if (!customerName.trim() || !customerPhone.trim()) {
      alert("الرجاء إدخال الاسم ورقم الهاتف للتوصيل.");
      return;
    }

    // Prompt for notification permission directly on user checkout gesture so mobile background alerts work
    if (isPushSupported() && typeof window !== "undefined" && "Notification" in window) {
      if (Notification.permission === "default") {
        requestNotificationPermission()
          .then((granted) => {
            if (granted) {
              subscribeToPushNotifications({
                role: "customer",
                identifier: customerPhone.trim(),
                customerPhone: customerPhone.trim(),
                name: customerName.trim()
              }).catch(() => {});
            }
          })
          .catch(() => {});
      } else if (Notification.permission === "granted") {
        subscribeToPushNotifications({
          role: "customer",
          identifier: customerPhone.trim(),
          customerPhone: customerPhone.trim(),
          name: customerName.trim()
        }).catch(() => {});
      }
    }

    const resolvedLandmark = 
      mapNodes.find(n => n.id === selectedLandmark || n.arabicName === selectedLandmark || n.name === selectedLandmark)?.arabicName || 
      mapNodes.find(n => n.id === selectedLandmark || n.arabicName === selectedLandmark || n.name === selectedLandmark)?.name || 
      selectedLandmark;

    const sanitizedItems = cartItems.map((item) => {
      const cleanNote = (item.itemNote || "").trim();
      if (cleanNote) {
        return { ...item, itemNote: cleanNote };
      }
      const { itemNote: _unused, ...rest } = item;
      return rest;
    });

    onCheckout({
      storeId: currentStoreId,
      storeName: currentStore ? currentStore.name : "متجر محلي",
      storePhone: currentStore?.ownerPhone || currentStore?.contactPhone || "",
      items: sanitizedItems,
      subtotal,
      deliveryFee,
      discount: discountAmount,
      couponCode: appliedCoupon?.code,
      total,
      customerName,
      customerPhone,
      addressLandmark: resolvedLandmark,
      addressDetails,
      notes,
      paymentMethod
    });
  };

  return (
    <div className="w-full max-w-3xl mx-auto px-2 sm:px-6 py-4 space-y-6" dir="rtl">
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBackToShopping}
          className="flex items-center gap-1.5 text-xs font-black text-slate-700 bg-white hover:bg-slate-50 py-2.5 px-4 rounded-xl border border-slate-200 shadow-xs cursor-pointer"
        >
          <ArrowRight className="w-4 h-4 text-orange-500" />
          <span>متابعة التسوق</span>
        </button>

        {cartItems.length > 0 && (
          <button
            type="button"
            onClick={onClearCart}
            className="flex items-center gap-1 text-xs font-bold text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 py-2 px-3 rounded-xl border border-red-100 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>إفراغ السلة</span>
          </button>
        )}
      </div>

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
                نعمل بكامل طاقتنا لتجهيز وتوصيل الطلبات الحالية. إرسال وتأكيد الطلبات معطّل مؤقتاً لحين انتهاء الضغط واستئناف الخدمة قريباً.
              </p>
            </div>
          </div>
          <span className="bg-white/20 text-white text-[11px] font-black px-3 py-1.5 rounded-xl shrink-0 whitespace-nowrap">
            وضع الضغط
          </span>
        </div>
      )}
      {/* Store Closed Warning Banner */}
      {currentStore?.status === "closed" && (
        <div
          className="bg-rose-600 text-white p-4 sm:p-5 rounded-2xl sm:rounded-3xl shadow-xl flex items-center justify-between gap-4 border border-rose-500 text-right animate-fade-in"
          dir="rtl"
        >
          <div className="flex items-center gap-3">
            <span className="text-3xl shrink-0">🔒</span>
            <div>
              <h4 className="font-black text-sm sm:text-base">
                تنبيه: متجر ({currentStore.name}) مغلق حالياً
              </h4>
              <p className="text-xs text-rose-100 mt-1 leading-relaxed">
                قام صاحب المتجر بإغلاقه مؤقتاً، وتم إيقاف استقبال الطلبات حتى يعاد فتحه. يمكنك الاحتفاظ بالسلة لحين فتح المتجر مجدداً.
              </p>
            </div>
          </div>
          <span className="bg-white/20 text-white text-[11px] font-black px-3 py-1.5 rounded-xl shrink-0 whitespace-nowrap">
            مغلق مؤقتاً 🔴
          </span>
        </div>
      )}

      {cartItems.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80 shadow-sm space-y-4">
          <div className="w-16 h-16 bg-orange-50 rounded-2xl mx-auto flex items-center justify-center text-orange-500">
            <ShoppingCart className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-black text-slate-800">سلة التسوق فارغة حالياً</h3>
          <p className="text-slate-400 text-xs max-w-sm mx-auto">
            تصفح المتاجر والمطاعم وأضف وجباتك ومنتجاتك المفضلة لتصلك ساخنة وسريعة!
          </p>
          <button
            type="button"
            onClick={onBackToShopping}
            className="bg-orange-500 hover:bg-orange-600 text-white font-black text-xs py-3 px-6 rounded-xl shadow-md cursor-pointer transition-all active:scale-95"
          >
            تصفح المتاجر والبدء بالطلب 🛍️
          </button>
        </div>
      ) : (
        <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Items List */}
          <div className="w-full md:col-span-2 space-y-4">
            <div className="w-full bg-white rounded-3xl p-4 sm:p-5 border border-slate-200/90 shadow-sm space-y-4 text-right">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <h3 className="font-black text-slate-950 text-sm sm:text-base">
                  محتويات السلة من ({currentStore?.name || "المتجر"})
                </h3>
                <span className="text-xs font-black text-slate-800 bg-slate-100 px-2.5 py-1 rounded-full border border-slate-200">
                  {cartItems.length} {cartItems.length === 1 ? "صنف" : "أصناف"}
                </span>
              </div>

              <div className="divide-y divide-slate-100">
                {cartItems.map((item, idx) => (
                  <div key={idx} className="py-4 border-b border-slate-100/90 last:border-0 w-full space-y-3">
                    {/* Top Row: Product image and full product title & specifications */}
                    <div className="flex items-start gap-3.5 w-full">
                      <img
                        src={item.product.image}
                        alt={item.product.name}
                        referrerPolicy="no-referrer"
                        className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover bg-slate-100 shrink-0 border border-slate-200/90 shadow-xs"
                      />
                      <div className="flex-1 min-w-0 space-y-1 text-right">
                        <h4 className="font-black text-slate-950 text-sm sm:text-base leading-snug break-normal">
                          {item.product.name}
                        </h4>
                        {item.selectedSize && (
                          <span className="text-xs text-orange-700 font-black block">
                            {/كيلو|كغ|غرام|وقية|\b\d+\s*غ\b/.test(item.selectedSize.name)
                              ? "الوزن / الخيار"
                              : "الخيار / الحجم"}: {item.selectedSize.name}
                          </span>
                        )}
                        {item.selectedAdditions && item.selectedAdditions.length > 0 && (
                          <span className="text-xs text-slate-900 font-extrabold block">
                            إضافات: {item.selectedAdditions.map((a) => a.name).join("، ")}
                          </span>
                        )}
                        {item.product.stock !== undefined && (
                          <span className="text-[11px] text-slate-900 font-black block">
                            المتوفر بالمخزون: {item.product.stock} {item.product.unit || "قطعة"}
                          </span>
                        )}
                        <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
                          <span className={`text-xs font-black ${item.originalItemPrice && item.originalItemPrice > item.totalItemPrice ? "text-red-600" : "text-slate-800"}`}>
                            سعر القطعة: {item.totalItemPrice.toLocaleString()} ل.س
                          </span>
                          {item.originalItemPrice && item.originalItemPrice > item.totalItemPrice && (
                            <>
                              <span className="text-[11px] text-slate-400 font-bold line-through">
                                {item.originalItemPrice.toLocaleString()} ل.س
                              </span>
                              {item.appliedDiscountPercent ? (
                                <span className="text-[10px] font-black text-red-700 bg-red-50 border border-red-200 px-1.5 py-0.2 rounded-md">
                                  خصم {item.appliedDiscountPercent}%
                                </span>
                              ) : null}
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Optional Per-Item Customer Notes Box (empty by default with tailored example) */}
                    <div className="bg-amber-50/40 border border-slate-200/90 focus-within:border-orange-400 focus-within:bg-white rounded-2xl p-2.5 space-y-1 transition-colors">
                      <label
                        htmlFor={`cart-item-note-${idx}`}
                        className="text-[11px] font-black text-slate-800 flex items-center gap-1.5"
                      >
                        <Edit3 className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                        <span>{storeProfile.customer.itemNoteLabel}</span>
                      </label>
                      <textarea
                        id={`cart-item-note-${idx}`}
                        rows={2}
                        value={item.itemNote || ""}
                        onChange={(e) => onUpdateItemNote?.(idx, e.target.value)}
                        maxLength={300}
                        placeholder={storeProfile.customer.itemNotePlaceholder}
                        className="w-full bg-transparent text-xs font-bold text-slate-900 placeholder:text-slate-400 placeholder:font-medium outline-none resize-none leading-relaxed"
                      />
                    </div>

                    {/* Bottom Row: Quantity Controls & Subtotal */}
                    <div className="flex items-center justify-between gap-3 bg-slate-50 p-2 sm:p-2.5 rounded-2xl border border-slate-200/80 w-full">
                      <div className="flex items-center gap-2">
                        <div className="flex items-center gap-2 bg-white px-2 py-1 rounded-xl border border-slate-200 shadow-xs">
                          <button
                            type="button"
                            onClick={() => onRemoveFromCart(item.product, item.selectedSize, item.selectedAdditions, item.itemNote)}
                            className="w-7 h-7 bg-slate-100 hover:bg-red-50 text-slate-900 hover:text-red-600 rounded-lg flex items-center justify-center font-black transition-colors cursor-pointer"
                            title={item.quantity === 1 ? "حذف الصنف من السلة" : "تقليل الكمية"}
                          >
                            {item.quantity === 1 ? (
                              <Trash2 className="w-3.5 h-3.5 text-red-500" />
                            ) : (
                              <Minus className="w-3.5 h-3.5" />
                            )}
                          </button>
                          <span className="text-xs sm:text-sm font-black text-slate-950 min-w-5 text-center">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            disabled={item.product.stock !== undefined && item.quantity >= item.product.stock}
                            onClick={() => {
                              if (item.product.stock !== undefined && item.quantity >= item.product.stock) return;
                              onAddToCart(item.product, item.selectedSize, item.selectedAdditions, item.itemNote);
                            }}
                            className={`w-7 h-7 rounded-lg flex items-center justify-center font-black transition-colors ${
                              item.product.stock !== undefined && item.quantity >= item.product.stock
                                ? "bg-slate-200 text-slate-400 cursor-not-allowed"
                                : "bg-orange-500 hover:bg-orange-600 text-white cursor-pointer shadow-xs"
                            }`}
                            title={item.product.stock !== undefined && item.quantity >= item.product.stock ? "وصلت للحد الأقصى المتوفر بالمخزون" : "زيادة الكمية"}
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {item.quantity > 1 && (
                          <button
                            type="button"
                            onClick={() => {
                              for (let i = 0; i < item.quantity; i++) {
                                onRemoveFromCart(item.product, item.selectedSize, item.selectedAdditions, item.itemNote);
                              }
                            }}
                            className="p-1.5 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all cursor-pointer"
                            title="حذف هذا الصنف بالكامل من السلة"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>

                      <div className="text-left font-black text-slate-950">
                        <span className="text-[11px] text-slate-600 font-bold ml-1">الإجمالي:</span>
                        <span className="text-sm sm:text-base font-black text-slate-950">
                          {(item.totalItemPrice * item.quantity).toLocaleString()} ل.س
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Delivery Address & Customer Details Form */}
            <form id="checkout-form" onSubmit={handleConfirmOrder} className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-sm space-y-4 text-right">
              <h3 className="font-black text-slate-950 text-sm sm:text-base flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-orange-600" />
                <span>بيانات التوصيل والعنوان</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="font-black text-slate-950 block mb-1">الاسم الكريم:</label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="الاسم الكامل"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-black text-slate-950 outline-none focus:border-orange-500"
                  />
                </div>

                <div>
                  <label className="font-black text-slate-950 block mb-1">رقم الموبايل:</label>
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="09xxxxxxxx"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-black text-slate-950 outline-none focus:border-orange-500 text-left"
                    dir="ltr"
                  />
                </div>
              </div>

              <div className="text-xs">
                <label className="font-black text-slate-950 block mb-1">المعلم أو المنطقة الأقرب لك:</label>
                <select
                  value={selectedLandmark}
                  onChange={(e) => onSelectLandmark(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-black text-slate-950 outline-none focus:border-orange-500"
                >
                  {mapNodes.map((node) => {
                    const label = node.arabicName || node.name;
                    return (
                      <option key={node.id} value={label}>
                        {label}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div className="text-xs">
                <label className="font-black text-slate-950 block mb-1">تفاصيل العنوان أو الشارع:</label>
                <input
                  type="text"
                  value={addressDetails}
                  onChange={(e) => setAddressDetails(e.target.value)}
                  placeholder="مثال: بجانب الصيدلية، الطابق الثاني، قرب الجامع..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-black text-slate-950 outline-none focus:border-orange-500"
                />
              </div>

              <div className="text-xs">
                <label className="font-black text-slate-950 block mb-1">ملاحظات خاصة للمندوب أو المتجر:</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="مثال: زيادة الثوم، بدون مخلل، الاتصال عند الوصول..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-black text-slate-950 outline-none focus:border-orange-500"
                />
              </div>
            </form>
          </div>

          {/* Order Summary & Payment */}
          <div className="space-y-4">
            <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-sm space-y-4 text-right">
              <div className="flex items-center justify-between">
                <h3 className="font-black text-slate-950 text-sm sm:text-base">ملخص الفاتورة</h3>
                <span className="text-[10px] bg-orange-100 text-orange-950 font-black px-2 py-0.5 rounded-full flex items-center gap-1">
                  <Gift className="w-3 h-3 text-orange-600" />
                  <span>عروض وتخفيضات</span>
                </span>
              </div>

              {/* Quick Available Coupons Chips */}
              {activeCoupons.length > 0 && (
                <div className="space-y-1.5 pt-1">
                  <label className="text-[11px] font-bold text-slate-600 flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-amber-500" />
                    <span>كوبونات الخصم المتاحة (انقر للتطبيق فوراً):</span>
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {activeCoupons.map((c) => {
                      const isSelected = appliedCoupon?.code.toUpperCase() === c.code.toUpperCase();
                      return (
                        <button
                          key={c.code}
                          type="button"
                          onClick={() => {
                            if (isSelected) {
                              handleRemoveCoupon();
                            } else {
                              applyCouponByCode(c.code);
                            }
                          }}
                          className={`text-[11px] font-black px-2.5 py-1 rounded-xl transition-all cursor-pointer border flex items-center gap-1 active:scale-95 shadow-xs ${
                            isSelected
                              ? "bg-emerald-600 text-white border-emerald-600"
                              : "bg-amber-50 hover:bg-amber-100 text-amber-900 border-amber-200/80"
                          }`}
                        >
                          <Tag className="w-3 h-3" />
                          <span>{c.code}</span>
                          <span className={isSelected ? "text-emerald-200" : "text-amber-700"}>
                            ({c.discountPercent}%)
                          </span>
                          {isSelected && <Check className="w-3 h-3 text-white" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Manual Coupon Form */}
              <form onSubmit={handleApplyCouponForm} className="space-y-1.5 pt-1">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="أدخل كود خصم آخر..."
                    className="flex-1 bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs font-bold outline-none uppercase"
                  />
                  <button
                    type="submit"
                    className="bg-slate-900 hover:bg-slate-800 active:bg-black text-white font-black text-xs px-3 rounded-xl cursor-pointer transition-all"
                  >
                    تطبيق
                  </button>
                </div>

                {appliedCoupon && (
                  <div className="p-2 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between text-xs">
                    <span className="text-emerald-800 font-bold flex items-center gap-1.5 text-[11px]">
                      <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>تم تطبيق كود ({appliedCoupon.code}) بنسبة {appliedCoupon.discountPercent}%</span>
                    </span>
                    <button
                      type="button"
                      onClick={handleRemoveCoupon}
                      className="text-red-500 hover:text-red-700 text-[10px] font-black underline cursor-pointer p-0.5"
                    >
                      إلغاء الخصم
                    </button>
                  </div>
                )}

                {couponSuccess && !appliedCoupon && (
                  <p className="text-[10px] text-emerald-600 font-bold flex items-center gap-1">
                    <Check className="w-3 h-3" /> {couponSuccess}
                  </p>
                )}

                {couponError && (
                  <p className="text-[10px] text-red-500 font-bold bg-red-50 p-1.5 rounded-lg border border-red-100">
                    {couponError}
                  </p>
                )}
              </form>

              {/* Price Breakdown */}
              <div className="space-y-2 text-xs pt-2 border-t border-slate-200">
                <div className="flex justify-between text-slate-950 font-black">
                  <span>قيمة المنتجات:</span>
                  <span>{subtotal.toLocaleString()} ل.س</span>
                </div>
                {totalItemOfferSavings > 0 && (
                  <div className="flex justify-between text-red-700 font-black bg-red-50 p-2 rounded-xl border border-red-200">
                    <span className="flex items-center gap-1">
                      <Tag className="w-3.5 h-3.5" />
                      <span>إجمالي توفير عروض المتجر:</span>
                    </span>
                    <span>-{totalItemOfferSavings.toLocaleString()} ل.س</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-950 font-black">
                  <span>أجور التوصيل:</span>
                  <span className={deliveryFee === 0 ? "text-emerald-700 font-black" : "text-slate-950 font-black"}>
                    {deliveryFee === 0 ? "توصيل مجاني (0 ل.س)" : `${deliveryFee.toLocaleString()} ل.س`}
                  </span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-800 font-black bg-emerald-50 p-2 rounded-xl border border-emerald-200">
                    <span className="flex items-center gap-1">
                      <Tag className="w-3.5 h-3.5" />
                      <span>خصم الكوبون ({appliedCoupon?.code}):</span>
                    </span>
                    <span>-{discountAmount.toLocaleString()} ل.س</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-950 font-black text-base sm:text-lg pt-2 border-t-2 border-slate-200">
                  <span>المجموع النهائي:</span>
                  <span className="text-orange-600 font-black text-lg sm:text-xl">{total.toLocaleString()} ل.س</span>
                </div>
              </div>

              {/* Payment Option */}
              <div className="pt-2 border-t border-slate-200 space-y-2">
                <label className="text-xs font-black text-slate-950 block">طريقة الدفع:</label>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("cash")}
                    className={`py-2.5 px-3 rounded-xl border font-black transition-all cursor-pointer ${
                      paymentMethod === "cash"
                        ? "bg-orange-50 border-orange-500 text-orange-800 shadow-xs"
                        : "border-slate-300 text-slate-900 bg-white hover:bg-slate-50"
                    }`}
                  >
                    💵 نقداً عند الاستلام
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("electronic")}
                    className={`py-2.5 px-3 rounded-xl border font-black transition-all cursor-pointer ${
                      paymentMethod === "electronic"
                        ? "bg-orange-50 border-orange-500 text-orange-800 shadow-xs"
                        : "border-slate-300 text-slate-900 bg-white hover:bg-slate-50"
                    }`}
                  >
                    💳 سيريتل كاش / هرم
                  </button>
                </div>
              </div>

              {/* Legal Terms Notice */}
              <div className="text-center pt-1">
                <p className="text-[10px] text-slate-500 font-bold leading-relaxed">
                  بتأكيدك للطلب فإنك توافق على{" "}
                  <button
                    type="button"
                    onClick={() => setShowTermsModal(true)}
                    className="text-orange-600 underline hover:text-orange-700 font-black cursor-pointer inline-flex items-center gap-0.5"
                  >
                    <span>شروط الاستخدام وإخلاء المسؤولية</span>
                    <Scale className="w-2.5 h-2.5" />
                  </button>
                </p>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                form="checkout-form"
                disabled={Boolean(isEmergencyRush || currentStore?.status === "closed")}
                className={`w-full font-black text-xs py-3.5 rounded-2xl shadow-lg transition-all text-center ${
                  isEmergencyRush
                    ? "bg-red-600/90 text-white cursor-not-allowed shadow-red-500/20 border border-red-700"
                    : currentStore?.status === "closed"
                    ? "bg-rose-600/90 text-white cursor-not-allowed shadow-rose-500/20 border border-rose-700"
                    : "bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white shadow-orange-500/25 cursor-pointer active:scale-98"
                }`}
              >
                {isEmergencyRush
                  ? "🚨 استقبال الطلبات مجمّد حالياً (وضع الضغط)"
                  : currentStore?.status === "closed"
                  ? "🔒 المتجر مغلق حالياً - غير متاح للطلب"
                  : "تأكيد وإرسال الطلب فوراً 🚀"}
              </button>

              <p className="text-[10px] text-slate-400 text-center font-bold">
                🔒 ضمان التوصيل السريع والآمن من الباب إلى الباب
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Customer Terms Agreement Modal */}
      {showTermsModal && (
        <TermsAgreementModal
          isOpen={showTermsModal}
          onClose={() => setShowTermsModal(false)}
          role="customer"
          showAcceptButton={false}
        />
      )}
    </div>
  );
};
