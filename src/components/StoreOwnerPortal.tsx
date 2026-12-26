import React, { useState, useMemo, useEffect } from "react";
import { 
  Store as StoreIcon, 
  Package, 
  Utensils, 
  Clock, 
  CheckCircle2, 
  Bike, 
  MapPin, 
  Plus, 
  Edit3, 
  Trash2, 
  LogOut, 
  ArrowRight,
  User,
  Power,
  Archive,
  FileText,
  Send,
  Printer,
  Calendar,
  DollarSign,
  Volume2,
  VolumeX,
  MessageSquare,
  MessageCircle,
  Pill,
  Camera,
  ZoomIn,
  ShoppingBag,
  Tag,
  AlertCircle,
  Check,
  X,
  Layers,
  Sparkles,
  Info,
  Eye,
  EyeOff,
  Megaphone,
  KeyRound,
  Smartphone,
  HelpCircle,
  Sun,
  Beef,
  ArrowLeftRight
} from "lucide-react";
import { Order, Product, Store, UserProfile, Category, StoreBroadcast, StoreSize, StoreAddition } from "../types";
import { ContactActions } from "./ContactActions";
import { openWhatsApp } from "../utils/whatsapp";
import { playOrderAlertSound, isSoundEnabled, setSoundEnabled, requestNotificationPermission, showSystemNotification } from "../utils/soundNotifications";
import { subscribeToPushNotifications, isIOS, isStandalone } from "../utils/pushManager";
import { requestWakeLock, releaseWakeLock, isWakeLockActive, isWakeLockSupported } from "../utils/wakeLock";
import { AndroidSoundHelpModal } from "./AndroidSoundHelpModal";
import { StoreBroadcastViewer } from "./store/StoreBroadcastViewer";
import { ImageUploader } from "./ImageUploader";
import { BottomNavigation } from "./BottomNavigation";
import { AccountSettingsModal } from "./AccountSettingsModal";
import {
  extractDiscountPercentFromText,
  getEffectiveProductPricing,
  getStoreDiscountPercent,
  normalizeDiscountPercent
} from "../utils/pricing";
import { getStoreProfile } from "../utils/storeProfiles";
import { StoreProfileIcon } from "./StoreProfileIcon";
import { getSuggestedOptionPrice } from "../utils/weight";

interface StoreOwnerPortalProps {
  storeId: string;
  stores: Store[];
  products: Product[];
  orders: Order[];
  categories: Category[];
  userProfile: UserProfile;
  broadcasts?: StoreBroadcast[];
  onUpdateStore: (store: Store) => void;
  onAddProduct: (product: Product) => void;
  onUpdateProduct: (product: Product) => void;
  onDeleteProduct: (productId: string) => void;
  onUpdateOrderStatus: (orderId: string, status: any) => void;
  onAcknowledgeBroadcast?: (broadcastId: string) => void;
  onLogout: () => void;
  onDeleteAccount?: () => void;
  onBackToCustomerView?: () => void;
  currency?: string;
}

export const StoreOwnerPortal: React.FC<StoreOwnerPortalProps> = ({
  storeId,
  stores,
  products,
  orders,
  categories,
  userProfile,
  broadcasts = [],
  onUpdateStore,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onUpdateOrderStatus,
  onAcknowledgeBroadcast,
  onLogout,
  onDeleteAccount,
  onBackToCustomerView,
  currency = "ل.س"
}) => {
  const currentStore = stores.find((s) => s.id === storeId) || {
    id: storeId,
    name: userProfile.name || "متجر القرية",
    category: "food",
    image: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=500&auto=format&fit=crop&q=60",
    rating: 4.9,
    deliveryTime: "20-30 دقيقة",
    deliveryFee: 5000,
    locationNode: "center",
    status: "open" as const,
    contactPhone: userProfile.phone || "0944111222"
  };

  const [activeTab, setActiveTab] = useState<"orders" | "products" | "archive" | "ticker">("orders");
  const [productFilter, setProductFilter] = useState<"all" | "approved" | "pending" | "offers" | "hidden">("all");
  const [archiveDateFilter, setArchiveDateFilter] = useState<"all" | "today" | "yesterday" | "week">("all");
  const [isOpen, setIsOpen] = useState<boolean>(currentStore.status !== "closed");

  useEffect(() => {
    setIsOpen(currentStore.status !== "closed");
  }, [currentStore.status]);

  const [soundAlerts, setSoundAlerts] = useState<boolean>(() => isSoundEnabled());
  const [wakeLockActive, setWakeLockActive] = useState<boolean>(false);
  const [showAndroidHelp, setShowAndroidHelp] = useState<boolean>(false);
  const [zoomedImage, setZoomedImage] = useState<string | null>(null);
  const [showAccountModal, setShowAccountModal] = useState(false);
  const [showStoreImageModal, setShowStoreImageModal] = useState(false);
  const [tempStoreImage, setTempStoreImage] = useState<string>(currentStore.image || "");

  useEffect(() => {
    if (currentStore.image) {
      setTempStoreImage(currentStore.image);
    }
  }, [currentStore.image]);

  const handleProfileUpdate = async (updatedProfile: UserProfile, extraData?: any) => {
    const updatedStore: Store = {
      ...currentStore,
      name: extraData?.storeName || currentStore.name,
      image: extraData?.storeImage || currentStore.image,
      ownerName: updatedProfile.name,
      ownerPhone: updatedProfile.phone,
      ownerPin: updatedProfile.pin,
      contactPhone: updatedProfile.phone || currentStore.contactPhone,
      workingHours: extraData?.storeHours || currentStore.workingHours,
      deliveryFee: extraData?.deliveryFee !== undefined && extraData?.deliveryFee !== null
        ? Number(extraData.deliveryFee)
        : currentStore.deliveryFee
    };
    onUpdateStore(updatedStore);

    localStorage.setItem("tw_user_profile", JSON.stringify(updatedProfile));
    localStorage.setItem("tw_customer_user", JSON.stringify(updatedProfile));
    localStorage.setItem("tw_saved_store_name", updatedStore.name);
    localStorage.setItem("tw_saved_store_phone", updatedProfile.phone);
    localStorage.setItem("tw_saved_store_pin", updatedProfile.pin);
  };

  const handleSaveStoreImage = () => {
    if (!tempStoreImage) return;
    const updatedStore: Store = {
      ...currentStore,
      image: tempStoreImage
    };
    onUpdateStore(updatedStore);
    setShowStoreImageModal(false);
  };

  // Product Modal State
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Close internal modals or zoomed image on mobile back button tap without leaving store owner portal
  useEffect(() => {
    const handleBack = (e: Event) => {
      if (zoomedImage) {
        setZoomedImage(null);
        e.preventDefault();
      } else if (showStoreImageModal) {
        setShowStoreImageModal(false);
        e.preventDefault();
      } else if (showProductModal) {
        setShowProductModal(false);
        e.preventDefault();
      } else if (showAccountModal) {
        setShowAccountModal(false);
        e.preventDefault();
      }
    };
    window.addEventListener("tw_back_button_pressed", handleBack);
    return () => window.removeEventListener("tw_back_button_pressed", handleBack);
  }, [zoomedImage, showProductModal, showAccountModal]);

  // Product Form Fields
  const [productName, setProductName] = useState("");
  const [productPrice, setProductPrice] = useState("");
  const [productUnit, setProductUnit] = useState("قطعة");
  const [productStock, setProductStock] = useState("50");
  const [productCategory, setProductCategory] = useState(currentStore.category || "restaurants");
  const [productDescription, setProductDescription] = useState("");
  const [productImage, setProductImage] = useState("");
  const [isOffer, setIsOffer] = useState(false);
  const [originalPrice, setOriginalPrice] = useState("");
  const [offerLabel, setOfferLabel] = useState("عرض خاص 🔥");
  const [offerPriceError, setOfferPriceError] = useState("");
  const [productIsHidden, setProductIsHidden] = useState(false);
  const storeProfile = useMemo(
    () => getStoreProfile(currentStore.category, currentStore.name, currentStore.isService),
    [currentStore.category, currentStore.name, currentStore.isService]
  );

  // Store News Ticker Announcement State
  const [tickerMessage, setTickerMessage] = useState(currentStore.tickerAnnouncement || "");
  const [tickerDiscountPercent, setTickerDiscountPercent] = useState(() => {
    const pct = getStoreDiscountPercent(currentStore);
    return pct > 0 ? String(pct) : "";
  });
  const [tickerDiscountTouched, setTickerDiscountTouched] = useState(
    typeof currentStore.discountPercent === "number"
  );
  const [tickerSavedSuccess, setTickerSavedSuccess] = useState(false);

  useEffect(() => {
    setTickerMessage(currentStore.tickerAnnouncement || "");
    const pct = getStoreDiscountPercent(currentStore);
    setTickerDiscountPercent(pct > 0 ? String(pct) : "");
    setTickerDiscountTouched(typeof currentStore.discountPercent === "number");
  }, [currentStore.id, currentStore.tickerAnnouncement, currentStore.discountPercent]);

  const handleSaveTickerMessage = (msgToSave?: string, discountOverride?: number) => {
    const rawMsg = msgToSave !== undefined ? msgToSave : tickerMessage;
    const finalDiscount =
      discountOverride !== undefined
        ? normalizeDiscountPercent(discountOverride)
        : normalizeDiscountPercent(tickerDiscountPercent);
    const finalMsg =
      rawMsg.trim() ||
      (finalDiscount > 0 ? `خصم خاص ${finalDiscount}% على جميع منتجات المتجر! 🔥` : "");
    setTickerMessage(finalMsg);
    setTickerDiscountPercent(finalDiscount > 0 ? String(finalDiscount) : "");
    setTickerDiscountTouched(true);
    onUpdateStore({
      ...currentStore,
      tickerAnnouncement: finalMsg,
      discountPercent: finalDiscount
    });
    setTickerSavedSuccess(true);
    setTimeout(() => setTickerSavedSuccess(false), 3000);
  };

  // Sizes & Additions for Product
  const [sizes, setSizes] = useState<StoreSize[]>([]);
  const [sizeName, setSizeName] = useState("");
  const [sizePrice, setSizePrice] = useState("");

  const [additions, setAdditions] = useState<StoreAddition[]>([]);
  const [additionName, setAdditionName] = useState("");
  const [additionPrice, setAdditionPrice] = useState("");

  // Request notification permissions for store owner and auto-subscribe to push notifications
  useEffect(() => {
    if ("Notification" in window) {
      if (Notification.permission === "default") {
        requestNotificationPermission().catch(() => {});
      } else if (Notification.permission === "granted") {
        subscribeToPushNotifications({
          role: "store",
          roles: ["store"],
          identifier: currentStore.id,
          name: currentStore.name,
          customerPhone: currentStore.ownerPhone || currentStore.contactPhone || userProfile.phone || "",
        }).catch(console.warn);
      }
    }
  }, [currentStore.id, currentStore.name, currentStore.ownerPhone, currentStore.contactPhone, userProfile.phone]);

  const handleToggleSound = async () => {
    const next = !soundAlerts;
    setSoundAlerts(next);
    setSoundEnabled(next);
    if (next) {
      playOrderAlertSound("ringtone");
      const granted = await requestNotificationPermission();
      if (granted) {
        subscribeToPushNotifications({
          role: "store",
          roles: ["store"],
          identifier: currentStore.id,
          name: currentStore.name,
          customerPhone: currentStore.ownerPhone || currentStore.contactPhone || userProfile.phone || "",
        }).catch(console.warn);

        showSystemNotification(`متجر ${currentStore.name} 🏪`, {
          body: "تم تفعيل تنبيهات وأيقونة التطبيق في شريط الإشعارات! ستصلك تنبيهات فورية بكل طلب جديد حتى لو كان الهاتف مقفلاً.",
          soundType: "ringtone",
        });
      }
    }
  };

  const handleToggleStoreStatus = () => {
    const nextStatus = isOpen ? "closed" : "open";
    setIsOpen(!isOpen);
    onUpdateStore({ ...currentStore, status: nextStatus });
  };

  const handleToggleWakeLock = async () => {
    if (wakeLockActive) {
      await releaseWakeLock();
      setWakeLockActive(false);
    } else {
      const ok = await requestWakeLock();
      setWakeLockActive(ok);
      if (ok) {
        showSystemNotification("وضع الشاشة المتيقظة ☀️", {
          body: "ستبقى الشاشة نشطة ولن تنطفئ لضمان رنين كل طلب وارد فوراً!",
          soundType: "chime"
        });
      }
    }
  };

  // Filter orders for this store (only orders forwarded by admin to the store)
  const storeOrders = orders.filter(
    (o) => (o.storeId === currentStore.id || o.storeName === currentStore.name) &&
           (o.forwardedToStore !== false)
  );

  // Archive filtered orders
  const archivedStoreOrders = useMemo(() => {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const startOfYesterday = startOfToday - 24 * 60 * 60 * 1000;
    const startOfWeek = now.getTime() - 7 * 24 * 60 * 60 * 1000;

    return storeOrders.filter((o) => {
      const t = new Date(o.createdAt).getTime();
      if (archiveDateFilter === "today" && t < startOfToday) return false;
      if (archiveDateFilter === "yesterday" && (t < startOfYesterday || t >= startOfToday)) return false;
      if (archiveDateFilter === "week" && t < startOfWeek) return false;
      return true;
    });
  }, [storeOrders, archiveDateFilter]);

  const storeArchiveStats = useMemo(() => {
    let deliveredTotal = 0;
    let deliveredCount = 0;
    archivedStoreOrders.forEach((o) => {
      if (o.status === "delivered") {
        deliveredCount++;
        deliveredTotal += o.subtotal || 0;
      }
    });
    return { deliveredTotal, deliveredCount };
  }, [archivedStoreOrders]);

  const handleSendMerchantReportWhatsApp = (type: "regular" | "business" = "regular") => {
    const periodLabel = archiveDateFilter === "today" ? "اليوم" : archiveDateFilter === "yesterday" ? "الأمس" : archiveDateFilter === "week" ? "آخر 7 أيام" : "كافة الطلبات";
    let msg = `📊 *تقرير مبيعات متجر (${currentStore.name})* 📊\n📅 *الفترة:* ${periodLabel}\n⏱️ *تاريخ الإصدار:* ${new Date().toLocaleString("ar-SY")}\n\n📦 *إجمالي الطلبات:* ${archivedStoreOrders.length} طلب\n✅ *المسلمة بنجاح:* ${storeArchiveStats.deliveredCount} طلب\n💰 *صافي مبيعات المتجر:* ${storeArchiveStats.deliveredTotal.toLocaleString()} ${currency}\n\n───────────────\nتفاصيل الطلبات:\n`;
    archivedStoreOrders.forEach((o) => {
      msg += `• #${o.id.slice(-4)} | ${o.customerName} | ${o.subtotal?.toLocaleString()} ${currency} | ${o.status === "delivered" ? "مسلم ✅" : o.status}\n`;
    });
    msg += `\n───────────────\nتطبيق توصيل - بوابة التاجر 🌟`;
    openWhatsApp({ phone: currentStore.contactPhone || userProfile.phone, message: msg, type });
  };

  // Filter products for this store
  const storeProducts = useMemo(() => {
    return products.filter((p) => p.storeId === currentStore.id);
  }, [products, currentStore.id]);

  const pendingStoreProducts = useMemo(() => {
    return storeProducts.filter((p) => p.isApproved === false || p.approvalStatus === "pending");
  }, [storeProducts]);

  const hiddenStoreProducts = useMemo(() => {
    return storeProducts.filter((p) => Boolean(p.isHidden));
  }, [storeProducts]);

  const approvedStoreProducts = useMemo(() => {
    return storeProducts.filter((p) => p.isApproved !== false && p.approvalStatus !== "pending" && !p.isHidden);
  }, [storeProducts]);

  const offersStoreProducts = useMemo(() => {
    return storeProducts.filter((p) => p.isOffer && !p.isHidden);
  }, [storeProducts]);

  const displayedStoreProducts = useMemo(() => {
    return storeProducts.filter((p) => {
      if (productFilter === "approved") {
        return p.isApproved !== false && p.approvalStatus !== "pending" && !p.isHidden;
      }
      if (productFilter === "pending") {
        return p.isApproved === false || p.approvalStatus === "pending";
      }
      if (productFilter === "offers") {
        return Boolean(p.isOffer) && !p.isHidden;
      }
      if (productFilter === "hidden") {
        return Boolean(p.isHidden);
      }
      return true;
    });
  }, [storeProducts, productFilter]);

  // Product Add / Edit Handlers
  const handleOpenAddProduct = () => {
    setEditingProduct(null);
    setProductName("");
    setProductPrice("");
    setProductUnit(storeProfile.defaultUnit);
    setProductStock("50");
    setProductCategory(currentStore.category || "restaurants");
    setProductDescription("");
    setProductImage(storeProfile.defaultImage);
    setIsOffer(false);
    setOriginalPrice("");
    setOfferLabel("عرض خاص 🔥");
    setOfferPriceError("");
    setProductIsHidden(false);
    setSizes([]);
    setAdditions([]);
    setShowProductModal(true);
  };

  const handleOpenEditProduct = (prod: Product) => {
    setEditingProduct(prod);
    setProductName(prod.name);
    setProductPrice(prod.price.toString());
    setProductUnit(prod.unit || storeProfile.defaultUnit);
    setProductStock(prod.stock !== undefined ? prod.stock.toString() : "50");
    setProductCategory(prod.category || currentStore.category || "restaurants");
    setProductDescription(prod.description || "");
    setProductImage(prod.image);
    setIsOffer(Boolean(prod.isOffer));
    setOriginalPrice(prod.originalPrice ? prod.originalPrice.toString() : "");
    setOfferLabel(prod.offerLabel || "عرض خاص 🔥");
    setOfferPriceError("");
    setProductIsHidden(Boolean(prod.isHidden));
    setSizes(prod.sizes ? [...prod.sizes] : []);
    setAdditions(prod.additions ? [...prod.additions] : []);
    setShowProductModal(true);
  };

  const handleToggleOfferCheckbox = (checked: boolean) => {
    setIsOffer(checked);
    setOfferPriceError("");
    if (checked && !originalPrice.trim() && productPrice.trim()) {
      // Auto-copy existing regular price into "before offer" so the merchant only types the new discounted offer price
      setOriginalPrice(productPrice.trim());
    }
  };

  const handleSwapOfferPrices = () => {
    const prevPrice = productPrice;
    const prevOrig = originalPrice;
    setProductPrice(prevOrig);
    setOriginalPrice(prevPrice);
    setOfferPriceError("");
  };

  const handleToggleHideProduct = (prod: Product, e: React.MouseEvent) => {
    e.stopPropagation();
    onUpdateProduct({
      ...prod,
      isHidden: !prod.isHidden
    });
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
    const priceNum = parseFloat(productPrice);
    if (!productName.trim() || isNaN(priceNum) || priceNum <= 0) return;

    const origNum = originalPrice.trim() ? parseFloat(originalPrice) : NaN;
    if (isOffer) {
      if (isNaN(origNum) || origNum <= 0) {
        setOfferPriceError("يرجى إدخال السعر الأساسي قبل العرض حتى يظهر للزبون السعر قبل وبعد العرض.");
        return;
      }
      if (origNum <= priceNum) {
        setOfferPriceError("سعر العرض يجب أن يكون أقل من السعر الأساسي قبل العرض. يمكنك الضغط على زر تبديل السعرين بالأسفل.");
        return;
      }
    }
    setOfferPriceError("");

    const stockNum = productStock.trim() !== "" && !isNaN(Number(productStock)) ? Number(productStock) : undefined;
    const isDepleted = stockNum !== undefined && stockNum <= 0;
    const computedDiscountPct = isOffer && !isNaN(origNum) && origNum > priceNum
      ? Math.max(1, Math.min(99, Math.round(((origNum - priceNum) / origNum) * 100)))
      : 0;
    const resolvedOfferLabel = isOffer
      ? (offerLabel.trim() || `خصم ${computedDiscountPct}%`)
      : undefined;

    if (editingProduct) {
      // Keep existing approval status or reset to pending if major changes
      const updatedProduct: Product = {
        ...editingProduct,
        name: productName.trim(),
        price: priceNum,
        unit: productUnit.trim() || storeProfile.defaultUnit,
        stock: stockNum,
        inStock: !isDepleted,
        isAvailable: !isDepleted,
        category: productCategory,
        description: productDescription,
        image: productImage || editingProduct.image,
        isOffer,
        originalPrice: isOffer && !isNaN(origNum) ? origNum : undefined,
        offerLabel: resolvedOfferLabel,
        isHidden: productIsHidden,
        sizes: sizes.length > 0 ? sizes : undefined,
        additions: additions.length > 0 ? additions : undefined,
        storeId: currentStore.id,
        storeName: currentStore.name
      };
      onUpdateProduct(updatedProduct);
    } else {
      // New product created by store owner -> isApproved: false (pending admin review)
      const newProduct: Product = {
        id: "prod_" + Date.now(),
        name: productName.trim(),
        price: priceNum,
        unit: productUnit.trim() || storeProfile.defaultUnit,
        stock: stockNum,
        inStock: !isDepleted,
        isAvailable: !isDepleted,
        soldCount: 0,
        category: productCategory,
        description: productDescription,
        image: productImage || storeProfile.defaultImage,
        isOffer,
        originalPrice: isOffer && !isNaN(origNum) ? origNum : undefined,
        offerLabel: resolvedOfferLabel,
        isHidden: productIsHidden,
        sizes: sizes.length > 0 ? sizes : undefined,
        additions: additions.length > 0 ? additions : undefined,
        storeId: currentStore.id,
        storeName: currentStore.name,
        isApproved: false, // Sent for admin approval
        approvalStatus: "pending",
        createdAt: new Date().toISOString(),
        createdBy: userProfile.phone || userProfile.name || "store_owner"
      };
      onAddProduct(newProduct);
    }

    setShowProductModal(false);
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

  return (
    <div className="max-w-5xl mx-auto space-y-6 text-right font-sans pb-28" dir="rtl">
      {/* Merchant Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 border border-slate-700/80 rounded-3xl p-4 sm:p-7 text-white shadow-xl space-y-4 sm:space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 sm:gap-4">
          <div className="flex items-center gap-3 sm:gap-3.5">
            <div className="relative group shrink-0">
              <div className="w-14 h-14 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center text-white text-2xl sm:text-3xl font-black shadow-lg shadow-orange-500/25 overflow-hidden border-2 border-amber-400/40">
                {currentStore.image ? (
                  <img
                    src={currentStore.image}
                    alt={currentStore.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <span>🏪</span>
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  setTempStoreImage(currentStore.image || "");
                  setShowStoreImageModal(true);
                }}
                className="absolute -bottom-1.5 -left-1.5 bg-orange-500 hover:bg-orange-600 active:scale-95 text-white p-1.5 rounded-xl shadow-md border border-white/40 flex items-center justify-center cursor-pointer transition-all"
                title="تغيير صورة المتجر من الاستديو"
              >
                <Camera className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="min-w-0">
              <div className="flex flex-col xs:flex-row xs:items-center gap-1 sm:gap-2 flex-wrap">
                <h2 className="text-base sm:text-xl font-black text-white truncate">{currentStore.name}</h2>
                {currentStore.category === "fuel" && (
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-black border bg-amber-500/20 text-amber-300 border-amber-500/40 whitespace-nowrap shrink-0 w-fit">
                    ⛽ المحروقات والغاز
                  </span>
                )}
                {currentStore.isApproved === false ? (
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-black border bg-amber-500/20 text-amber-300 border-amber-500/40 flex items-center gap-1 whitespace-nowrap shrink-0 w-fit">
                    <span>⏳</span>
                    <span>بانتظار موافقة الإدارة</span>
                  </span>
                ) : (
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-black border whitespace-nowrap shrink-0 w-fit ${
                      isOpen
                        ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30"
                        : "bg-red-500/20 text-red-400 border-red-500/30"
                    }`}
                  >
                    {isOpen ? "المتجر مفتوح 🟢" : "المتجر مغلق 🔴"}
                  </span>
                )}
              </div>
              <p className="text-slate-400 text-xs font-semibold mt-0.5 flex items-center gap-2 flex-wrap">
                <span>هاتف: <strong className="font-mono text-slate-200">{currentStore.contactPhone || userProfile.phone}</strong></span>
                <span>•</span>
                <span>أجرة التوصيل: {currentStore.deliveryFee === 0 || currentStore.deliveryFee === undefined ? "توصيل مجاني" : `${currentStore.deliveryFee.toLocaleString()} ${currency}`}</span>
              </p>
              <button
                type="button"
                onClick={() => {
                  setTempStoreImage(currentStore.image || "");
                  setShowStoreImageModal(true);
                }}
                className="inline-flex items-center gap-1 text-[11px] font-black text-amber-400 hover:text-amber-300 mt-1 cursor-pointer transition-colors bg-white/5 hover:bg-white/10 px-2 py-0.5 rounded-lg border border-amber-400/30"
              >
                <Camera className="w-3 h-3" />
                <span>تغيير صورة المتجر 📷</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:flex sm:items-center gap-2 w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-800">
            {/* Sound alert toggle for store orders */}
            <button
              type="button"
              onClick={handleToggleSound}
              className={`py-2 px-3 rounded-xl border text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                soundAlerts
                  ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40 hover:bg-emerald-500/30"
                  : "bg-slate-800 text-slate-400 border-slate-700 hover:bg-slate-700"
              }`}
              title="تفعيل/كتم صوت رنين الطلبات الواردة للمتجر"
            >
              {soundAlerts ? <Volume2 className="w-4 h-4 text-emerald-400 animate-pulse shrink-0" /> : <VolumeX className="w-4 h-4 text-slate-400 shrink-0" />}
              <span className="truncate">{soundAlerts ? "رنين الطلبات 🔔" : "الصوت مكتوم"}</span>
            </button>

            {/* Screen WakeLock button so phone doesn't sleep while waiting for orders */}
            {isWakeLockSupported() && (
              <button
                type="button"
                onClick={handleToggleWakeLock}
                className={`py-2 px-3 rounded-xl border text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                  wakeLockActive
                    ? "bg-amber-500/20 text-amber-300 border-amber-500/50 shadow-sm shadow-amber-500/20"
                    : "bg-slate-800 text-slate-400 border-slate-700 hover:bg-slate-700"
                }`}
                title={wakeLockActive ? "الشاشة متيقظة ولن تنطفئ (انقر للتعطيل)" : "إبقاء الشاشة مفعلة لتلقي الطلبات فوراً دون نوم الهاتف"}
              >
                <Sun className={`w-4 h-4 shrink-0 ${wakeLockActive ? "text-amber-400 animate-spin-slow" : "text-slate-400"}`} />
                <span className="truncate">{wakeLockActive ? "شاشة يقظة ☀️" : "إبقاء الشاشة"}</span>
              </button>
            )}

            {/* Android Sound Troubleshooting button */}
            <button
              type="button"
              onClick={() => setShowAndroidHelp(true)}
              className="py-2 px-2.5 rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1"
              title="طريقة تفعيل الرنين عند قفل الهاتف (أندرويد)"
            >
              <Smartphone className="w-3.5 h-3.5 text-orange-400 shrink-0" />
              <span className="hidden xl:inline text-[11px]">رنين القفل</span>
            </button>

            <button
              type="button"
              onClick={handleToggleStoreStatus}
              className={`py-2 px-3 rounded-xl border text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                isOpen
                  ? "bg-amber-500/20 text-amber-300 border-amber-500/40 hover:bg-amber-500/30"
                  : "bg-emerald-500/20 text-emerald-300 border-emerald-500/40 hover:bg-emerald-500/30"
              }`}
            >
              <Power className="w-4 h-4 shrink-0" />
              <span className="truncate">{isOpen ? "إغلاق مؤقت" : "فتح المتجر"}</span>
            </button>

            {onBackToCustomerView && (
              <button
                type="button"
                onClick={onBackToCustomerView}
                className="col-span-2 sm:col-span-1 py-2 px-4 rounded-xl border border-orange-400/80 bg-gradient-to-r from-orange-600 via-amber-600 to-orange-500 hover:from-orange-500 hover:to-amber-500 text-xs font-black text-white transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-lg shadow-orange-950/40 active:scale-95"
                title="الانتقال المباشر لتصفح المنصة والتسوق كزبون"
              >
                <ShoppingBag className="w-4 h-4 text-amber-200 shrink-0" />
                <span>تصفح كزبون 🛍️</span>
              </button>
            )}

            <button
              type="button"
              onClick={onLogout}
              className="col-span-2 sm:col-span-1 py-2 px-3.5 rounded-xl border border-red-500/30 bg-red-500/10 hover:bg-red-500/20 text-xs font-bold text-red-400 transition-all cursor-pointer flex items-center justify-center gap-1.5"
            >
              <LogOut className="w-4 h-4 shrink-0" />
              <span>خروج</span>
            </button>
          </div>
        </div>

        {/* Quick KPI stats */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-3 border-t border-slate-800">
          <div className="bg-slate-800/80 p-3 rounded-2xl border border-slate-700">
            <span className="text-slate-400 text-xs font-bold block">إجمالي طلبات المتجر</span>
            <span className="text-xl font-black text-orange-400">{storeOrders.length} طلب</span>
          </div>

          <div className="bg-slate-800/80 p-3 rounded-2xl border border-slate-700">
            <span className="text-slate-400 text-xs font-bold block">طلبات نشطة قيد التحضير</span>
            <span className="text-xl font-black text-blue-400">
              {storeOrders.filter((o) => o.status === "pending" || o.status === "accepted" || o.status === "preparing").length} طلب
            </span>
          </div>

          <div className="bg-slate-800/80 p-3 rounded-2xl border border-slate-700 col-span-2 sm:col-span-1">
            <span className="text-slate-400 text-xs font-bold block">أصناف متجري (معتمدة / معلقة)</span>
            <span className="text-xl font-black text-emerald-400">
              {approvedStoreProducts.length} معتمد / {pendingStoreProducts.length} بانتظار الاعتماد
            </span>
          </div>
        </div>
      </div>

      {/* Broadcast Announcements & Admin Directives */}
      <StoreBroadcastViewer
        currentStore={currentStore}
        broadcasts={broadcasts}
        onAcknowledgeBroadcast={onAcknowledgeBroadcast || (() => {})}
      />

      {/* iOS Safari Home Screen Helper Banner */}
      {isIOS() && !isStandalone() && (
        <div className="bg-gradient-to-r from-blue-950 via-slate-900 to-indigo-950 border border-blue-500/40 rounded-3xl p-4 text-white shadow-md flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-blue-500/20 border border-blue-400/40 flex items-center justify-center text-xl shrink-0">
            📲
          </div>
          <div className="text-xs space-y-0.5">
            <h4 className="font-black text-blue-300">مستخدمي آيفون (iOS): تفعيل رنين الطلبات</h4>
            <p className="text-slate-300 leading-relaxed text-[11px]">
              لضمان استلام إشعارات ورنين الطلبات حتى لو كان هاتفك مقفلاً، اضغط زر المشاركة <span className="inline-block px-1.5 py-0.5 bg-white/20 rounded font-mono">⎋</span> في سفاري ثم اختر <strong className="text-white font-bold">"إضافة إلى الصفحة الرئيسية"</strong>.
            </p>
          </div>
        </div>
      )}

      {/* Pending Approval Notice for Store Owner */}
      {currentStore.isApproved === false && (
        <div className="bg-gradient-to-r from-amber-950/90 via-amber-900/80 to-slate-900 border-2 border-amber-500/60 rounded-3xl p-5 text-white shadow-xl space-y-3">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-2xl font-black text-amber-400 shrink-0">
                ⏳
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-black text-amber-300 text-sm sm:text-base">
                    طلب متجرك قيد المراجعة والاعتماد من قبل الإدارة
                  </h3>
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-500/30 text-amber-300 border border-amber-400/40 text-[10px] font-black">
                    غير ظاهر للزبائن حالياً
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed max-w-2xl">
                  أهلاً بك! تم استلام طلب تسجيل متجرك بنجاح. سيقوم فريق الإدارة بمراجعته وتفعيله ليظهر فوراً لجميع أهالي القرية في التطبيق. يمكنك الآن البدء بإضافة منتجاتك وعروضك لتكون جاهزة فور اعتماد المتجر.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                openWhatsApp({
                  phone: "0991234567",
                  message: `مرحباً إدارة تطبيق توصيل، قمت بتسجيل متجري (${currentStore.name}) برقم هاتف (${currentStore.contactPhone || userProfile.phone}) وأرجو التكرم باعتماده وتفعيله ليظهر للزبائن في التطبيق. شكراً لكم!`,
                  type: "regular"
                });
              }}
              className="py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl text-xs font-black flex items-center justify-center gap-2 shadow-md shadow-emerald-600/30 transition-all cursor-pointer shrink-0 active:scale-95"
            >
              <MessageCircle className="w-4 h-4" />
              <span>مراسلة الإدارة لتسريع الاعتماد بالواتساب</span>
            </button>
          </div>
        </div>
      )}

      {/* Tabs Switcher */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2 overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveTab("orders")}
          className={`py-2.5 px-4 rounded-2xl font-black text-xs transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap ${
            activeTab === "orders"
              ? "bg-orange-500 text-white shadow-md shadow-orange-500/20"
              : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>طلبات متجري الواردة ({storeOrders.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("archive")}
          className={`py-2.5 px-4 rounded-2xl font-black text-xs transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap ${
            activeTab === "archive"
              ? "bg-orange-500 text-white shadow-md shadow-orange-500/20"
              : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
          }`}
        >
          <Archive className="w-4 h-4" />
          <span>أرشيف الطلبات والتقارير ({storeOrders.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("products")}
          className={`py-2.5 px-4 rounded-2xl font-black text-xs transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap ${
            activeTab === "products"
              ? "bg-orange-500 text-white shadow-md shadow-orange-500/20"
              : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
          }`}
        >
          <Utensils className="w-4 h-4" />
          <span>إدارة منتجات وعروض المتجر ({storeProducts.length})</span>
          {pendingStoreProducts.length > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-amber-500 text-white text-[10px] font-black">
              {pendingStoreProducts.length} معلق
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("ticker")}
          className={`py-2.5 px-4 rounded-2xl font-black text-xs transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap ${
            activeTab === "ticker"
              ? "bg-orange-500 text-white shadow-md shadow-orange-500/20"
              : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
          }`}
        >
          <Megaphone className="w-4 h-4" />
          <span>شريط العروض الإخباري 📢</span>
          {currentStore.tickerAnnouncement ? (
            <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
          ) : (
            <span className="px-1.5 py-0.5 rounded-full bg-slate-100 text-slate-500 text-[10px] font-bold">جديد</span>
          )}
        </button>
      </div>

      {/* Orders Tab */}
      {activeTab === "orders" && (
        <div className="space-y-4">
          {storeOrders.length === 0 ? (
            <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-2">
              <Package className="w-12 h-12 text-slate-300 mx-auto" />
              <h4 className="font-black text-sm text-slate-700">لا توجد طلبات مسجلة لهذا المتجر حالياً</h4>
              <p className="text-xs text-slate-400">ستظهر طلبات الزبائن الواردة هنا فور إرسالها.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {storeOrders.map((order) => {
                const hasDriver = Boolean(order.driverName || order.driverPhone);

                return (
                  <div
                    key={order.id}
                    className="bg-white rounded-3xl border border-slate-200 hover:border-orange-300 p-5 sm:p-6 shadow-xs space-y-4 transition-all"
                  >
                    {/* Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                      <div className="flex items-center gap-3">
                        <div className="relative shrink-0">
                          {order.status === "pending" ? (
                            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-400 via-orange-500 to-red-500 text-white font-black text-xs flex flex-col items-center justify-center shadow-[0_0_20px_rgba(249,115,22,0.7)] ring-2 ring-orange-400/80 animate-pulse">
                              <ShoppingBag className="w-4 h-4 drop-shadow-sm" />
                              <span className="text-[9px] font-mono leading-none mt-0.5">#{order.id.slice(-4)}</span>
                            </div>
                          ) : order.status === "accepted" || order.status === "preparing" ? (
                            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-purple-500 via-violet-600 to-indigo-600 text-white font-black text-xs flex flex-col items-center justify-center shadow-[0_0_18px_rgba(168,85,247,0.6)] ring-2 ring-purple-300/80">
                              <StoreIcon className="w-4 h-4 drop-shadow-sm" />
                              <span className="text-[9px] font-mono leading-none mt-0.5">#{order.id.slice(-4)}</span>
                            </div>
                          ) : order.status === "picked_up" ? (
                            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 text-white font-black text-xs flex flex-col items-center justify-center shadow-[0_0_18px_rgba(6,182,212,0.6)] ring-2 ring-cyan-300/80">
                              <Bike className="w-4 h-4 drop-shadow-sm" />
                              <span className="text-[9px] font-mono leading-none mt-0.5">#{order.id.slice(-4)}</span>
                            </div>
                          ) : (
                            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white font-black text-xs flex flex-col items-center justify-center shadow-[0_0_18px_rgba(16,185,129,0.6)] ring-2 ring-emerald-300/80">
                              <Check className="w-4 h-4 drop-shadow-sm" />
                              <span className="text-[9px] font-mono leading-none mt-0.5">#{order.id.slice(-4)}</span>
                            </div>
                          )}
                          {order.status === "pending" && (
                            <span className="absolute -top-1 -right-1 flex h-3 w-3">
                              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
                              <span className="relative inline-flex rounded-full h-3 w-3 bg-orange-500 shadow-[0_0_8px_rgba(249,115,22,1)]"></span>
                            </span>
                          )}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="font-black text-sm text-slate-900">طلب الزبون: {order.customerName}</h4>
                            <span className="text-xs font-mono text-slate-400">
                              {new Date(order.createdAt).toLocaleTimeString("ar-SY", { hour: "2-digit", minute: "2-digit" })}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500">
                            المعلم: <strong className="text-slate-800">{order.addressLandmark}</strong>
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-black border ${
                            order.status === "pending"
                              ? "bg-amber-50 text-amber-700 border-amber-200"
                              : order.status === "accepted" || order.status === "preparing"
                              ? "bg-blue-50 text-blue-700 border-blue-200"
                              : order.status === "picked_up"
                              ? "bg-purple-50 text-purple-700 border-purple-200"
                              : "bg-emerald-50 text-emerald-700 border-emerald-200"
                          }`}
                        >
                          {order.status === "pending"
                            ? "طلب جديد بانتظار القبول 🟡"
                            : order.status === "accepted" || order.status === "preparing"
                            ? "جاري التجهيز بالمحل 🍳"
                            : order.status === "picked_up"
                            ? "تم الاستلام من الكابتن 🛵"
                            : "تم التسليم بنجاح 🟢"}
                        </span>
                      </div>
                    </div>

                    {/* Dispatch & Driver info Box */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                      {/* Driver Status for Store */}
                      <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-2">
                        <div className="flex items-center gap-2">
                          <Bike className="w-4 h-4 text-orange-500" />
                          <span className="font-black text-slate-800">كابتن التوصيل المكلف من الإدارة:</span>
                        </div>
                        {hasDriver ? (
                          <div className="space-y-2 pt-1">
                            <div className="flex items-center justify-between">
                              <span className="font-black text-slate-900">{order.driverName}</span>
                              <span className="text-[10px] bg-emerald-50 text-emerald-700 font-bold px-2 py-0.5 rounded-full border border-emerald-200">
                                تم التكليف
                              </span>
                            </div>
                            <p className="text-slate-400 text-[11px]">{order.driverVehicle || "دراجة نارية"}</p>
                            <div className="pt-1 border-t border-slate-200">
                              <ContactActions
                                phone={order.driverPhone!}
                                name={order.driverName!}
                                defaultMessage={`مرحباً كابتن (${order.driverName})، من إدارة متجر (${currentStore.name}) بخصوص تجهيز الطلب #${order.id.slice(-4)}.`}
                                variant="pills"
                              />
                            </div>
                          </div>
                        ) : (
                          <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-amber-800 space-y-1">
                            <p className="font-bold">بانتظار توجيه وتعيين كابتن من الإدارة ⏳</p>
                            <p className="text-[10px] text-amber-700">تقوم إدارة المنصة بتعيين أقرب كابتن لاستلام الطلب فور جهوزيته.</p>
                          </div>
                        )}
                      </div>

                      {/* Items / Prescription / Custom Store Orders */}
                      <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-2">
                        <span className="font-black text-slate-800 block">الأصناف المطلوبة للتحضير:</span>
                        {order.items && order.items.length > 0 ? (
                          <div className="divide-y divide-slate-200 text-slate-700 space-y-1.5 max-h-48 overflow-y-auto">
                            {order.items.map((it, idx) => (
                              <div key={idx} className="pt-1.5 space-y-1">
                                <div className="flex items-center justify-between font-bold gap-2">
                                  <span>{it.quantity}x {it.product?.name || "صنف"} {it.selectedSize ? `(${it.selectedSize.name})` : ""}</span>
                                  <span className="font-mono shrink-0">
                                    {it.totalItemPrice !== undefined
                                      ? it.totalItemPrice.toLocaleString()
                                      : ((it.product?.price || 0) * (it.quantity || 1)).toLocaleString()}{" "}
                                    {currency}
                                  </span>
                                </div>
                                {it.itemNote && it.itemNote.trim() && (
                                  <p className="text-[11px] font-bold text-amber-950 bg-amber-50 border border-amber-200 rounded-lg px-2 py-1 leading-relaxed">
                                    ملاحظة الزبون: {it.itemNote}
                                  </p>
                                )}
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-slate-400 text-xs italic">طلب خاص / راشيتة طبية</p>
                        )}

                        {/* Custom Store Order Details for Store Owner */}
                        {(order.isCustomStoreOrder || (order.customOrderText && !order.prescriptionNotes) || order.customOrderImage) && (
                          <div className="mt-2 pt-2 border-t border-orange-200 bg-orange-50/70 p-3 rounded-2xl space-y-2 text-xs">
                            <div className="flex items-center justify-between">
                              <span className="font-black text-orange-950 flex items-center gap-1.5">
                                <ShoppingBag className="w-4 h-4 text-orange-600" />
                                <span>تفاصيل ومواصفات الطلب الخاص:</span>
                              </span>
                              {order.customOrderImage && (
                                <button
                                  type="button"
                                  onClick={() => setZoomedImage(order.customOrderImage || null)}
                                  className="text-[10px] font-black bg-orange-600 text-white px-2.5 py-1 rounded-xl hover:bg-orange-700 cursor-pointer flex items-center gap-1 shadow-xs active:scale-95"
                                >
                                  <ZoomIn className="w-3 h-3" />
                                  <span>تكبير صورة الطلب 🔍</span>
                                </button>
                              )}
                            </div>

                            {order.customOrderText && (
                              <div className="text-slate-800 text-xs font-bold bg-white p-3 rounded-xl border border-orange-200/80 whitespace-pre-line leading-relaxed shadow-2xs">
                                <span className="text-[10px] text-orange-700 font-extrabold block mb-1">المطلوب من الزبون:</span>
                                {order.customOrderText}
                              </div>
                            )}

                            {order.customOrderImage && (
                              <div 
                                onClick={() => setZoomedImage(order.customOrderImage || null)}
                                className="relative rounded-xl overflow-hidden border border-orange-300 bg-slate-900 h-36 cursor-pointer group shadow-inner"
                              >
                                <img
                                  src={order.customOrderImage}
                                  alt="صورة الطلب الخاص"
                                  className="w-full h-full object-contain group-hover:scale-105 transition-transform"
                                />
                                <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white text-xs font-bold transition-opacity">
                                  اضغط للتكبير 🔍
                                </div>
                              </div>
                            )}

                            {order.estimatedBudget !== undefined && order.estimatedBudget > 0 && (
                              <div className="flex items-center justify-between bg-white px-3 py-1.5 rounded-xl border border-orange-100 text-slate-700 font-bold">
                                <span>الميزانية التقريبية المقترحة من الزبون:</span>
                                <span className="font-mono text-emerald-700 font-black">{order.estimatedBudget.toLocaleString()} {currency}</span>
                              </div>
                            )}

                            {order.notes && order.notes !== order.customOrderText && (
                              <div className="text-[11px] bg-amber-50 p-2 rounded-xl border border-amber-200 text-amber-900 font-bold">
                                <span className="font-black">ملاحظات إضافية: </span>{order.notes}
                              </div>
                            )}
                          </div>
                        )}

                        {/* Prescription Info for Pharmacists & Doctors */}
                        {(order.prescriptionImage || order.prescriptionNotes) && (
                          <div className="mt-2 pt-2 border-t border-emerald-200 bg-emerald-50/60 p-2.5 rounded-xl space-y-2 text-xs">
                            <div className="flex items-center justify-between">
                              <span className="font-black text-emerald-950 flex items-center gap-1">
                                <Pill className="w-3.5 h-3.5 text-emerald-600" />
                                <span>وصفة / راشيتة أدوية</span>
                              </span>
                              {order.prescriptionImage && (
                                <button
                                  type="button"
                                  onClick={() => setZoomedImage(order.prescriptionImage || null)}
                                  className="text-[10px] font-black bg-emerald-600 text-white px-2 py-0.5 rounded-md hover:bg-emerald-700 cursor-pointer flex items-center gap-1"
                                >
                                  <ZoomIn className="w-3 h-3" />
                                  <span>تكبير الراشيتة</span>
                                </button>
                              )}
                            </div>

                            {order.prescriptionNotes && (
                              <p className="text-slate-700 text-[11px] font-medium bg-white p-1.5 rounded-lg border border-emerald-100">
                                {order.prescriptionNotes}
                              </p>
                            )}

                            {order.prescriptionImage && (
                              <div 
                                onClick={() => setZoomedImage(order.prescriptionImage || null)}
                                className="relative rounded-lg overflow-hidden border border-emerald-300 bg-slate-900 h-24 cursor-pointer group"
                              >
                                <img
                                  src={order.prescriptionImage}
                                  alt="راشيتة"
                                  className="w-full h-full object-contain group-hover:scale-105 transition-transform"
                                />
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Store Action Button & Captain Status for Order Processing */}
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 pt-2 border-t border-slate-100">
                      <div className="text-xs">
                        {(order.status === "accepted" || order.status === "preparing") && (
                          order.driverName ? (
                            <div className="flex items-center gap-1.5 text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-xl font-bold">
                              <Bike className="w-4 h-4 text-emerald-600" />
                              <span>كابتن التوصيل المكلف: {order.driverName} ({order.driverPhone})</span>
                            </div>
                          ) : (
                            <div className="flex items-center gap-1.5 text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-xl font-bold text-[11px]">
                              <span>⏳</span>
                              <span>بانتظار توجيه واختيار الإدارة للكابتن لاستلام الطلب</span>
                            </div>
                          )
                        )}
                      </div>

                      <div className="flex items-center justify-end gap-2">
                        {order.status === "pending" && (
                          <button
                            type="button"
                            onClick={() => onUpdateOrderStatus(order.id, "accepted")}
                            className="py-2 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black text-xs shadow-xs transition-all cursor-pointer flex items-center gap-1.5"
                          >
                            <Check className="w-4 h-4" />
                            <span>قبول واعتماد الطلب وبدء التحضير 🍳</span>
                          </button>
                        )}

                        {(order.status === "accepted" || order.status === "preparing") && (
                          <button
                            type="button"
                            onClick={() => onUpdateOrderStatus(order.id, "picked_up")}
                            className="py-2 px-4 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-black text-xs shadow-xs transition-all cursor-pointer flex items-center gap-1.5"
                          >
                            <Bike className="w-4 h-4" />
                            <span>تسليم الطلب للكابتن 🛵</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Store Archive & Reports Tab */}
      {activeTab === "archive" && (
        <div className="space-y-4">
          {/* Filter & Summary Header */}
          <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-black text-slate-700">الفترة:</span>
              {[
                { id: "all", label: "كافة الطلبات" },
                { id: "today", label: "اليوم" },
                { id: "yesterday", label: "الأمس" },
                { id: "week", label: "آخر 7 أيام" }
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setArchiveDateFilter(f.id as any)}
                  className={`px-3 py-1.5 rounded-xl font-bold text-xs transition-all cursor-pointer ${
                    archiveDateFilter === f.id
                      ? "bg-slate-900 text-white font-black shadow-xs"
                      : "bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => handleSendMerchantReportWhatsApp("regular")}
                className="py-2 px-3.5 bg-[#25D366] hover:bg-[#20ba56] text-white font-black text-xs rounded-xl flex items-center gap-1.5 transition-all shadow-xs cursor-pointer active:scale-95"
                title="إرسال التقرير عبر واتساب العادي"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>واتساب 💬</span>
              </button>

              <button
                type="button"
                onClick={() => handleSendMerchantReportWhatsApp("business")}
                className="py-2 px-3.5 bg-[#075E54] hover:bg-[#054a43] text-white font-black text-xs rounded-xl flex items-center gap-1.5 transition-all shadow-xs cursor-pointer active:scale-95"
                title="إرسال التقرير عبر واتساب الأعمال"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>واتساب أعمال 💼</span>
              </button>

              <button
                type="button"
                onClick={() => window.print()}
                className="py-2 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>طباعة</span>
              </button>
            </div>
          </div>

          {/* KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="bg-white rounded-3xl p-4 border border-slate-200 shadow-xs space-y-1">
              <span className="text-xs text-slate-400 font-bold">إجمالي مبيعات المتجر</span>
              <p className="text-lg font-black text-emerald-600">
                {storeArchiveStats.deliveredTotal.toLocaleString()} <span className="text-xs font-bold text-slate-500">{currency}</span>
              </p>
            </div>
            <div className="bg-white rounded-3xl p-4 border border-slate-200 shadow-xs space-y-1">
              <span className="text-xs text-slate-400 font-bold">الطلبات المسلمة بنجاح</span>
              <p className="text-lg font-black text-slate-900">
                {storeArchiveStats.deliveredCount} <span className="text-xs font-bold text-slate-400">طلب</span>
              </p>
            </div>
            <div className="bg-white rounded-3xl p-4 border border-slate-200 shadow-xs space-y-1">
              <span className="text-xs text-slate-400 font-bold">إجمالي سجل الأرشيف</span>
              <p className="text-lg font-black text-orange-600">
                {archivedStoreOrders.length} <span className="text-xs font-bold text-slate-400">طلب</span>
              </p>
            </div>
          </div>

          {/* Archived Orders List */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
            {archivedStoreOrders.length === 0 ? (
              <div className="p-10 text-center space-y-2">
                <Archive className="w-10 h-10 text-slate-300 mx-auto" />
                <p className="text-xs font-black text-slate-700">لا توجد طلبات مؤرشفة في الفترة المحددة</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-right text-xs">
                  <thead>
                    <tr className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                      <th className="py-3 px-4">رقم الطلب</th>
                      <th className="py-3 px-4">التاريخ والوقت</th>
                      <th className="py-3 px-4">الزبون</th>
                      <th className="py-3 px-4">الكابتن</th>
                      <th className="py-3 px-4">قيمة المبيعات</th>
                      <th className="py-3 px-4">الحالة</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
                    {archivedStoreOrders.map((o) => (
                      <tr key={o.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3 px-4 font-black font-mono">#{o.id.slice(-4)}</td>
                        <td className="py-3 px-4 text-slate-500 whitespace-nowrap">
                          {new Date(o.createdAt).toLocaleString("ar-SY", {
                            month: "numeric",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit"
                          })}
                        </td>
                        <td className="py-3 px-4 font-bold">{o.customerName}</td>
                        <td className="py-3 px-4">
                          {o.driverName ? (
                            <span className="font-bold text-orange-700">🛵 {o.driverName}</span>
                          ) : (
                            <span className="text-slate-400 text-[11px]">بدون كابتن</span>
                          )}
                        </td>
                        <td className="py-3 px-4 font-black text-slate-900 whitespace-nowrap">
                          {o.subtotal?.toLocaleString()} {currency}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-black border ${
                              o.status === "delivered"
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : o.status === "cancelled"
                                ? "bg-red-50 text-red-700 border-red-200"
                                : "bg-blue-50 text-blue-700 border-blue-200"
                            }`}
                          >
                            {o.status === "delivered" ? "مسلم 🟢" : o.status === "cancelled" ? "ملغي 🔴" : "نشط 🟡"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Products & Offers Management Tab */}
      {activeTab === "products" && (
        <div className="space-y-5">
          {/* Header Bar with Product Creation Button */}
          <div className="bg-white p-4 sm:p-5 rounded-3xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-black text-slate-900 text-sm sm:text-base flex items-center gap-2">
                <Utensils className="w-5 h-5 text-orange-500" />
                <span>قائمة منتجات وأسعار وعروض متجرك</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                يمكنك إضافة منتجاتك وتحديث أسعارها وكميات المخزون وتفعيل العروض الخاصة. تخضع المنتجات الجديدة لموافقة الإدارة قبل العرض.
              </p>
            </div>

            <button
              type="button"
              onClick={handleOpenAddProduct}
              className="py-2.5 px-4 bg-orange-500 hover:bg-orange-600 text-white font-black text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95 shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>إضافة صنف أو منتج جديد 🍽️</span>
            </button>
          </div>

          {/* Product Filter Sub-tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setProductFilter("all")}
              className={`py-2 px-3.5 rounded-xl font-black text-xs transition-all cursor-pointer whitespace-nowrap ${
                productFilter === "all"
                  ? "bg-slate-900 text-white shadow-xs"
                  : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
              }`}
            >
              كافة الأصناف ({storeProducts.length})
            </button>

            <button
              type="button"
              onClick={() => setProductFilter("approved")}
              className={`py-2 px-3.5 rounded-xl font-black text-xs transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                productFilter === "approved"
                  ? "bg-emerald-600 text-white shadow-xs"
                  : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>معتمدة ومعروضة للزبائن ({approvedStoreProducts.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setProductFilter("pending")}
              className={`py-2 px-3.5 rounded-xl font-black text-xs transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                productFilter === "pending"
                  ? "bg-amber-500 text-white shadow-xs"
                  : pendingStoreProducts.length > 0
                  ? "bg-amber-50 text-amber-800 border-2 border-amber-400 font-black animate-pulse"
                  : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>بانتظار موافقة الإدارة ({pendingStoreProducts.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setProductFilter("offers")}
              className={`py-2 px-3.5 rounded-xl font-black text-xs transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                productFilter === "offers"
                  ? "bg-red-600 text-white shadow-xs"
                  : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
              }`}
            >
              <Tag className="w-3.5 h-3.5" />
              <span>العروض والتخفيضات ({offersStoreProducts.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setProductFilter("hidden")}
              className={`py-2 px-3.5 rounded-xl font-black text-xs transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                productFilter === "hidden"
                  ? "bg-amber-600 text-white shadow-xs"
                  : hiddenStoreProducts.length > 0
                  ? "bg-amber-50 text-amber-900 border border-amber-300 hover:bg-amber-100 font-black"
                  : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
              }`}
            >
              <EyeOff className="w-3.5 h-3.5" />
              <span>المخفية لوجود إشكالية ({hiddenStoreProducts.length})</span>
            </button>
          </div>

          {/* Notice for Store Owner on approval policy */}
          {pendingStoreProducts.length > 0 && (
            <div className="bg-amber-50 border border-amber-300 rounded-2xl p-3.5 flex items-center gap-3 text-xs text-amber-900">
              <Info className="w-5 h-5 text-amber-600 shrink-0" />
              <div>
                <span className="font-black block">لديك ({pendingStoreProducts.length}) أصناف قيد مراجعة واعتماد الإدارة:</span>
                <span className="text-amber-800">
                  بمجرد مراجعتها من قبل المدير والموافقة عليها، ستظهر مباشرة لجميع أهالي القرية في قائمة متجرك.
                </span>
              </div>
            </div>
          )}

          {/* Products List Grid */}
          {displayedStoreProducts.length === 0 ? (
            <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-3">
              <Utensils className="w-12 h-12 text-slate-300 mx-auto" />
              <h4 className="font-black text-sm text-slate-700">لا توجد منتجات مسجلة في هذا القسم</h4>
              <p className="text-xs text-slate-400">انقر على زر "إضافة صنف أو منتج جديد" لبدء تجهيز قائمتك وعروضك.</p>
              <button
                type="button"
                onClick={handleOpenAddProduct}
                className="py-2.5 px-5 bg-orange-500 hover:bg-orange-600 text-white font-black text-xs rounded-xl shadow-md transition-all inline-flex items-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>إضافة أول صنف الآن 🍽️</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {displayedStoreProducts.map((prod) => {
                const isPending = prod.isApproved === false || prod.approvalStatus === "pending";
                const isRejected = prod.approvalStatus === "rejected";

                return (
                  <div
                    key={prod.id}
                    className={`bg-white rounded-3xl border p-4 shadow-xs space-y-3 flex flex-col justify-between transition-all ${
                      isPending
                        ? "border-amber-300 bg-amber-50/15"
                        : isRejected
                        ? "border-red-300 bg-red-50/15 opacity-75"
                        : "border-slate-200 hover:border-orange-300"
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="relative rounded-2xl overflow-hidden aspect-video bg-slate-100">
                        <img
                          src={prod.image}
                          alt={prod.name}
                          className="w-full h-full object-cover"
                        />

                        {/* Approval, Hidden, and Offer Status Badges */}
                        {prod.isHidden ? (
                          <span className="absolute top-2 right-2 bg-amber-600 text-white text-[10px] font-black px-2.5 py-0.5 rounded-full shadow-md flex items-center gap-1 border border-amber-400">
                            <EyeOff className="w-3 h-3" />
                            <span>مخفي لوجود إشكالية 🙈</span>
                          </span>
                        ) : isPending ? (
                          <span className="absolute top-2 right-2 bg-amber-500 text-white text-[10px] font-black px-2.5 py-0.5 rounded-full shadow-md flex items-center gap-1 animate-pulse">
                            <Clock className="w-3 h-3" />
                            <span>بانتظار موافقة الإدارة ⏳</span>
                          </span>
                        ) : isRejected ? (
                          <span className="absolute top-2 right-2 bg-red-600 text-white text-[10px] font-black px-2.5 py-0.5 rounded-full shadow-md">
                            مرفوض ✕
                          </span>
                        ) : (() => {
                          const eff = getEffectiveProductPricing(prod, currentStore);
                          if (eff.hasDiscount && eff.badgeLabel) {
                            return (
                              <span className="absolute top-2 right-2 bg-red-600 text-white text-[10px] font-black px-2.5 py-0.5 rounded-full shadow-md flex items-center gap-1">
                                <Tag className="w-3 h-3" />
                                <span>{eff.badgeLabel}</span>
                              </span>
                            );
                          }
                          if (prod.isOffer) {
                            return (
                              <span className="absolute top-2 right-2 bg-red-600 text-white text-[10px] font-black px-2.5 py-0.5 rounded-full shadow-md flex items-center gap-1">
                                <Tag className="w-3 h-3" />
                                <span>{prod.offerLabel || "عرض خاص 🔥"}</span>
                              </span>
                            );
                          }
                          return (
                            <span className="absolute top-2 right-2 bg-emerald-600 text-white text-[10px] font-black px-2 py-0.5 rounded-full shadow-md flex items-center gap-1">
                              <Check className="w-3 h-3" />
                              <span>معتمد وظاهر للزبائن ✓</span>
                            </span>
                          );
                        })()}

                        {/* Stock badge */}
                        {prod.stock !== undefined && (
                          <span className="absolute bottom-2 left-2 bg-slate-900/80 backdrop-blur-xs text-white text-[10px] font-bold px-2 py-0.5 rounded-lg">
                            المتوفر: {prod.stock} {prod.unit || "قطعة"}
                          </span>
                        )}
                      </div>

                      {(() => {
                        const eff = getEffectiveProductPricing(prod, currentStore);
                        return (
                          <div className="flex items-start justify-between gap-2">
                            <h4 className="font-black text-slate-900 text-sm">{prod.name}</h4>
                            <div className="text-left shrink-0">
                              <span className={`font-black text-sm font-mono ${eff.hasDiscount ? "text-red-600" : "text-orange-600"}`}>
                                {eff.finalPrice.toLocaleString()} {currency}
                              </span>
                              {eff.hasDiscount && eff.originalPrice && (
                                <span className="block text-[10px] text-slate-400 line-through font-mono">
                                  {eff.originalPrice.toLocaleString()} {currency}
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })()}

                      <p className="text-xs text-slate-400 line-clamp-2">{prod.description || "لا يوجد وصف"}</p>

                      {/* Rejection message if rejected */}
                      {isRejected && prod.rejectionReason && (
                        <div className="p-2 bg-red-50 rounded-xl border border-red-200 text-[11px] text-red-700 font-bold">
                          سبب الرفض: {prod.rejectionReason}
                        </div>
                      )}

                      {/* Sizes and Additions preview badges */}
                      {(prod.sizes || prod.additions || prod.unit) && (
                        <div className="flex items-center gap-1.5 flex-wrap text-[10px] font-bold text-slate-500 pt-1">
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

                      {/* Hidden Product Alert Banner */}
                      {prod.isHidden && (
                        <div className="p-2.5 bg-amber-50 rounded-xl border border-amber-300 text-[11px] text-amber-900 font-bold flex items-center justify-between gap-2">
                          <span className="flex items-center gap-1.5">
                            <EyeOff className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                            <span>الصنف مخفي عن الزبائن لوجود إشكالية.</span>
                          </span>
                          <button
                            type="button"
                            onClick={(e) => handleToggleHideProduct(prod, e)}
                            className="py-1 px-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-[10px] font-black cursor-pointer whitespace-nowrap shadow-2xs"
                          >
                            إظهار للزبائن 👁️
                          </button>
                        </div>
                      )}

                      {/* Stock & Sales Synchronization Bar */}
                      <div className="flex items-center justify-between text-[11px] font-bold p-2 bg-slate-50 rounded-xl border border-slate-200/80">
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
                          className="text-[10px] text-orange-600 hover:text-orange-700 bg-white border border-orange-200 px-2 py-1 rounded-lg font-black transition-all shadow-2xs hover:bg-orange-50 cursor-pointer"
                        >
                          + تجديد الكمية
                        </button>
                      </div>
                    </div>

                    {/* Product Action Buttons */}
                    <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleOpenEditProduct(prod)}
                          className="py-1.5 px-2.5 bg-orange-50 hover:bg-orange-100 text-orange-600 font-black text-xs rounded-xl transition-all flex items-center gap-1 cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>تعديل</span>
                        </button>

                        <button
                          type="button"
                          onClick={(e) => handleToggleHideProduct(prod, e)}
                          className={`py-1.5 px-2.5 rounded-xl font-black text-xs transition-all flex items-center gap-1 cursor-pointer ${
                            prod.isHidden
                              ? "bg-amber-100 text-amber-900 hover:bg-amber-200 border border-amber-300"
                              : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                          }`}
                          title={prod.isHidden ? "الصنف مخفي حالياً - انقر لإظهاره للزبائن بعد تصحيح الإشكالية" : "إخفاء الصنف مؤقتاً عن الزبائن لوجود إشكالية"}
                        >
                          {prod.isHidden ? (
                            <>
                              <Eye className="w-3.5 h-3.5 text-amber-800" />
                              <span>إظهار</span>
                            </>
                          ) : (
                            <>
                              <EyeOff className="w-3.5 h-3.5 text-slate-600" />
                              <span>إخفاء</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            if (confirm(`هل أنت متأكد من حذف صنف "${prod.name}" من متجرك؟`)) {
                              onDeleteProduct(prod.id);
                            }
                          }}
                          className="p-1.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl transition-all cursor-pointer"
                          title="حذف الصنف"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Quick stock status interactive 1-click toggle */}
                      {(() => {
                        const isOutOfStock = prod.isAvailable === false || prod.inStock === false || (prod.stock !== undefined && prod.stock <= 0);
                        return (
                          <button
                            type="button"
                            onClick={() => {
                              const nextAvailability = isOutOfStock;
                              onUpdateProduct({
                                ...prod,
                                isAvailable: nextAvailability,
                                inStock: nextAvailability,
                                stock: nextAvailability ? (prod.stock && prod.stock > 0 ? prod.stock : 50) : 0
                              });
                            }}
                            className={`px-2.5 py-1 rounded-xl font-black text-[11px] transition-all cursor-pointer flex items-center gap-1.5 active:scale-95 shadow-xs border ${
                              isOutOfStock
                                ? "bg-red-50 hover:bg-red-100 text-red-700 border-red-200"
                                : "bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-200"
                            }`}
                            title="انقر لتغيير حالة التوفر الفوري للمنتج"
                          >
                            <span className={`w-2 h-2 rounded-full ${isOutOfStock ? "bg-red-500" : "bg-emerald-500 animate-pulse"}`} />
                            <span>{isOutOfStock ? "نفذت الكمية ❌" : "متوفر للطلب ✅"}</span>
                          </button>
                        );
                      })()}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Ticker Announcement Management Tab */}
      {activeTab === "ticker" && (
        <div className="space-y-5">
          {/* Header Card */}
          <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="p-2 rounded-xl bg-orange-100 text-orange-600">
                    <Megaphone className="w-5 h-5" />
                  </span>
                  <h3 className="font-black text-slate-900 text-base">
                    رسالة شريط العروض الإخباري لمتجرك
                  </h3>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed max-w-2xl">
                  تظهر هذه الرسالة لجميع أهالي القرية والزبائن في الشريط الإخباري المتحرك أعلى الصفحة الرئيسية، مثل: ترقبوا العروض يوم كذا أو ترقبوا العرض الكبير يوم الخميس أو أي صيغة تختارها.
                </p>
              </div>

              {currentStore.tickerAnnouncement ? (
                <span className="px-3 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full text-xs font-black shrink-0 flex items-center gap-1.5 self-start">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                  <span>معروض حالياً بالشريط 🟢</span>
                </span>
              ) : (
                <span className="px-3 py-1 bg-slate-100 text-slate-600 border border-slate-200 rounded-full text-xs font-black shrink-0 self-start">
                  غير مفعل حالياً ⚪
                </span>
              )}
            </div>

            {/* Live Preview Box */}
            <div className="bg-slate-950 text-white p-4 rounded-2xl border border-slate-800 space-y-2">
              <div className="flex items-center justify-between text-[11px] text-slate-400 font-bold border-b border-slate-800 pb-2">
                <span>معاينة حية لشكل رسالتك في شريط الأخبار:</span>
                <span className="text-orange-400">شريط عروض التطبيق ⚡</span>
              </div>
              <div className="flex items-center gap-2 py-1 overflow-hidden">
                <span className="bg-orange-500/20 text-orange-400 border border-orange-500/30 px-2 py-0.5 rounded-lg text-xs font-black shrink-0">
                  {currentStore.name}
                </span>
                {normalizeDiscountPercent(tickerDiscountPercent) > 0 && (
                  <span className="bg-red-600 text-white px-2 py-0.5 rounded-md text-[10px] font-black shrink-0">
                    خصم {normalizeDiscountPercent(tickerDiscountPercent)}%
                  </span>
                )}
                <span className="text-xs font-bold text-slate-200 truncate">
                  {tickerMessage.trim() || currentStore.tickerAnnouncement || "اكتب نص الإعلان الخاص بمتجرك ليظهر هنا في شريط الأخبار المتحرك..."}
                </span>
              </div>
            </div>

            {/* Store-wide Discount Percentage Control */}
            <div className="bg-orange-50/70 border border-orange-200 rounded-2xl p-4 space-y-2.5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <label className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                  <Tag className="w-4 h-4 text-red-600" />
                  <span>نسبة الخصم التلقائي على جميع منتجات متجرك:</span>
                </label>
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    min={0}
                    max={99}
                    value={tickerDiscountPercent}
                    onChange={(e) => {
                      setTickerDiscountPercent(e.target.value);
                      setTickerDiscountTouched(true);
                    }}
                    placeholder="0"
                    className="w-20 py-1.5 px-2.5 bg-white border border-slate-300 rounded-xl text-xs font-black text-center text-slate-900 focus:outline-hidden focus:border-orange-500"
                  />
                  <span className="text-xs font-black text-slate-700">%</span>
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[0, 10, 15, 20, 25, 30, 50].map((val) => {
                  const active = normalizeDiscountPercent(tickerDiscountPercent) === val;
                  return (
                    <button
                      key={val}
                      type="button"
                      onClick={() => {
                        setTickerDiscountPercent(val > 0 ? String(val) : "");
                        setTickerDiscountTouched(true);
                        if (val > 0 && !tickerMessage.trim()) {
                          setTickerMessage(`خصم خاص ${val}% على جميع منتجات المتجر! 🔥`);
                        }
                      }}
                      className={`text-[11px] font-black py-1 px-3 rounded-xl border transition-all cursor-pointer ${
                        active
                          ? val === 0
                            ? "bg-slate-800 text-white border-slate-800"
                            : "bg-red-600 text-white border-red-600 shadow-xs"
                          : "bg-white hover:bg-orange-100 text-slate-700 border-slate-200"
                      }`}
                    >
                      {val === 0 ? "بدون خصم" : `${val}%`}
                    </button>
                  );
                })}
              </div>
              <p className="text-[11px] font-bold text-slate-600">
                عند تفعيل نسبة الخصم يظهر للزبائن على كل منتج في متجرك السعر قبل الخصم مشطوباً والسعر بعد الخصم تلقائياً، ويتم تطبيقه في السلة والطلبات.
              </p>
            </div>

            {/* Input & Action Section */}
            <div className="space-y-3 pt-2">
              <label className="block text-xs font-black text-slate-800">
                نص رسالة العرض أو الإعلان الترويجي لمتجرك:
              </label>
              <div className="relative">
                <textarea
                  value={tickerMessage}
                  onChange={(e) => {
                    const nextVal = e.target.value;
                    setTickerMessage(nextVal);
                    if (!tickerDiscountTouched) {
                      const detected = extractDiscountPercentFromText(nextVal);
                      setTickerDiscountPercent(detected > 0 ? String(detected) : "");
                    }
                  }}
                  placeholder="مثال: ترقبوا العرض الكبير يوم الخميس: اشتري وجبة عائلية واحصل على الثانية مجاناً!"
                  rows={3}
                  maxLength={180}
                  className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold focus:bg-white focus:outline-hidden focus:border-orange-500 transition-all text-slate-800 leading-relaxed"
                />
                <span className="absolute bottom-2.5 left-3 text-[10px] text-slate-400 font-mono">
                  {tickerMessage.length}/180
                </span>
              </div>

              {/* Quick Preset Suggestions */}
              <div className="space-y-1.5">
                <span className="text-[11px] font-bold text-slate-500 block">
                  أو اختر نموذجاً سريعاً بنقرة واحدة:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    "ترقبوا العرض الكبير يوم الخميس على كافة الأصناف المميزة! 🔥",
                    "ترقبوا العروض والتخفيضات الكبرى نهاية الأسبوع! 💥",
                    "ترقبوا وصول تشكيلة جديدة ومميزة بأسعار خاصة قريباً! ✨",
                    "اشتري 2 واحصل على الثالثة مجاناً لفترة محدودة! 🏷️",
                    "خصم خاص 20% لجميع زبائن التطبيق طيلة يوم الجمعة! 🎁"
                  ].map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setTickerMessage(preset);
                        const detected = extractDiscountPercentFromText(preset);
                        if (detected > 0) {
                          setTickerDiscountPercent(String(detected));
                          setTickerDiscountTouched(true);
                        }
                      }}
                      className="text-[11px] py-1.5 px-3 bg-slate-100 hover:bg-orange-50 hover:text-orange-700 hover:border-orange-200 border border-slate-200 rounded-xl transition-all cursor-pointer font-bold text-slate-700"
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => handleSaveTickerMessage()}
                  className="py-3 px-6 bg-orange-500 hover:bg-orange-600 active:scale-95 text-white font-black text-xs rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer"
                >
                  <Megaphone className="w-4 h-4" />
                  <span>حفظ وتحديث العرض والخصم فوراً 💾</span>
                </button>

                {(currentStore.tickerAnnouncement || getStoreDiscountPercent(currentStore) > 0) && (
                  <button
                    type="button"
                    onClick={() => {
                      if (confirm("هل ترغب بإلغاء العرض والخصم وإعادة الأسعار لوضعها الطبيعي؟")) {
                        handleSaveTickerMessage("", 0);
                      }
                    }}
                    className="py-3 px-4 bg-slate-100 hover:bg-red-50 hover:text-red-600 text-slate-600 font-black text-xs rounded-xl transition-all cursor-pointer"
                  >
                    إلغاء العرض والخصم
                  </button>
                )}

                {tickerSavedSuccess && (
                  <span className="text-xs font-black text-emerald-600 flex items-center gap-1 animate-scale-in">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>تم حفظ العرض والخصم بنجاح! يظهر الآن لجميع الزبائن.</span>
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Product Modal for Store Owner */}
      {showProductModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-start sm:items-center justify-center p-3 sm:p-4 overflow-y-auto pt-6 sm:pt-4 pb-48 sm:pb-6">
          <div className="bg-white rounded-3xl p-5 sm:p-7 max-w-xl w-full border border-slate-200 shadow-2xl space-y-4 text-right my-auto" dir="rtl">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-black text-slate-800 flex items-center gap-2 text-sm sm:text-base">
                <span className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${storeProfile.stripIconBgClass}`}>
                  <StoreProfileIcon profileId={storeProfile.id} className="w-4 h-4" />
                </span>
                <span>
                  {editingProduct ? storeProfile.form.modalEditTitle : storeProfile.form.modalAddTitle}
                </span>
              </h3>
              <button 
                type="button"
                onClick={() => setShowProductModal(false)}
                className="text-slate-400 hover:text-slate-600 text-lg font-bold p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Notice to store owner */}
            {!editingProduct && (
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3 text-xs text-amber-900 flex items-start gap-2.5">
                <Sparkles className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  <strong>ملاحظة هامة:</strong> عند حفظ هذا المنتج الجديد، سيتم إرساله مباشرة إلى إدارة التطبيق لمراجعته والموافقة عليه قبل ظهوره للزبائن في قائمة المتجر.
                </p>
              </div>
            )}

            <form onSubmit={handleSaveProduct} className="space-y-3.5 text-xs text-slate-700">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1 text-slate-700">
                    {storeProfile.form.nameLabel}
                  </label>
                  <input
                    type="text"
                    required
                    value={productName}
                    onChange={(e) => setProductName(e.target.value)}
                    placeholder={storeProfile.form.namePlaceholder}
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
                    value={productPrice}
                    onChange={(e) => {
                      setProductPrice(e.target.value);
                      setOfferPriceError("");
                    }}
                    placeholder={isOffer ? "أدخل سعر العرض الأقل بعد الخصم" : "25000"}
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
                  <label className="block font-bold mb-1 text-slate-700">
                    {storeProfile.form.unitLabel}
                  </label>
                  <select
                    value={productUnit}
                    onChange={(e) => setProductUnit(e.target.value)}
                    className="w-full py-2.5 px-3 bg-slate-50 border border-slate-200 rounded-xl font-bold focus:outline-hidden focus:border-orange-500 text-xs"
                  >
                    {!storeProfile.units.includes(productUnit) && productUnit && (
                      <option value={productUnit}>{productUnit}</option>
                    )}
                    {storeProfile.units.map((u) => (
                      <option key={u} value={u}>{u}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold mb-1 text-slate-700">
                    {storeProfile.form.stockLabel}
                  </label>
                  <input
                    type="number"
                    value={productStock}
                    onChange={(e) => setProductStock(e.target.value)}
                    placeholder="الكمية المتوفرة (50)"
                    className="w-full py-2.5 px-3 bg-slate-50 border border-slate-200 rounded-xl font-bold focus:outline-hidden focus:border-orange-500 text-xs"
                  />
                </div>

                <div>
                  <label className="block font-bold mb-1 text-slate-700">التصنيف:</label>
                  <select
                    value={productCategory}
                    onChange={(e) => setProductCategory(e.target.value)}
                    className="w-full py-2.5 px-3 bg-slate-50 border border-slate-200 rounded-xl font-bold focus:outline-hidden focus:border-orange-500 text-xs"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Product Image Uploader */}
              <ImageUploader
                value={productImage}
                onChange={(val) => setProductImage(val)}
                label={storeProfile.form.imageLabel}
                helperText={storeProfile.form.imageHelperText}
                aspectRatio="wide"
                presets={storeProfile.imagePresets}
              />

              <div>
                <label className="block font-bold mb-1 text-slate-700">
                  {storeProfile.form.descLabel}
                </label>
                <textarea
                  rows={2}
                  value={productDescription}
                  onChange={(e) => setProductDescription(e.target.value)}
                  placeholder={storeProfile.form.descPlaceholder}
                  className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:border-orange-500"
                />
              </div>

              {/* Special Offer / Discount Toggle */}
              <div className={`p-3.5 rounded-2xl border space-y-2.5 ${isOffer ? "bg-red-50/60 border-red-300" : "bg-orange-50/50 border-orange-200"}`}>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isOffer}
                    onChange={(e) => handleToggleOfferCheckbox(e.target.checked)}
                    className="w-4 h-4 text-red-600 rounded"
                  />
                  <span className="font-black text-orange-950">تفعيل كعرض خاص أو تخفيض مميز 🏷️</span>
                </label>

                {isOffer && (() => {
                  const pNum = parseFloat(productPrice);
                  const oNum = parseFloat(originalPrice);
                  const isValidPair = !isNaN(pNum) && !isNaN(oNum) && pNum > 0 && oNum > pNum;
                  const isReversed = !isNaN(pNum) && !isNaN(oNum) && pNum > 0 && oNum > 0 && oNum <= pNum;
                  const calcPct = isValidPair ? Math.max(1, Math.min(99, Math.round(((oNum - pNum) / oNum) * 100))) : 0;

                  return (
                    <div className="space-y-2.5 pt-1">
                      <p className="text-[11px] font-bold text-slate-700 leading-relaxed">
                        ضع <strong className="text-red-700">سعر العرض (الأقل)</strong> في مربع السعر الرئيسي بالأعلى، واكتب <strong className="text-slate-900">السعر الأساسي قبل العرض</strong> هنا ليظهر للزبون السعر قبل وبعد الخصم.
                      </p>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-black text-slate-800 mb-1">
                            السعر الأساسي قبل العرض ({currency}): *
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
                            placeholder="مثال: 30000"
                            className="w-full py-2 px-3 bg-white border border-slate-300 rounded-xl font-bold focus:outline-hidden focus:border-red-500"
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
                            placeholder={calcPct > 0 ? `خصم ${calcPct}%` : "خصم 20%، عرض اليوم..."}
                            className="w-full py-2 px-3 bg-white border border-slate-300 rounded-xl font-bold focus:outline-hidden focus:border-red-500"
                          />
                        </div>
                      </div>

                      {isValidPair && (
                        <div className="bg-white border border-emerald-200 rounded-xl p-2.5 flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold text-emerald-800">
                            هكذا سيظهر للزبون:
                          </span>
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
                        <div className="bg-amber-50 border border-amber-300 rounded-xl p-2.5 flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold text-amber-900">
                            سعر العرض يجب أن يكون أقل من السعر قبل العرض!
                          </span>
                          <button
                            type="button"
                            onClick={handleSwapOfferPrices}
                            className="shrink-0 flex items-center gap-1 bg-amber-600 hover:bg-amber-700 text-white text-[10px] font-black px-2.5 py-1.5 rounded-lg cursor-pointer"
                          >
                            <ArrowLeftRight className="w-3 h-3" />
                            <span>تبديل السعرين</span>
                          </button>
                        </div>
                      )}

                      {offerPriceError && (
                        <p className="text-[11px] font-black text-red-700 bg-red-100 border border-red-300 rounded-xl px-3 py-2">
                          {offerPriceError}
                        </p>
                      )}
                    </div>
                  );
                })()}
              </div>

              {/* Product Visibility / Hide Option for Store Owner */}
              <div className="bg-amber-50/70 p-3.5 rounded-2xl border border-amber-200/80 space-y-1">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={productIsHidden}
                    onChange={(e) => setProductIsHidden(e.target.checked)}
                    className="w-4 h-4 text-amber-600 rounded"
                  />
                  <span className="font-black text-amber-950 flex items-center gap-1.5">
                    <EyeOff className="w-4 h-4 text-amber-700" />
                    <span>إخفاء هذا الصنف مؤقتاً عن الزبائن (لوجود خطأ أو إشكالية)</span>
                  </span>
                </label>
                <p className="text-[11px] text-amber-800 pr-6">
                  عند تحديد هذا الخيار، لن يظهر المنتج في قائمة المتجر للزبائن حتى تقوم بإلغاء التحديد بعد تصحيح الخطأ.
                </p>
              </div>

              {/* Activity-Tailored Sizes / Weights / Capacities / Service Options */}
              <div className={`p-3 rounded-2xl border space-y-2 ${storeProfile.form.panelClass}`}>
                <h4 className="font-black text-slate-800 flex items-center gap-1.5">
                  <StoreProfileIcon profileId={storeProfile.id} className="w-4 h-4 text-slate-700" />
                  <span>{storeProfile.form.optionsLabel}</span>
                </h4>
                {storeProfile.form.optionsSuggestions.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {storeProfile.form.optionsSuggestions.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          if (!sizes.some((s) => s.name === opt)) {
                            const suggestedPrice = getSuggestedOptionPrice(opt, Number(productPrice) || 0);
                            setSizes([...sizes, { name: opt, price: suggestedPrice }]);
                          }
                        }}
                        className={`text-[10px] font-bold px-2 py-1 border rounded-lg cursor-pointer transition-all ${storeProfile.form.chipClass}`}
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
                    placeholder={storeProfile.form.optionNamePlaceholder}
                    className="flex-1 py-1.5 px-3 bg-white border rounded-xl"
                  />
                  <input
                    type="number"
                    value={sizePrice}
                    onChange={(e) => setSizePrice(e.target.value)}
                    placeholder={storeProfile.form.optionPricePlaceholder}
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
              <div className={`p-3 rounded-2xl border space-y-2 ${storeProfile.form.panelClass}`}>
                <h4 className="font-black text-slate-800">{storeProfile.form.additionsLabel}</h4>
                {storeProfile.form.additionsSuggestions.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {storeProfile.form.additionsSuggestions.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          if (!additions.some((a) => a.name === opt)) {
                            setAdditions([...additions, { name: opt, price: 0 }]);
                          }
                        }}
                        className={`text-[10px] font-bold px-2 py-1 border rounded-lg cursor-pointer transition-all ${storeProfile.form.chipClass}`}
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
                    placeholder={storeProfile.form.additionNamePlaceholder}
                    className="flex-1 py-1.5 px-3 bg-white border rounded-xl"
                  />
                  <input
                    type="number"
                    value={additionPrice}
                    onChange={(e) => setAdditionPrice(e.target.value)}
                    placeholder={storeProfile.form.additionPricePlaceholder}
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
                  {editingProduct ? "حفظ تعديلات الصنف ✓" : "إرسال الصنف للمراجعة والاعتماد 📤"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowProductModal(false)}
                  className="py-3 px-5 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs rounded-xl transition-all cursor-pointer"
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Prescription Image Zoom Modal */}
      {zoomedImage && (
        <div 
          onClick={() => setZoomedImage(null)}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 cursor-zoom-out"
          dir="rtl"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-3xl w-full max-h-[90vh] bg-slate-950 rounded-3xl p-3 flex flex-col items-center justify-center shadow-2xl border border-slate-800 cursor-default"
          >
            <button
              type="button"
              onClick={() => setZoomedImage(null)}
              className="absolute top-4 left-4 z-10 w-9 h-9 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center font-bold cursor-pointer transition-all active:scale-95"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="w-full flex items-center justify-between px-3 py-2 text-white border-b border-slate-800 mb-2">
              <span className="font-black text-xs sm:text-sm flex items-center gap-1.5">
                <Pill className="w-4 h-4 text-emerald-400" />
                <span>معاينة صورة الراشيتة الطبية المكبرة</span>
              </span>
              <span className="text-[11px] text-slate-400">انقر خارج الإطار للإغلاق</span>
            </div>
            <div className="w-full overflow-auto flex items-center justify-center max-h-[75vh]">
              <img
                src={zoomedImage}
                alt="راشيتة أدوية مكبرة"
                className="max-w-full max-h-[75vh] object-contain rounded-xl"
              />
            </div>
          </div>
        </div>
      )}
      {/* Modal for Changing Store Image from Studio / Gallery */}
      {showStoreImageModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4" dir="rtl">
          <div className="bg-white rounded-3xl p-5 sm:p-6 max-w-md w-full border border-slate-200 shadow-2xl space-y-4 text-right my-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-2xl bg-orange-100 flex items-center justify-center text-orange-600 font-black text-lg">
                  🏪
                </div>
                <div>
                  <h3 className="font-black text-sm sm:text-base text-slate-900">
                    تغيير صورة المتجر من الاستديو
                  </h3>
                  <p className="text-[11px] text-slate-400 font-medium">
                    متجر: {currentStore.name}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowStoreImageModal(false)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 font-bold flex items-center justify-center cursor-pointer transition-all"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              <p className="text-xs text-slate-600 font-medium leading-relaxed">
                اختر صورة جديدة لشعار أو واجهة متجرك <strong>"{currentStore.name}"</strong> من استديو جهازك أو التقط صورة بالكاميرا. ستظهر هذه الصورة للزبائن في قائمة المتاجر وصفحة المتجر.
              </p>

              <ImageUploader
                value={tempStoreImage}
                onChange={setTempStoreImage}
                label="صورة واجهة وشعار المتجر"
                helperText="يمكنك التقاط صورة أو رفعها مباشرة من استوديو الهاتف أو الحاسوب"
                aspectRatio="wide"
              />

              <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={handleSaveStoreImage}
                  disabled={!tempStoreImage}
                  className="flex-1 py-3 px-4 bg-orange-600 hover:bg-orange-700 disabled:opacity-50 text-white rounded-xl text-xs sm:text-sm font-black shadow-md cursor-pointer transition-all active:scale-95 flex items-center justify-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>حفظ صورة المتجر الجديدة وتطبيقها ✅</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowStoreImageModal(false)}
                  className="py-3 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold cursor-pointer transition-all"
                >
                  إلغاء
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Universal Bottom Navigation for Store Owner */}
      <BottomNavigation
        userRole="store_owner"
        activeTab={activeTab}
        onNavigateHome={() => setActiveTab("orders")}
        onSelectRoleTab={(tab) => setActiveTab(tab as any)}
        onOpenAccount={() => setShowAccountModal(true)}
        activeOrdersCount={storeOrders.filter(
          (o) => o.status === "pending" || o.status === "accepted" || o.status === "preparing"
        ).length}
        userName={userProfile.name}
        userAvatar={userProfile.avatar}
      />

      {/* Account Settings Modal */}
      {showAccountModal && (
        <AccountSettingsModal
          isOpen={showAccountModal}
          onClose={() => setShowAccountModal(false)}
          userRole="store_owner"
          userProfile={userProfile}
          currentStore={currentStore}
          onUpdateProfile={handleProfileUpdate}
          onLogout={onLogout}
          onDeleteAccount={onDeleteAccount}
        />
      )}

      {/* Android Sound Troubleshooting Modal */}
      <AndroidSoundHelpModal
        isOpen={showAndroidHelp}
        onClose={() => setShowAndroidHelp(false)}
      />
    </div>
  );
};
