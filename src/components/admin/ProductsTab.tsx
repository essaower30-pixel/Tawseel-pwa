import React, { useState, useMemo } from "react";
import { 
  Plus, 
  Edit, 
  Trash2, 
  Search, 
  Utensils, 
  Tag, 
  Percent, 
  Eye, 
  EyeOff, 
  Layers, 
  X, 
  Check, 
  CheckCircle2,
  Clock,
  AlertCircle,
  Package,
  Store as StoreIcon,
  Sparkles,
  Image as ImageIcon,
  Beef,
  ArrowLeftRight
} from "lucide-react";
import { Category, Product, Store, StoreAddition, StoreSize } from "../../types";
import { ImageUploader } from "../ImageUploader";
import { matchesArabicSearch } from "../../utils/arabicSearch";
import { getEffectiveProductPricing } from "../../utils/pricing";
import { getStoreProfile } from "../../utils/storeProfiles";
import { StoreProfileIcon } from "../StoreProfileIcon";
import { getSuggestedOptionPrice } from "../../utils/weight";

interface ProductsTabProps {
  products: Product[];
  stores: Store[];
  categories: Category[];
  onAddProduct: (product: Product) => void;
  onUpdateProduct: (product: Product) => void;
  onDeleteProduct: (productId: string) => void;
  currency: string;
}

export const ProductsTab: React.FC<ProductsTabProps> = ({
  products,
  stores,
  categories,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  currency
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStoreId, setSelectedStoreId] = useState("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "pending" | "approved" | "offers">("all");
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Form State
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [unit, setUnit] = useState("قطعة");
  const [stock, setStock] = useState("");
  const [storeId, setStoreId] = useState(stores[0]?.id || "");
  const [category, setCategory] = useState("restaurants");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("");
  const [isOffer, setIsOffer] = useState(false);
  const [originalPrice, setOriginalPrice] = useState("");
  const [offerLabel, setOfferLabel] = useState("عرض خاص");
  const [offerPriceError, setOfferPriceError] = useState("");
  const [isHidden, setIsHidden] = useState(false);
  const [isApproved, setIsApproved] = useState(true);

  const selectedModalStore = stores.find((s) => s.id === storeId);
  const formProfile = useMemo(
    () => getStoreProfile(category, selectedModalStore?.name, selectedModalStore?.isService),
    [category, selectedModalStore?.name, selectedModalStore?.isService]
  );

  // Sizes & Additions
  const [sizes, setSizes] = useState<StoreSize[]>([]);
  const [sizeName, setSizeName] = useState("");
  const [sizePrice, setSizePrice] = useState("");

  const [additions, setAdditions] = useState<StoreAddition[]>([]);
  const [additionName, setAdditionName] = useState("");
  const [additionPrice, setAdditionPrice] = useState("");

  // Pending vs Approved Counts
  const pendingProducts = useMemo(() => {
    return products.filter((p) => p.isApproved === false || p.approvalStatus === "pending");
  }, [products]);

  const approvedProducts = useMemo(() => {
    return products.filter((p) => p.isApproved !== false && p.approvalStatus !== "pending");
  }, [products]);

  const offerProducts = useMemo(() => {
    return products.filter((p) => p.isOffer);
  }, [products]);

  const openAddModal = () => {
    const defaultStore = stores[0];
    const defaultProfile = getStoreProfile(
      defaultStore?.category,
      defaultStore?.name,
      defaultStore?.isService
    );
    setEditingProduct(null);
    setName("");
    setPrice("");
    setUnit(defaultProfile.defaultUnit);
    setStock("50");
    setStoreId(defaultStore?.id || "");
    setCategory(defaultStore?.category || categories[0]?.id || "restaurants");
    setDescription("");
    setImage(defaultProfile.defaultImage);
    setIsOffer(false);
    setOriginalPrice("");
    setOfferLabel("عرض خاص");
    setOfferPriceError("");
    setIsHidden(false);
    setIsApproved(true);
    setSizes([]);
    setAdditions([]);
    setShowModal(true);
  };

  const openEditModal = (prod: Product) => {
    const matched = stores.find((s) => s.id === prod.storeId);
    const prodProfile = getStoreProfile(prod.category, matched?.name, matched?.isService);
    setEditingProduct(prod);
    setName(prod.name);
    setPrice(prod.price.toString());
    setUnit(prod.unit || prodProfile.defaultUnit);
    setStock(prod.stock !== undefined ? prod.stock.toString() : "");
    setStoreId(prod.storeId);
    setCategory(prod.category);
    setDescription(prod.description || "");
    setImage(prod.image);
    setIsOffer(Boolean(prod.isOffer));
    setOriginalPrice(prod.originalPrice ? prod.originalPrice.toString() : "");
    setOfferLabel(prod.offerLabel || "عرض خاص");
    setOfferPriceError("");
    setIsHidden(Boolean(prod.isHidden));
    setIsApproved(prod.isApproved !== false);
    setSizes(prod.sizes ? [...prod.sizes] : []);
    setAdditions(prod.additions ? [...prod.additions] : []);
    setShowModal(true);
  };

  const handleToggleOfferCheckbox = (checked: boolean) => {
    setIsOffer(checked);
    setOfferPriceError("");
    if (checked && !originalPrice.trim() && price.trim()) {
      setOriginalPrice(price.trim());
    }
  };

  const handleSwapOfferPrices = () => {
    const prevPrice = price;
    const prevOrig = originalPrice;
    setPrice(prevOrig);
    setOriginalPrice(prevPrice);
    setOfferPriceError("");
  };

  const handleApproveProduct = (prod: Product) => {
    onUpdateProduct({
      ...prod,
      isApproved: true,
      approvalStatus: "approved"
    });
  };

  const handleRejectProduct = (prod: Product) => {
    const reason = window.prompt("سبب رفض هذا المنتج (اختياري للتاجر):", "السعر أو الصورة غير مطابقة للشروط");
    if (reason !== null) {
      onUpdateProduct({
        ...prod,
        isApproved: false,
        approvalStatus: "rejected",
        rejectionReason: reason || "تم رفض العرض من قبل الإدارة"
      });
    }
  };

  const handleAddSize = () => {
    if (!sizeName.trim()) return;
    setSizes([...sizes, { name: sizeName.trim(), price: Number(sizePrice) || 0 }]);
    setSizeName("");
    setSizePrice("");
  };

  const handleRemoveSize = (index: number) => {
    setSizes(sizes.filter((_, i) => i !== index));
  };

  const handleAddAddition = () => {
    if (!additionName.trim()) return;
    setAdditions([...additions, { name: additionName.trim(), price: Number(additionPrice) || 0 }]);
    setAdditionName("");
    setAdditionPrice("");
  };

  const handleRemoveAddition = (index: number) => {
    setAdditions(additions.filter((_, i) => i !== index));
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const priceNum = parseFloat(price);
    if (!name.trim() || isNaN(priceNum) || priceNum <= 0) return;

    const origNum = originalPrice.trim() ? parseFloat(originalPrice) : NaN;
    if (isOffer) {
      if (isNaN(origNum) || origNum <= 0) {
        setOfferPriceError("يرجى إدخال السعر الأساسي قبل العرض حتى يظهر للزبون السعر قبل وبعد العرض.");
        return;
      }
      if (origNum <= priceNum) {
        setOfferPriceError("سعر العرض يجب أن يكون أقل من السعر الأساسي قبل العرض. يمكنك استخدام زر تبديل السعرين.");
        return;
      }
    }
    setOfferPriceError("");

    const matchedStore = stores.find((s) => s.id === storeId);
    const stockNum = stock.trim() !== "" && !isNaN(Number(stock)) ? Number(stock) : undefined;
    const isDepleted = stockNum !== undefined && stockNum <= 0;
    const computedDiscountPct = isOffer && !isNaN(origNum) && origNum > priceNum
      ? Math.max(1, Math.min(99, Math.round(((origNum - priceNum) / origNum) * 100)))
      : 0;

    const prodData: Product = {
      id: editingProduct ? editingProduct.id : "prod_" + Date.now(),
      name: name.trim(),
      price: priceNum,
      unit: unit.trim() || formProfile.defaultUnit,
      stock: stockNum,
      soldCount: editingProduct?.soldCount || 0,
      inStock: !isDepleted,
      isAvailable: !isDepleted,
      storeId,
      storeName: matchedStore?.name || "متجر عام",
      category,
      description,
      image: image || formProfile.defaultImage,
      isOffer,
      originalPrice: isOffer && !isNaN(origNum) ? origNum : undefined,
      offerLabel: isOffer ? (offerLabel.trim() || `خصم ${computedDiscountPct}%`) : undefined,
      isHidden,
      isApproved,
      approvalStatus: isApproved ? "approved" : "pending",
      sizes: sizes.length > 0 ? sizes : undefined,
      additions: additions.length > 0 ? additions : undefined,
      createdAt: editingProduct?.createdAt || new Date().toISOString()
    };

    if (editingProduct) {
      onUpdateProduct(prodData);
    } else {
      onAddProduct(prodData);
    }

    setShowModal(false);
  };

  const handleQuickRestock = (prod: Product) => {
    const current = prod.stock !== undefined ? prod.stock : 0;
    const input = window.prompt(
      `تحديث مخزون "${prod.name}":\nالمخزون المعروض الحالي: ${current} ${prod.unit || "قطعة"}\nإجمالي الكمية المباعة: ${prod.soldCount || 0} ${prod.unit || "قطعة"}\n\nأدخل كمية المخزون المعروضة الجديدة:`,
      (current > 0 ? current + 20 : 50).toString()
    );
    if (input !== null && input.trim() !== "") {
      const newQty = parseInt(input.trim(), 10);
      if (!isNaN(newQty) && newQty >= 0) {
        onUpdateProduct({
          ...prod,
          stock: newQty,
          inStock: newQty > 0,
          isAvailable: newQty > 0
        });
      }
    }
  };

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      // 1. Status Filter
      if (statusFilter === "pending") {
        if (p.isApproved !== false && p.approvalStatus !== "pending") return false;
      } else if (statusFilter === "approved") {
        if (p.isApproved === false || p.approvalStatus === "pending") return false;
      } else if (statusFilter === "offers") {
        if (!p.isOffer) return false;
      }

      // 2. Store Filter
      if (selectedStoreId !== "all" && p.storeId !== selectedStoreId) {
        return false;
      }

      // 3. Search Filter
      if (searchQuery.trim()) {
        const productFullText = `${p.name} ${p.description || ""} ${p.storeName || ""} ${p.category || ""}`;
        if (!matchesArabicSearch(productFullText, searchQuery)) return false;
      }

      return true;
    });
  }, [products, statusFilter, selectedStoreId, searchQuery]);

  return (
    <div className="space-y-6 text-right font-sans" dir="rtl">
      {/* Pending Approval Banner Alert if any pending products exist */}
      {pendingProducts.length > 0 && (
        <div className="bg-amber-50 border-2 border-amber-400 rounded-3xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm animate-fade-in">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-500 text-white flex items-center justify-center font-black text-2xl shadow-md shrink-0 animate-bounce">
              ⏳
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-black text-slate-900 text-sm sm:text-base">
                  يوجد ({pendingProducts.length}) منتجات بانتظار موافقة واعتماد الإدارة
                </h3>
                <span className="bg-amber-500 text-white text-[10px] font-black px-2.5 py-0.5 rounded-full">
                  تتطلب مراجعة
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-0.5">
                قام أصحاب المتاجر بإضافة منتجات وعروض جديدة. يمكنك مراجعتها واعتماد ما يستحق العرض للزبائن فوراً.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setStatusFilter("pending")}
            className="py-2.5 px-4 bg-amber-600 hover:bg-amber-700 text-white font-black text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer shrink-0"
          >
            <span>عرض المنتجات المعلقة الآن 🔍</span>
          </button>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2 overflow-x-auto">
        <button
          type="button"
          onClick={() => setStatusFilter("all")}
          className={`py-2.5 px-4 rounded-2xl font-black text-xs transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap ${
            statusFilter === "all"
              ? "bg-slate-900 text-white shadow-md"
              : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
          }`}
        >
          <span>جميع الأصناف ({products.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter("pending")}
          className={`py-2.5 px-4 rounded-2xl font-black text-xs transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap ${
            statusFilter === "pending"
              ? "bg-amber-500 text-white shadow-md"
              : pendingProducts.length > 0
              ? "bg-amber-50 text-amber-800 border-2 border-amber-400 font-black animate-pulse"
              : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>بانتظار الاعتماد والموافقة ({pendingProducts.length})</span>
          {pendingProducts.length > 0 && (
            <span className="w-2 h-2 rounded-full bg-red-500 inline-block" />
          )}
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter("approved")}
          className={`py-2.5 px-4 rounded-2xl font-black text-xs transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap ${
            statusFilter === "approved"
              ? "bg-emerald-600 text-white shadow-md"
              : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
          }`}
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>المنتجات المعتمدة والمعروضة ({approvedProducts.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter("offers")}
          className={`py-2.5 px-4 rounded-2xl font-black text-xs transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap ${
            statusFilter === "offers"
              ? "bg-red-600 text-white shadow-md"
              : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
          }`}
        >
          <Tag className="w-4 h-4" />
          <span>العروض والتخفيضات ({offerProducts.length})</span>
        </button>
      </div>

      {/* Top Controls: Search, Store Filter, Add Product Button */}
      <div className="bg-white p-4 rounded-3xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center flex-wrap gap-2.5 flex-1">
          {/* Search */}
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث بالاسم، المتجر، أو الوصف..."
              className="w-full pr-9 pl-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-hidden focus:border-orange-500"
            />
          </div>

          {/* Filter by store */}
          <select
            value={selectedStoreId}
            onChange={(e) => setSelectedStoreId(e.target.value)}
            className="py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:outline-hidden"
          >
            <option value="all">كافة المتاجر ({products.length} صنف)</option>
            {stores.map((st) => (
              <option key={st.id} value={st.id}>
                {st.name}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="py-2.5 px-4 bg-orange-500 hover:bg-orange-600 text-white font-black text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>إضافة صنف / منتج كإدارة 🍽️</span>
        </button>
      </div>

      {/* Products Grid */}
      {filteredProducts.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-2">
          <Utensils className="w-12 h-12 text-slate-300 mx-auto" />
          <h4 className="font-black text-sm text-slate-700">لا توجد منتجات مطابقة لهذا الفلتر</h4>
          <p className="text-xs text-slate-400">جرب اختيار تصنيف آخر أو مسح عبارة البحث.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredProducts.map((prod) => {
            const store = stores.find((s) => s.id === prod.storeId);
            const isPending = prod.isApproved === false || prod.approvalStatus === "pending";
            const isRejected = prod.approvalStatus === "rejected";

            return (
              <div
                key={prod.id}
                className={`bg-white rounded-3xl border transition-all p-3.5 shadow-xs flex flex-col justify-between space-y-3 ${
                  isPending
                    ? "border-2 border-amber-400 bg-amber-50/20 shadow-md ring-2 ring-amber-400/20"
                    : isRejected
                    ? "border-red-300 bg-red-50/20 opacity-75"
                    : prod.isHidden
                    ? "opacity-60 bg-slate-50 border-slate-300"
                    : "border-slate-200 hover:border-orange-300"
                }`}
              >
                <div>
                  <div className="relative rounded-2xl overflow-hidden mb-2.5 aspect-video bg-slate-100">
                    <img
                      src={prod.image}
                      alt={prod.name}
                      className="w-full h-full object-cover"
                    />

                    {(() => {
                      const eff = getEffectiveProductPricing(prod, store);
                      if (isPending) {
                        return (
                          <span className="absolute top-2 right-2 bg-amber-500 text-white text-[10px] font-black px-2.5 py-0.5 rounded-full shadow-md flex items-center gap-1 animate-pulse">
                            <span>⏳</span>
                            <span>بانتظار موافقة الإدارة</span>
                          </span>
                        );
                      }
                      if (isRejected) {
                        return (
                          <span className="absolute top-2 right-2 bg-red-600 text-white text-[10px] font-black px-2 py-0.5 rounded-full shadow-md">
                            مرفوض من الإدارة ✕
                          </span>
                        );
                      }
                      if (eff.hasDiscount && eff.badgeLabel) {
                        return (
                          <span className="absolute top-2 right-2 bg-red-600 text-white text-[10px] font-black px-2 py-0.5 rounded-full shadow-md">
                            {eff.badgeLabel}
                          </span>
                        );
                      }
                      if (prod.isOffer) {
                        return (
                          <span className="absolute top-2 right-2 bg-red-600 text-white text-[10px] font-black px-2 py-0.5 rounded-full shadow-md">
                            {prod.offerLabel || "عرض خاص"}
                          </span>
                        );
                      }
                      return (
                        <span className="absolute top-2 right-2 bg-emerald-600 text-white text-[10px] font-black px-2 py-0.5 rounded-full shadow-md">
                          معتمد ومعروض ✓
                        </span>
                      );
                    })()}

                    <span className="absolute bottom-2 right-2 bg-slate-900/85 backdrop-blur-xs text-white text-[10px] font-bold px-2 py-0.5 rounded-lg flex items-center gap-1">
                      <StoreIcon className="w-3 h-3 text-orange-400" />
                      <span>{prod.storeName || store?.name || "متجر عام"}</span>
                    </span>

                    {/* Stock badge */}
                    {prod.stock !== undefined && (
                      <span className="absolute bottom-2 left-2 bg-white/90 text-slate-800 text-[10px] font-black px-2 py-0.5 rounded-lg border border-slate-200">
                        المخزون: {prod.stock} {prod.unit || "قطعة"}
                      </span>
                    )}
                  </div>

                  {(() => {
                    const eff = getEffectiveProductPricing(prod, store);
                    return (
                      <div className="flex items-start justify-between gap-1">
                        <h4 className="font-black text-xs sm:text-sm text-slate-900 line-clamp-1">
                          {prod.name}
                        </h4>
                        <div className={`text-left font-black text-xs shrink-0 ${eff.hasDiscount ? "text-red-600" : "text-orange-600"}`}>
                          {eff.finalPrice.toLocaleString()} {currency}
                          {eff.hasDiscount && eff.originalPrice && (
                            <span className="block text-[10px] text-slate-400 line-through font-normal">
                              {eff.originalPrice.toLocaleString()} {currency}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })()}

                  <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">
                    {prod.description || "لا يوجد وصف للصنف"}
                  </p>

                  {/* Pending Approval notice */}
                  {isPending && (
                    <div className="mt-2 p-2 bg-amber-100/70 border border-amber-300 rounded-xl text-[11px] text-amber-900 font-bold space-y-1">
                      <div className="flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                        <span>أضافه صاحب المتجر وبانتظار موافقتك للعرض</span>
                      </div>
                    </div>
                  )}

                  {/* Sizes and Additions preview badges */}
                  {(prod.sizes || prod.additions || prod.unit) && (
                    <div className="flex items-center gap-1.5 mt-2 flex-wrap text-[10px] font-bold text-slate-500">
                      {prod.unit && (
                        <span className="bg-slate-100 px-1.5 py-0.5 rounded-md border text-slate-700">
                          الوحدة: {prod.unit}
                        </span>
                      )}
                      {prod.sizes && (
                        <span className="bg-slate-100 px-1.5 py-0.5 rounded-md border">
                          {prod.sizes.length} أحجام
                        </span>
                      )}
                      {prod.additions && (
                        <span className="bg-slate-100 px-1.5 py-0.5 rounded-md border">
                          {prod.additions.length} إضافات
                        </span>
                      )}
                    </div>
                  )}

                  {/* Stock & Sales Synchronization Bar */}
                  <div className="flex items-center justify-between text-[11px] font-bold p-2 bg-slate-50 rounded-xl border border-slate-200/80 mt-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`flex items-center gap-1 ${
                        prod.stock !== undefined && prod.stock <= 0 
                          ? "text-red-600 font-black" 
                          : prod.stock !== undefined && prod.stock <= 5 
                          ? "text-amber-600 font-black" 
                          : "text-emerald-700 font-bold"
                      }`}>
                        <span className={`w-2 h-2 rounded-full ${prod.stock !== undefined && prod.stock <= 0 ? "bg-red-500" : prod.stock !== undefined && prod.stock <= 5 ? "bg-amber-500 animate-pulse" : "bg-emerald-500"}`} />
                        المعروض: {prod.stock !== undefined ? `${prod.stock} ${prod.unit || "قطعة"}` : "غير محدد"}
                      </span>
                      {prod.soldCount && prod.soldCount > 0 ? (
                        <span className="text-slate-500 border-r pr-2 border-slate-300">
                          🔥 المباع: {prod.soldCount}
                        </span>
                      ) : null}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleQuickRestock(prod)}
                      className="text-[10px] text-orange-600 hover:text-orange-700 bg-white border border-orange-200 px-2 py-0.5 rounded-lg font-black transition-all shadow-2xs hover:bg-orange-50 cursor-pointer"
                    >
                      + تعبئة المخزون
                    </button>
                  </div>
                </div>

                {/* Actions & Approval buttons */}
                <div className="pt-2 border-t border-slate-100 space-y-2">
                  {/* Approval Actions for Pending Products */}
                  {isPending ? (
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleApproveProduct(prod)}
                        className="py-1.5 px-2 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs rounded-xl shadow-xs transition-all flex items-center justify-center gap-1 cursor-pointer"
                        title="موافقة واعتماد هذا الصنف ليظهر فوراً للزبائن"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>اعتماد وموافقة ✅</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleRejectProduct(prod)}
                        className="py-1.5 px-2 bg-red-100 hover:bg-red-200 text-red-700 font-bold text-xs rounded-xl transition-all flex items-center justify-center gap-1 cursor-pointer"
                        title="رفض عرض هذا المنتج"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>رفض ❌</span>
                      </button>
                    </div>
                  ) : null}

                  <div className="flex items-center justify-between gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateProduct({
                          ...prod,
                          isHidden: !prod.isHidden
                        });
                      }}
                      className={`p-2 rounded-xl text-xs font-bold transition-all ${
                        prod.isHidden
                          ? "bg-slate-200 text-slate-700"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                      title={prod.isHidden ? "إظهار الصنف للزبائن" : "إخفاء الصنف"}
                    >
                      {prod.isHidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditModal(prod)}
                        className="p-2 bg-orange-50 hover:bg-orange-100 text-orange-600 rounded-xl transition-all cursor-pointer"
                        title="تعديل الصنف"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          if (confirm(`هل أنت متأكد من حذف صنف "${prod.name}" نهائياً؟`)) {
                            onDeleteProduct(prod.id);
                          }
                        }}
                        className="p-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl transition-all cursor-pointer"
                        title="حذف الصنف"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Product Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-start sm:items-center justify-center p-3 sm:p-4 overflow-y-auto pt-6 sm:pt-4 pb-48 sm:pb-6">
          <div className="bg-white rounded-3xl p-5 sm:p-7 max-w-xl w-full border border-slate-200 shadow-2xl space-y-4 text-right my-auto" dir="rtl">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-black text-slate-800 flex items-center gap-2">
                <span className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${formProfile.stripIconBgClass}`}>
                  <StoreProfileIcon profileId={formProfile.id} className="w-4 h-4" />
                </span>
                <span>{editingProduct ? formProfile.form.modalEditTitle : formProfile.form.modalAddTitle}</span>
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-slate-600 text-lg font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-3.5 text-xs text-slate-700">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1 text-slate-700">
                    {formProfile.form.nameLabel}
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={formProfile.form.namePlaceholder}
                    className="w-full py-2.5 px-3 bg-slate-50 border border-slate-200 rounded-xl font-bold focus:outline-hidden focus:border-orange-500"
                  />
                </div>

                <div>
                  <label className={`block font-bold mb-1 ${isOffer ? "text-red-700" : "text-slate-700"}`}>
                    {isOffer
                      ? `سعر العرض الجديد (بعد الخصم) (${currency}): *`
                      : `السعر (${currency}): *`}
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={price}
                    onChange={(e) => {
                      setPrice(e.target.value);
                      setOfferPriceError("");
                    }}
                    placeholder={isOffer ? "أدخل سعر العرض الأقل" : "25000"}
                    className={`w-full py-2.5 px-3 border rounded-xl font-black focus:outline-hidden ${
                      isOffer
                        ? "bg-red-50/60 border-red-300 text-red-700 focus:border-red-500"
                        : "bg-slate-50 border-slate-200 focus:border-orange-500"
                    }`}
                  />
                  {isOffer && (
                    <span className="block text-[10px] font-bold text-red-600 mt-1">
                      هذا هو السعر النهائي الذي سيظهر للزبون بعد العرض.
                    </span>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold mb-1 text-slate-700">المتجر التابع له: *</label>
                  <select
                    value={storeId}
                    onChange={(e) => {
                      const nextId = e.target.value;
                      setStoreId(nextId);
                      const st = stores.find((s) => s.id === nextId);
                      if (st && !editingProduct) {
                        const prevDefaultImg = formProfile.defaultImage;
                        const nextProfile = getStoreProfile(st.category, st.name, st.isService);
                        setCategory(st.category || category);
                        setUnit(nextProfile.defaultUnit);
                        if (!image || image === prevDefaultImg) {
                          setImage(nextProfile.defaultImage);
                        }
                      }
                    }}
                    className="w-full py-2.5 px-3 bg-slate-50 border border-slate-200 rounded-xl font-bold focus:outline-hidden focus:border-orange-500"
                  >
                    {stores.map((st) => (
                      <option key={st.id} value={st.id}>
                        {st.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold mb-1 text-slate-700">التصنيف:</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full py-2.5 px-3 bg-slate-50 border border-slate-200 rounded-xl font-bold focus:outline-hidden focus:border-orange-500"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold mb-1 text-slate-700">
                    {formProfile.form.unitLabel} / الكمية:
                  </label>
                  <div className="flex gap-1">
                    <select
                      value={unit}
                      onChange={(e) => setUnit(e.target.value)}
                      className="py-2.5 px-2 bg-slate-50 border border-slate-200 rounded-xl font-bold focus:outline-hidden w-24 text-[11px]"
                    >
                      {!formProfile.units.includes(unit) && unit && (
                        <option value={unit}>{unit}</option>
                      )}
                      {formProfile.units.map((u) => (
                        <option key={u} value={u}>{u}</option>
                      ))}
                    </select>
                    <input
                      type="number"
                      value={stock}
                      onChange={(e) => setStock(e.target.value)}
                      placeholder="الكمية (50)"
                      className="w-full py-2.5 px-2 bg-slate-50 border border-slate-200 rounded-xl font-bold focus:outline-hidden text-[11px]"
                    />
                  </div>
                </div>
              </div>

              {/* Approval status selector in Admin Modal */}
              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200 flex items-center justify-between">
                <div>
                  <span className="font-bold text-slate-800 block text-xs">حالة الاعتماد والموافقة الإدارية:</span>
                  <span className="text-[11px] text-slate-500">هل يظهر هذا الصنف مباشرة لزبائن التطبيق؟</span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsApproved(!isApproved)}
                  className={`py-1.5 px-3 rounded-xl font-black text-xs transition-all cursor-pointer flex items-center gap-1.5 ${
                    isApproved
                      ? "bg-emerald-600 text-white shadow-xs"
                      : "bg-amber-100 text-amber-800 border border-amber-300"
                  }`}
                >
                  {isApproved ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>معتمد ومعروض ✅</span>
                    </>
                  ) : (
                    <>
                      <Clock className="w-3.5 h-3.5" />
                      <span>بانتظار الاعتماد ⏳</span>
                    </>
                  )}
                </button>
              </div>

              {/* Product Image Uploader */}
              <ImageUploader
                value={image}
                onChange={(val) => setImage(val)}
                label={formProfile.form.imageLabel}
                helperText={formProfile.form.imageHelperText}
                aspectRatio="wide"
                presets={formProfile.imagePresets}
              />

              <div>
                <label className="block font-bold mb-1 text-slate-700">
                  {formProfile.form.descLabel}
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={formProfile.form.descPlaceholder}
                  className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:border-orange-500"
                />
              </div>

              {/* Offer Toggle */}
              <div className={`p-3 rounded-2xl border space-y-2 ${isOffer ? "bg-red-50/60 border-red-300" : "bg-orange-50/50 border-orange-200"}`}>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isOffer}
                    onChange={(e) => handleToggleOfferCheckbox(e.target.checked)}
                    className="w-4 h-4 text-red-600 rounded"
                  />
                  <span className="font-black text-orange-900">تفعيل كعرض خاص أو تخفيض مميز 🏷️</span>
                </label>

                {isOffer && (() => {
                  const pNum = parseFloat(price);
                  const oNum = parseFloat(originalPrice);
                  const isValidPair = !isNaN(pNum) && !isNaN(oNum) && pNum > 0 && oNum > pNum;
                  const isReversed = !isNaN(pNum) && !isNaN(oNum) && pNum > 0 && oNum > 0 && oNum <= pNum;
                  const calcPct = isValidPair ? Math.max(1, Math.min(99, Math.round(((oNum - pNum) / oNum) * 100))) : 0;

                  return (
                    <div className="space-y-2 pt-1">
                      <p className="text-[11px] font-bold text-slate-700 leading-relaxed">
                        ضع <strong className="text-red-700">سعر العرض (الأقل)</strong> في مربع السعر الرئيسي بالأعلى، واكتب <strong className="text-slate-900">السعر الأساسي قبل العرض</strong> هنا.
                      </p>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-black text-slate-800 mb-1">
                            السعر الأساسي قبل العرض: *
                          </label>
                          <input
                            type="number"
                            required={isOffer}
                            min="1"
                            value={originalPrice}
                            onChange={(e) => {
                              setOriginalPrice(e.target.value);
                              setOfferPriceError("");
                            }}
                            placeholder="30000"
                            className="w-full py-2 px-3 bg-white border border-slate-300 rounded-xl font-bold"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">
                            شارة العرض:
                          </label>
                          <input
                            type="text"
                            value={offerLabel}
                            onChange={(e) => setOfferLabel(e.target.value)}
                            placeholder={calcPct > 0 ? `خصم ${calcPct}%` : "خصم 20%"}
                            className="w-full py-2 px-3 bg-white border border-slate-300 rounded-xl font-bold"
                          />
                        </div>
                      </div>

                      {isValidPair && (
                        <div className="bg-white border border-emerald-200 rounded-xl p-2 flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold text-emerald-800">معاينة الزبون:</span>
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-slate-400 line-through font-bold">
                              {oNum.toLocaleString()} {currency}
                            </span>
                            <span className="text-sm font-black text-red-600">
                              {pNum.toLocaleString()} {currency}
                            </span>
                            <span className="text-[10px] font-black bg-red-600 text-white px-2 py-0.5 rounded-full">
                              خصم {calcPct}%
                            </span>
                          </div>
                        </div>
                      )}

                      {isReversed && (
                        <div className="bg-amber-50 border border-amber-300 rounded-xl p-2 flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold text-amber-900">
                            سعر العرض يجب أن يكون أقل من السعر قبل العرض!
                          </span>
                          <button
                            type="button"
                            onClick={handleSwapOfferPrices}
                            className="shrink-0 flex items-center gap-1 bg-amber-600 hover:bg-amber-700 text-white text-[10px] font-black px-2.5 py-1 rounded-lg cursor-pointer"
                          >
                            <ArrowLeftRight className="w-3 h-3" />
                            <span>تبديل السعرين</span>
                          </button>
                        </div>
                      )}

                      {offerPriceError && (
                        <p className="text-[11px] font-black text-red-700 bg-red-100 border border-red-300 rounded-xl px-3 py-1.5">
                          {offerPriceError}
                        </p>
                      )}
                    </div>
                  );
                })()}
              </div>

              {/* Activity-Tailored Sizes / Weights / Capacities / Service Options */}
              <div className={`p-3 rounded-2xl border space-y-2 ${formProfile.form.panelClass}`}>
                <h4 className="font-black text-slate-800 flex items-center gap-1.5">
                  <StoreProfileIcon profileId={formProfile.id} className="w-4 h-4 text-slate-700" />
                  <span>{formProfile.form.optionsLabel}</span>
                </h4>
                {formProfile.form.optionsSuggestions.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {formProfile.form.optionsSuggestions.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          if (!sizes.some((s) => s.name === opt)) {
                            const suggestedPrice = getSuggestedOptionPrice(opt, Number(price) || 0);
                            setSizes([...sizes, { name: opt, price: suggestedPrice }]);
                          }
                        }}
                        className={`text-[10px] font-bold px-2 py-1 border rounded-lg cursor-pointer transition-all ${formProfile.form.chipClass}`}
                      >
                        + {opt}
                      </button>
                    ))}
                  </div>
                )}
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={sizeName}
                    onChange={(e) => setSizeName(e.target.value)}
                    placeholder={formProfile.form.optionNamePlaceholder}
                    className="flex-1 py-1.5 px-3 bg-white border rounded-xl"
                  />
                  <input
                    type="number"
                    value={sizePrice}
                    onChange={(e) => setSizePrice(e.target.value)}
                    placeholder={formProfile.form.optionPricePlaceholder}
                    className="w-28 py-1.5 px-3 bg-white border rounded-xl"
                  />
                  <button
                    type="button"
                    onClick={handleAddSize}
                    className="px-3 py-1.5 bg-slate-800 text-white rounded-xl font-black cursor-pointer"
                  >
                    إضافة
                  </button>
                </div>

                {sizes.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {sizes.map((sz, i) => (
                      <span
                        key={i}
                        className="inline-flex items-center gap-1.5 bg-white border px-2.5 py-1 rounded-xl text-[11px] font-bold"
                      >
                        <span>
                          {sz.name} ({sz.price.toLocaleString()} {currency})
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveSize(i)}
                          className="text-red-500 hover:text-red-700 cursor-pointer"
                        >
                          ✕
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Activity-Tailored Additions / Colors / Preparation / Packaging */}
              <div className={`p-3 rounded-2xl border space-y-2 ${formProfile.form.panelClass}`}>
                <h4 className="font-black text-slate-800">{formProfile.form.additionsLabel}</h4>
                {formProfile.form.additionsSuggestions.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {formProfile.form.additionsSuggestions.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          if (!additions.some((a) => a.name === opt)) {
                            setAdditions([...additions, { name: opt, price: 0 }]);
                          }
                        }}
                        className={`text-[10px] font-bold px-2 py-1 border rounded-lg cursor-pointer transition-all ${formProfile.form.chipClass}`}
                      >
                        + {opt}
                      </button>
                    ))}
                  </div>
                )}
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={additionName}
                    onChange={(e) => setAdditionName(e.target.value)}
                    placeholder={formProfile.form.additionNamePlaceholder}
                    className="flex-1 py-1.5 px-3 bg-white border rounded-xl"
                  />
                  <input
                    type="number"
                    value={additionPrice}
                    onChange={(e) => setAdditionPrice(e.target.value)}
                    placeholder={formProfile.form.additionPricePlaceholder}
                    className="w-32 py-1.5 px-3 bg-white border rounded-xl"
                  />
                  <button
                    type="button"
                    onClick={handleAddAddition}
                    className="px-3 py-1.5 bg-slate-800 text-white rounded-xl font-black cursor-pointer"
                  >
                    إضافة
                  </button>
                </div>

                {additions.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {additions.map((ad, i) => (
                      <span
                        key={i}
                        className="inline-flex items-center gap-1.5 bg-white border px-2.5 py-1 rounded-xl text-[11px] font-bold"
                      >
                        <span>
                          {ad.name} (+{ad.price} {currency})
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveAddition(i)}
                          className="text-red-500 hover:text-red-700 cursor-pointer"
                        >
                          ✕
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex gap-2 pt-3 border-t">
                <button
                  type="submit"
                  className="flex-1 py-3 bg-orange-500 hover:bg-orange-600 text-white font-black text-xs rounded-xl shadow-md transition-all cursor-pointer"
                >
                  {editingProduct ? "حفظ التعديلات ✓" : "إضافة الصنف الآن 🍽️"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="py-3 px-5 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs rounded-xl transition-all cursor-pointer"
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
