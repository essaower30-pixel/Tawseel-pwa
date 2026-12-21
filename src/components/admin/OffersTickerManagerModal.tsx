import React, { useState, useEffect, useMemo } from "react";
import {
  Megaphone,
  Store as StoreIcon,
  Edit,
  Trash2,
  X,
  CheckCircle2,
  Sparkles,
  Plus,
  AlertCircle,
  Percent
} from "lucide-react";
import { Store } from "../../types";
import {
  extractDiscountPercentFromText,
  getStoreDiscountPercent,
  normalizeDiscountPercent
} from "../../utils/pricing";

interface OffersTickerManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  stores: Store[];
  initialStoreId?: string | null;
  onUpdateStore: (store: Store) => void;
}

const TICKER_PRESETS = [
  "ترقبوا العرض الكبير يوم الخميس على كافة الأصناف المميزة! 🔥",
  "خصم خاص 20% لجميع زبائن التطبيق لفترة محدودة! 🎁",
  "اشتري 2 واحصل على الثالثة مجاناً! 🏷️",
  "تخفيضات نهاية الأسبوع الكبرى متوفرة الآن! 💥",
  "وصول تشكيلة جديدة ومميزة بأسعار خاصة! ✨"
];

const QUICK_DISCOUNT_VALUES = [0, 10, 15, 20, 25, 30, 50];

export const OffersTickerManagerModal: React.FC<OffersTickerManagerModalProps> = ({
  isOpen,
  onClose,
  stores,
  initialStoreId = null,
  onUpdateStore
}) => {
  const [selectedStoreId, setSelectedStoreId] = useState<string>("");
  const [message, setMessage] = useState<string>("");
  const [discountInput, setDiscountInput] = useState<string>("");
  const [discountTouched, setDiscountTouched] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "removed"; text: string } | null>(null);

  const activeOfferStores = useMemo(
    () =>
      stores.filter(
        (st) =>
          (st.tickerAnnouncement && st.tickerAnnouncement.trim() !== "") ||
          getStoreDiscountPercent(st) > 0
      ),
    [stores]
  );

  const syncStoreFields = (st?: Store | null) => {
    if (!st) {
      setSelectedStoreId("");
      setMessage("");
      setDiscountInput("");
      setDiscountTouched(false);
      return;
    }
    setSelectedStoreId(st.id);
    setMessage(st.tickerAnnouncement || "");
    const pct = getStoreDiscountPercent(st);
    setDiscountInput(pct > 0 ? String(pct) : "");
    setDiscountTouched(typeof st.discountPercent === "number");
  };

  // Sync initial selection when modal opens
  useEffect(() => {
    if (!isOpen) return;
    setFeedback(null);

    const targetStore =
      (initialStoreId ? stores.find((s) => s.id === initialStoreId) : undefined) ||
      activeOfferStores[0] ||
      stores[0];

    syncStoreFields(targetStore);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, initialStoreId]);

  if (!isOpen) return null;

  const selectedStore = stores.find((s) => s.id === selectedStoreId) || null;
  const parsedDiscount = normalizeDiscountPercent(discountInput);
  const hasExistingOffer = Boolean(
    selectedStore &&
      ((selectedStore.tickerAnnouncement && selectedStore.tickerAnnouncement.trim() !== "") ||
        getStoreDiscountPercent(selectedStore) > 0)
  );

  const showTempFeedback = (type: "success" | "removed", text: string) => {
    setFeedback({ type, text });
    window.setTimeout(() => {
      setFeedback((prev) => (prev?.text === text ? null : prev));
    }, 3000);
  };

  const handleSelectStoreChange = (nextId: string) => {
    const st = stores.find((s) => s.id === nextId);
    syncStoreFields(st);
    setFeedback(null);
  };

  const handleEditStoreOffer = (st: Store) => {
    syncStoreFields(st);
    setFeedback(null);
  };

  const handleMessageChange = (nextText: string) => {
    setMessage(nextText);
    if (!discountTouched) {
      const detected = extractDiscountPercentFromText(nextText);
      setDiscountInput(detected > 0 ? String(detected) : "");
    }
  };

  const handlePresetClick = (preset: string) => {
    setMessage(preset);
    const detected = extractDiscountPercentFromText(preset);
    if (detected > 0) {
      setDiscountInput(String(detected));
      setDiscountTouched(true);
    }
  };

  const handleQuickDiscountSelect = (val: number) => {
    setDiscountInput(val > 0 ? String(val) : "");
    setDiscountTouched(true);
    if (val > 0 && !message.trim()) {
      setMessage(`خصم خاص ${val}% على جميع منتجات المتجر! 🔥`);
    }
  };

  const handleSaveOffer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStore) return;
    const rawMsg = message.trim();
    const finalDiscount = normalizeDiscountPercent(discountInput);
    const cleanMsg =
      rawMsg || (finalDiscount > 0 ? `خصم خاص ${finalDiscount}% على جميع منتجات المتجر! 🔥` : "");
    if (!cleanMsg && finalDiscount <= 0) return;

    onUpdateStore({
      ...selectedStore,
      tickerAnnouncement: cleanMsg,
      discountPercent: finalDiscount
    });
    setMessage(cleanMsg);
    setDiscountTouched(true);

    const discountNote =
      finalDiscount > 0
        ? ` مع تطبيق خصم ${finalDiscount}% على جميع منتجات المتجر`
        : "";

    showTempFeedback(
      "success",
      hasExistingOffer
        ? `تم تحديث عرض متجر "${selectedStore.name}"${discountNote}`
        : `تمت إضافة عرض متجر "${selectedStore.name}"${discountNote}`
    );
  };

  const handleRemoveOffer = (st: Store) => {
    onUpdateStore({
      ...st,
      tickerAnnouncement: "",
      discountPercent: 0
    });

    if (selectedStoreId === st.id) {
      setMessage("");
      setDiscountInput("");
      setDiscountTouched(true);
    }

    showTempFeedback("removed", `تم إلغاء عرض وخصم متجر "${st.name}" وعادت الأسعار لوضعها الطبيعي`);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs font-sans text-right"
      dir="rtl"
      onClick={onClose}
    >
      <div
        className="bg-white border border-slate-200 w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-5 bg-gradient-to-l from-slate-950 via-slate-900 to-orange-950 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-orange-500 to-amber-500 flex items-center justify-center text-white shadow-md shrink-0">
              <Megaphone className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black tracking-tight">
                إدارة شريط العروض والخصومات للمتاجر
              </h2>
              <p className="text-xs text-slate-300 font-medium">
                أضف عرضاً مع نسبة خصم تُطبّق تلقائياً على جميع منتجات المتجر قبل وبعد الخصم
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors cursor-pointer shrink-0"
            title="إغلاق"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-5 overflow-y-auto flex-1 space-y-5">
          {/* Feedback Banner */}
          {feedback && (
            <div
              className={`p-3 rounded-2xl border text-xs font-black flex items-center gap-2 ${
                feedback.type === "success"
                  ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                  : "bg-amber-50 border-amber-200 text-amber-900"
              }`}
            >
              <CheckCircle2
                className={`w-4 h-4 shrink-0 ${
                  feedback.type === "success" ? "text-emerald-600" : "text-amber-600"
                }`}
              />
              <span>{feedback.text}</span>
            </div>
          )}

          {/* Section 1: Add / Edit Offer for a Store */}
          <form
            onSubmit={handleSaveOffer}
            className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3.5"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs sm:text-sm font-black text-slate-900 flex items-center gap-1.5">
                {hasExistingOffer ? (
                  <Edit className="w-4 h-4 text-orange-500" />
                ) : (
                  <Plus className="w-4 h-4 text-orange-500" />
                )}
                <span>
                  {hasExistingOffer
                    ? "تعديل عرض المتجر المحدد"
                    : "إضافة عرض جديد تابع لمتجر"}
                </span>
              </h3>
              {hasExistingOffer && (
                <span className="text-[10px] font-black text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                  معروض حالياً
                </span>
              )}
            </div>

            {stores.length === 0 ? (
              <p className="text-xs font-bold text-slate-500 py-3 text-center">
                لا توجد متاجر مسجلة بعد لإضافة عروض لها.
              </p>
            ) : (
              <>
                {/* Store Selector */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 block">
                    اختر المتجر:
                  </label>
                  <select
                    value={selectedStoreId}
                    onChange={(e) => handleSelectStoreChange(e.target.value)}
                    className="w-full py-2.5 px-3 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-hidden focus:border-orange-500"
                  >
                    {stores.map((st) => {
                      const pct = getStoreDiscountPercent(st);
                      const hasOffer = Boolean(st.tickerAnnouncement?.trim()) || pct > 0;
                      const pending = st.isApproved === false;
                      return (
                        <option key={st.id} value={st.id}>
                          {st.name}
                          {pct > 0 ? ` — (خصم ${pct}%)` : hasOffer ? " — (لديه عرض نشط)" : ""}
                          {pending ? " — [غير معتمد]" : ""}
                        </option>
                      );
                    })}
                  </select>
                </div>

                {selectedStore?.isApproved === false && (
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0 text-amber-600" />
                    <span>تنبيه: هذا المتجر غير معتمد حالياً، ولن يظهر عرضه للزبائن إلا بعد اعتماده.</span>
                  </div>
                )}

                {/* Live Ticker Preview */}
                <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 text-white rounded-2xl border border-slate-800 flex items-center overflow-hidden h-10">
                  <div className="bg-gradient-to-l from-orange-600 to-amber-600 text-white px-2.5 h-full flex items-center gap-1 shrink-0 font-black text-[11px] border-l border-orange-400/30">
                    <Megaphone className="w-3.5 h-3.5 shrink-0" />
                    <span>العروض</span>
                  </div>
                  <div className="flex-1 flex items-center gap-2 px-3 overflow-hidden">
                    <span className="bg-orange-500/25 text-orange-400 border border-orange-500/40 px-2 py-0.5 rounded-lg text-[10px] font-black shrink-0 flex items-center gap-1">
                      <StoreIcon className="w-3 h-3" />
                      <span>{selectedStore?.name || "اسم المتجر"}</span>
                    </span>
                    {parsedDiscount > 0 && (
                      <span className="bg-red-600 text-white px-1.5 py-0.5 rounded-md text-[10px] font-black shrink-0">
                        خصم {parsedDiscount}%
                      </span>
                    )}
                    <span className="font-bold text-slate-100 text-xs truncate">
                      {message.trim() ||
                        (parsedDiscount > 0
                          ? `خصم خاص ${parsedDiscount}% على جميع منتجات المتجر!`
                          : "اكتب نص العرض هنا ليظهر في الشريط...")}
                    </span>
                  </div>
                </div>

                {/* Store-wide Discount Percent Control */}
                <div className="bg-white border border-orange-200 rounded-2xl p-3 space-y-2">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <label className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                      <Percent className="w-3.5 h-3.5 text-red-600" />
                      <span>نسبة الخصم التلقائي على كل منتجات المتجر:</span>
                    </label>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        min={0}
                        max={99}
                        value={discountInput}
                        onChange={(e) => {
                          setDiscountInput(e.target.value);
                          setDiscountTouched(true);
                        }}
                        placeholder="0"
                        className="w-20 py-1.5 px-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-black text-center text-slate-900 focus:outline-hidden focus:border-orange-500"
                      />
                      <span className="text-xs font-black text-slate-700">%</span>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_DISCOUNT_VALUES.map((val) => {
                      const active = parsedDiscount === val;
                      return (
                        <button
                          key={val}
                          type="button"
                          onClick={() => handleQuickDiscountSelect(val)}
                          className={`text-[10px] font-black py-1 px-2.5 rounded-lg border transition-all cursor-pointer ${
                            active
                              ? val === 0
                                ? "bg-slate-800 text-white border-slate-800"
                                : "bg-red-600 text-white border-red-600 shadow-xs"
                              : "bg-slate-50 hover:bg-orange-50 text-slate-700 border-slate-200"
                          }`}
                        >
                          {val === 0 ? "بدون خصم" : `${val}%`}
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-[11px] font-bold text-slate-500 leading-relaxed">
                    {parsedDiscount > 0
                      ? `سيظهر لجميع الزبائن السعر قبل الخصم مشطوباً والسعر الجديد بعد خصم ${parsedDiscount}% في المتجر والسلة والطلبات، مع بقاء السعر الأصلي محفوظاً.`
                      : "إذا كانت النسبة 0 فلن يُغيّر سعر المنتجات، ويظهر النص فقط في شريط العروض."}
                  </p>
                </div>

                {/* Message Textarea */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 block">
                    نص العرض في الشريط:
                  </label>
                  <div className="relative">
                    <textarea
                      rows={2}
                      maxLength={180}
                      value={message}
                      onChange={(e) => handleMessageChange(e.target.value)}
                      placeholder="مثال: عرض خاص اليوم - خصم 20% على جميع الطلبات!"
                      className="w-full p-3 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-hidden focus:border-orange-500 resize-none leading-relaxed"
                    />
                    <span className="absolute bottom-2 left-3 text-[10px] text-slate-400 font-mono">
                      {message.length}/180
                    </span>
                  </div>
                </div>

                {/* Quick Presets */}
                <div className="flex flex-wrap gap-1.5">
                  {TICKER_PRESETS.map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handlePresetClick(preset)}
                      className="text-[10px] font-bold py-1 px-2.5 bg-white hover:bg-orange-50 hover:text-orange-700 hover:border-orange-300 border border-slate-200 text-slate-600 rounded-lg transition-all cursor-pointer"
                    >
                      {preset}
                    </button>
                  ))}
                </div>

                {/* Save / Clear Buttons */}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="submit"
                    disabled={!selectedStore || (!message.trim() && parsedDiscount <= 0)}
                    className="flex-1 min-w-[180px] py-2.5 px-4 bg-orange-500 hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-black text-xs rounded-xl shadow-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-95"
                  >
                    <Megaphone className="w-4 h-4" />
                    <span>
                      {hasExistingOffer
                        ? "تحديث العرض والخصم"
                        : "إضافة العرض إلى الشريط"}
                    </span>
                  </button>

                  {hasExistingOffer && selectedStore && (
                    <button
                      type="button"
                      onClick={() => handleRemoveOffer(selectedStore)}
                      className="py-2.5 px-4 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 font-black text-xs rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-95"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>إلغاء العرض والخصم</span>
                    </button>
                  )}
                </div>
              </>
            )}
          </form>

          {/* Section 2: Current Active Offers List */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs sm:text-sm font-black text-slate-900 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <span>العروض والخصومات النشطة حالياً ({activeOfferStores.length})</span>
              </h3>
            </div>

            {activeOfferStores.length === 0 ? (
              <div className="text-center py-8 bg-slate-50 rounded-2xl border border-dashed border-slate-200 space-y-1">
                <Megaphone className="w-8 h-8 text-slate-300 mx-auto" />
                <p className="text-xs font-black text-slate-600">
                  لا توجد عروض مضافة حالياً
                </p>
                <p className="text-[11px] text-slate-400">
                  عند خلو الشريط تظهر للزبائن عبارة «ترقبوا العروض» تلقائياً
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {activeOfferStores.map((st) => {
                  const isEditingThis = selectedStoreId === st.id;
                  const pct = getStoreDiscountPercent(st);
                  return (
                    <div
                      key={st.id}
                      className={`p-3 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                        isEditingThis
                          ? "bg-orange-50/70 border-orange-300"
                          : "bg-white border-slate-200"
                      }`}
                    >
                      <div className="space-y-1 min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-slate-900 text-orange-400 text-[11px] font-black">
                            <StoreIcon className="w-3 h-3" />
                            <span>{st.name}</span>
                          </span>
                          {pct > 0 && (
                            <span className="text-[10px] font-black text-white bg-red-600 px-2 py-0.5 rounded-md">
                              خصم {pct}% على كل المنتجات
                            </span>
                          )}
                          {st.isApproved === false && (
                            <span className="text-[10px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded-md">
                              بانتظار الاعتماد
                            </span>
                          )}
                        </div>
                        {st.tickerAnnouncement && (
                          <p className="text-xs font-bold text-slate-700 leading-relaxed break-words">
                            {st.tickerAnnouncement}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                        <button
                          type="button"
                          onClick={() => handleEditStoreOffer(st)}
                          className="py-1.5 px-3 bg-orange-50 hover:bg-orange-100 text-orange-700 border border-orange-200 rounded-xl text-[11px] font-black flex items-center gap-1 transition-all cursor-pointer active:scale-95"
                          title="تعديل نص ونسبة خصم هذا العرض"
                        >
                          <Edit className="w-3.5 h-3.5" />
                          <span>تعديل</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveOffer(st)}
                          className="py-1.5 px-3 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 rounded-xl text-[11px] font-black flex items-center gap-1 transition-all cursor-pointer active:scale-95"
                          title="إلغاء وحذف هذا العرض وإعادة الأسعار"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>إلغاء</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
