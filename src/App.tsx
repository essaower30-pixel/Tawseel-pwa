import React, { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  ShoppingBag,
  ShoppingCart,
  Store as StoreIcon,
  Search,
  MapPin,
  Sparkles,
  ArrowLeft,
  LogOut,
  Star,
  Clock,
  Send,
  Flame,
  ShieldCheck,
  Bike,
  LogIn,
  Utensils,
  Pill,
  Leaf,
  CakeSlice,
  Stethoscope,
  Wrench,
  Car,
  QrCode,
  Share2,
  Copy,
  Check,
  Tag,
  MessageSquare,
  AlertTriangle,
  Lock,
  Plus,
  Minus,
  Compass,
  Smartphone,
  Phone,
  Archive,
  Volume2,
  VolumeX,
  Bell,
  CheckCircle2,
  User,
  Bot,
  WifiOff,
  RefreshCw,
  Download,
  Fuel
} from "lucide-react";
import { CartItem, Category, Craftsman, Doctor, DriverMember, DriverService, MapNode, Order, Product, Store, StoreAddition, StoreSize, UserProfile, StoreBroadcast, StoreReview, Coupon } from "./types";
import { initialCategories, initialMapNodes, initialProducts, initialStores, initialStoreBroadcasts, initialStoreReviews } from "./data/initialData";
import { initialDrivers, initialDoctors, initialCraftsmen, initialDriverServices, initialOrders, initialCoupons, initialStaff } from "./data/adminInitialData";
import { AuthModal } from "./components/AuthModal";
import { StoreDetails } from "./components/StoreDetails";
import { CartCheckout } from "./components/CartCheckout";
import { OrderTracker } from "./components/OrderTracker";
import { CustomerOrdersArchiveModal } from "./components/CustomerOrdersArchiveModal";
import { DoctorsDirectoryModal } from "./components/DoctorsDirectoryModal";
import { CraftsmenDirectoryModal } from "./components/CraftsmenDirectoryModal";
import { DriverIDCard } from "./components/DriverIDCard";
import { DriverServicesDirectoryModal } from "./components/DriverServicesDirectoryModal";
import { ContactActions } from "./components/ContactActions";
import { InstallPromptModal } from "./components/InstallPromptModal";
import { CustomStoreOrderModal } from "./components/CustomStoreOrderModal";
import { BottomNavigation } from "./components/BottomNavigation";
import { StoreNewsTicker } from "./components/StoreNewsTicker";
import { AccountSettingsModal } from "./components/AccountSettingsModal";
import { FloatingPortalReturnButton } from "./components/FloatingPortalReturnButton";
import { ToastNotification, ToastItem } from "./components/ToastNotification";
import { OfflineBanner, useOnlineStatus } from "./components/OfflineBanner";
import { NotificationPermissionBanner } from "./components/NotificationPermissionBanner";
import { ManagerSecretAuthModal } from "./components/ManagerSecretAuthModal";
import { PullToRefresh } from "./components/PullToRefresh";
import { InAppRefreshModal } from "./components/InAppRefreshModal";

import {
  subscribeToPushNotifications,
  isPushSupported,
  sendTestPushNotification
} from "./utils/pushManager";
import { openWhatsApp } from "./utils/whatsapp";
import { matchesArabicSearch } from "./utils/arabicSearch";
import {
  playOrderAlertSound,
  isSoundEnabled,
  setSoundEnabled,
  showSystemNotification,
  requestNotificationPermission,
  triggerTestNotification,
  getOrderBroadcastChannel,
  broadcastNewOrder,
  broadcastOrderForwardedToStore,
  getSoundType,
  setSoundType,
  triggerOrderVibration,
  flashTabTitle,
  SoundType,
  shouldDeliverNotification,
  markNotificationDelivered,
  clearAppBadgeCount,
  setAppBadgeCount,
  clearAllSystemNotifications
} from "./utils/soundNotifications";
import { initHistoryProtection, handleAppBackButton } from "./utils/historyManager";
import { 
  getLatestUpdate, 
  hasPendingUpdate, 
  acknowledgeUpdate, 
  subscribeToUpdates, 
  AppUpdateInfo 
} from "./utils/updateManager";
import { AppUpdateModal } from "./components/AppUpdateModal";
import { ErrorBoundary } from "./components/ErrorBoundary";
import {
  ensureInitialStoresPreserved,
  ensureInitialProductsPreserved,
  ensureInitialDriversPreserved,
  fetchServerSync,
  registerStoreOnServer,
  approveStoreOnServer,
  updateStoreOnServer,
  deleteStoreOnServer,
  saveOrderOnServer,
  updateOrderOnServer,
  saveProductOnServer,
  updateProductOnServer,
  deleteProductOnServer,
  saveDriverOnServer,
  updateDriverOnServer,
  deleteDriverOnServer,
  saveDriverServiceOnServer,
  deleteDriverServiceOnServer,
  saveCategoryOnServer,
  reorderCategoriesOnServer,
  deleteCategoryOnServer,
  deleteCustomerOnServer,
  cleanSlateOnServer,
  restoreDefaultsOnServer,
  saveSystemStatusOnServer,
  fetchSystemStatusFromServer
} from "./utils/apiSync";
import {
  seedInitialFirestoreData,
  subscribeToOrders,
  subscribeToStores,
  subscribeToProducts,
  subscribeToDrivers,
  subscribeToReviews,
  subscribeToBroadcasts,
  saveOrderToFirestore,
  updateOrderStatusInFirestore,
  saveStoreToFirestore,
  deleteStoreFromFirestore,
  saveProductToFirestore,
  deleteProductFromFirestore,
  saveDriverToFirestore,
  deleteDriverFromFirestore,
  deleteCustomerFromFirestore,
  saveCategoryToFirestore,
  syncCategoriesToFirestore,
  subscribeToCategories,
  deleteCategoryFromFirestore,
  saveReviewToFirestore,
  saveBroadcastToFirestore,
  cleanSlateFirestore,
  reseedFirestoreDemoData,
  saveEmergencyRushToFirestore,
  subscribeToEmergencyRush,
  subscribeToSystemStatus,
  saveAppSettingsToFirestore,
  syncOrderStatusRealtime,
  subscribeToCraftsmen,
  subscribeToDriverServices,
  saveDriverServiceToFirestore,
  deleteDriverServiceFromFirestore,
  saveStaffToFirestore
} from "./services/firebaseService";
import { testFirestoreConnection } from "./firebase";
import { CategoryIcon } from "./components/CategoryIcon";
import { getAppUrl, getShareTemplates } from "./utils/appUrl";
import { getCartItemPricing, getEffectiveProductPricing, getStoreDiscountPercent } from "./utils/pricing";

export { getAppUrl };

const Dashboard = React.lazy(() => import("./components/Dashboards").then((m) => ({ default: m.Dashboard })));
const DriverPortal = React.lazy(() => import("./components/DriverPortal").then((m) => ({ default: m.DriverPortal })));
const StoreOwnerPortal = React.lazy(() => import("./components/StoreOwnerPortal").then((m) => ({ default: m.StoreOwnerPortal })));

// Pre-warm lazy components in the background so they are instantly ready offline
if (typeof window !== "undefined") {
  window.addEventListener("load", () => {
    setTimeout(() => {
      import("./components/Dashboards").catch(() => {});
      import("./components/DriverPortal").catch(() => {});
      import("./components/StoreOwnerPortal").catch(() => {});
    }, 2000);
  });
}

const cleanPhone = (p?: string) => {
  if (!p) return "";
  let s = String(p).trim();
  s = s.replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d).toString());
  s = s.replace(/[^0-9]/g, "");
  if (s.startsWith("00963")) s = "0" + s.slice(5);
  else if (s.startsWith("963")) s = "0" + s.slice(3);
  if (s.length === 9 && s.startsWith("9")) s = "0" + s;
  return s;
};

export const normalizeArabic = (text?: string): string => {
  if (!text) return "";
  return String(text)
    .trim()
    .toLowerCase()
    .replace(/[أإآٱ]/g, "ا")
    .replace(/[ة]/g, "ه")
    .replace(/[ى]/g, "ي")
    .replace(/[\u064B-\u065F\u0670]/g, "")
    .replace(/\s+/g, " ");
};

export const recordCustomerOrderId = (orderId: string): void => {
  if (!orderId) return;
  try {
    const raw = localStorage.getItem("tw_my_order_ids");
    const list: string[] = raw ? JSON.parse(raw) : [];
    if (!list.includes(orderId)) {
      list.push(orderId);
      localStorage.setItem("tw_my_order_ids", JSON.stringify(list));
    }
  } catch {}
};

export const getMyCustomerOrderIds = (): string[] => {
  try {
    const raw = localStorage.getItem("tw_my_order_ids");
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
};

const isOrderBelongingToCustomer = (
  order: Order,
  profile: UserProfile | null,
  activeOrd: Order | null
): boolean => {
  if (!order) return false;
  if (activeOrd && activeOrd.id === order.id) return true;

  const lastSubmitted = typeof window !== "undefined" ? localStorage.getItem("tw_last_submitted_order_id") : null;
  if (lastSubmitted && lastSubmitted === order.id) return true;

  const activeRaw = typeof window !== "undefined" ? localStorage.getItem("tw_active_order") : null;
  if (activeRaw) {
    try {
      const activeObj = JSON.parse(activeRaw);
      if (activeObj && activeObj.id === order.id) return true;
    } catch {}
  }

  const myOrderIds = getMyCustomerOrderIds();
  if (myOrderIds.includes(order.id)) return true;

  const myPhone = cleanPhone(
    profile?.phone ||
      (typeof window !== "undefined" ? localStorage.getItem("tw_user_phone") : "") ||
      (typeof window !== "undefined" ? localStorage.getItem("tw_customer_phone") : "")
  );
  const orderPhone = cleanPhone(order.customerPhone);
  if (myPhone && orderPhone && myPhone === orderPhone) return true;

  const myName = profile?.name || (typeof window !== "undefined" ? localStorage.getItem("tw_user_name") : "");
  if (
    myName &&
    myName !== "زائر متسوق" &&
    order.customerName &&
    order.customerName.trim().toLowerCase() === myName.trim().toLowerCase()
  ) {
    return true;
  }

  return false;
};

export default function App() {
  const isOnline = useOnlineStatus();

  // Global State with LocalStorage Persistence
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem("tw_cart_items");
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [isViewingCart, setIsViewingCart] = useState<boolean>(() => {
    return localStorage.getItem("tw_viewing_cart") === "true";
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [isCopied, setIsCopied] = useState(false);

  // Data State
  const [stores, setStores] = useState<Store[]>(() => {
    const raw = localStorage.getItem("tw_stores");
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        const cleaned = ensureInitialStoresPreserved(parsed).map((st: Store) => {
          let cat = st.category;
          if (cat === "cat_mtuj2s13ho2" || cat === "ألبسة وملابس وأزياء") {
            cat = "clothes";
          }
          // Clear legacy dummy ticker announcements so only genuine owner-added announcements appear
          if (
            st.tickerAnnouncement &&
            (st.tickerAnnouncement.includes("وجبة شاورما دبل مجانية") ||
             st.tickerAnnouncement.includes("اشتري 2 بيتزا حجم كبير") ||
             st.tickerAnnouncement.includes("المواد التموينية والزيوت") ||
             st.tickerAnnouncement.includes("مستحضرات العناية الطبيعية") ||
             st.tickerAnnouncement.includes("سلات فواكه الموسم") ||
             st.tickerAnnouncement.includes("مهرجان الكنافة النابلسية"))
          ) {
            const { tickerAnnouncement, ...rest } = st;
            return { ...rest, category: cat } as Store;
          }
          if (st.id === "store_gypsum_decor" || st.id === "store-gypsum-board") {
            return {
              ...st,
              category: cat,
              isApproved: true,
              status: st.status === "closed" && st.isApproved === false ? "open" : (st.status || "open")
            };
          }
          return { ...st, category: cat };
        });
        return cleaned.filter((st: Store) => !st.id.startsWith("service_driver_") && st.id !== "service_hamza_oweir");
      } catch (e) {}
    }
    return ensureInitialStoresPreserved([]).filter((st: Store) => !st.id.startsWith("service_driver_") && st.id !== "service_hamza_oweir");
  });

  // Always start with null so fresh app launches show all stores in the marketplace
  const [selectedStore, setSelectedStore] = useState<Store | null>(null);
  const [storeInitialOnlyOffers, setStoreInitialOnlyOffers] = useState<boolean>(false);
  const [offersTab, setOffersTab] = useState<"stores" | "items">("stores");
  const [storeConflictModal, setStoreConflictModal] = useState<{
    pendingProduct: Product;
    pendingSize?: StoreSize;
    pendingAdditions?: StoreAddition[];
    pendingItemNote?: string;
    targetStore: Store;
    currentStore?: Store;
  } | null>(null);

  const [products, setProducts] = useState<Product[]>(() => {
    const raw = localStorage.getItem("tw_products");
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        return ensureInitialProductsPreserved(parsed);
      } catch (e) {}
    }
    return ensureInitialProductsPreserved([]);
  });

  const [categories, setCategories] = useState<Category[]>(() => {
    const raw = localStorage.getItem("tw_categories");
    const rawDeleted = localStorage.getItem("tw_deleted_category_ids");
    let deletedIds: string[] = ["cat_mtuj2s13ho2"];
    if (rawDeleted) {
      try {
        const parsed = JSON.parse(rawDeleted);
        if (Array.isArray(parsed)) {
          deletedIds = Array.from(new Set([...deletedIds, ...parsed]));
        }
      } catch (e) {}
    }

    let baseList = initialCategories.filter((c) => !deletedIds.includes(c.id));
    if (raw) {
      try {
        const parsed: Category[] = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const existingIds = new Set(parsed.map((c) => c.id));
          const missingDefaults = initialCategories.filter((ic) => !existingIds.has(ic.id) && !deletedIds.includes(ic.id));
          baseList = [...parsed].filter((c) => !deletedIds.includes(c.id));
          for (const def of missingDefaults) {
            if (def.id === "fuel") {
              const docIdx = baseList.findIndex((c) => c.id === "doctors");
              if (docIdx >= 0) baseList.splice(docIdx, 0, def);
              else baseList.push(def);
            } else {
              baseList.push(def);
            }
          }
        }
      } catch (e) {}
    }

    // Filter out obsolete alias "ألبسة وملابس وأزياء" if "clothes" (ملابس وازياء) is present
    baseList = baseList.filter((c) => c.id !== "cat_mtuj2s13ho2" && c.label !== "ألبسة وملابس وأزياء");

    // Automatically migrate any stale "ألبسة وأزياء" in cached local storage to "ملابس وازياء"
    baseList = baseList.map((c) =>
      c.id === "clothes" && (c.label === "ألبسة وأزياء" || c.label === "ألبسة وازياء")
        ? { ...c, label: "ملابس وازياء" }
        : c
    );
    const hasOffers = baseList.some((c) => c.id === "offers");
    return hasOffers ? baseList : [{ id: "offers", label: "العروض الحالية", icon: "Flame" }, ...baseList];
  });

  useEffect(() => {
    localStorage.setItem("tw_categories", JSON.stringify(categories));
  }, [categories]);

  const [mapNodes, setMapNodes] = useState<MapNode[]>(() => {
    const raw = localStorage.getItem("tw_map_nodes");
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          // Normalize nodes to guarantee clear Arabic titles
          return parsed.map((n: MapNode) => {
            const match = initialMapNodes.find((im) => im.id === n.id);
            const arabicName = n.arabicName || (match ? match.arabicName : n.name);
            return {
              ...n,
              name: arabicName,
              arabicName: arabicName
            };
          });
        }
      } catch (e) {
        console.error("Failed to parse map nodes", e);
      }
    }
    return initialMapNodes;
  });

  // User & Role State (default new installs/visitors to guest so login screen opens first)
  const [userRole, setUserRole] = useState<"guest" | "customer" | "store_owner" | "admin" | "driver">(() => {
    try {
      return (localStorage.getItem("tw_user_role") as any) || "guest";
    } catch {
      return "guest";
    }
  });

  const [isGuestBrowsing, setIsGuestBrowsing] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem("tw_guest_browsing") === "true";
    } catch {
      return false;
    }
  });

  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);
  const [authModalPreset, setAuthModalPreset] = useState<{
    mode?: "login" | "register";
    registerType?: "customer" | "store" | "driver";
    storeCategory?: string;
  } | null>(null);
  const [showCustomerArchiveModal, setShowCustomerArchiveModal] = useState<boolean>(false);
  const [showDoctorsModal, setShowDoctorsModal] = useState<boolean>(false);
  const [showCraftsmenModal, setShowCraftsmenModal] = useState<boolean>(false);
  const [selectedCraftFilter, setSelectedCraftFilter] = useState<string>("all");
  const [showManagerSecretModal, setShowManagerSecretModal] = useState<boolean>(false);
  const [showInstallModal, setShowInstallModal] = useState<boolean>(false);
  const [showInAppRefreshModal, setShowInAppRefreshModal] = useState<boolean>(false);
  const [isAppRefreshing, setIsAppRefreshing] = useState<boolean>(false);
  const [isStandalone, setIsStandalone] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return (
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as any).standalone === true ||
      document.referrer.includes("android-app://")
    );
  });

  useEffect(() => {
    const checkMode = () => {
      const standalone =
        window.matchMedia("(display-mode: standalone)").matches ||
        (window.navigator as any).standalone === true ||
        document.referrer.includes("android-app://");
      setIsStandalone(standalone);
    };
    checkMode();
    const media = window.matchMedia("(display-mode: standalone)");
    if (media.addEventListener) {
      media.addEventListener("change", checkMode);
      return () => media.removeEventListener("change", checkMode);
    }
  }, []);

  // Doctors State
  const [doctorsList, setDoctorsList] = useState<Doctor[]>(() => {
    try {
      const saved = localStorage.getItem("tw_doctors");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
      localStorage.setItem("tw_doctors", JSON.stringify(initialDoctors));
      return initialDoctors;
    } catch {
      return initialDoctors;
    }
  });

  useEffect(() => {
    const handleDoctorsUpdate = () => {
      try {
        const saved = localStorage.getItem("tw_doctors");
        if (saved) {
          setDoctorsList(JSON.parse(saved));
        }
      } catch {}
    };
    window.addEventListener("tw_doctors_updated", handleDoctorsUpdate);
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === "tw_doctors") handleDoctorsUpdate();
    };
    window.addEventListener("storage", handleStorageChange);
    return () => {
      window.removeEventListener("tw_doctors_updated", handleDoctorsUpdate);
      window.removeEventListener("storage", handleStorageChange);
    };
  }, []);

  // Craftsmen State (دليل الحرفيين وأصحاب المهن المستقل)
  const [craftsmenList, setCraftsmenList] = useState<Craftsman[]>(() => {
    try {
      const saved = localStorage.getItem("tw_craftsmen");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
      localStorage.setItem("tw_craftsmen", JSON.stringify(initialCraftsmen));
      return initialCraftsmen;
    } catch {
      return initialCraftsmen;
    }
  });

  useEffect(() => {
    const handleCraftsmenUpdate = () => {
      try {
        const saved = localStorage.getItem("tw_craftsmen");
        if (saved) {
          setCraftsmenList(JSON.parse(saved));
        }
      } catch {}
    };
    window.addEventListener("tw_craftsmen_updated", handleCraftsmenUpdate);
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === "tw_craftsmen") handleCraftsmenUpdate();
    };
    window.addEventListener("storage", handleStorageChange);
    return () => {
      window.removeEventListener("tw_craftsmen_updated", handleCraftsmenUpdate);
      window.removeEventListener("storage", handleStorageChange);
    };
  }, []);

  // Subscribe to real-time craftsmen updates from Firebase
  useEffect(() => {
    const unsubscribe = subscribeToCraftsmen((cloudCraftsmen) => {
      if (cloudCraftsmen && Array.isArray(cloudCraftsmen) && cloudCraftsmen.length > 0) {
        setCraftsmenList(cloudCraftsmen);
        localStorage.setItem("tw_craftsmen", JSON.stringify(cloudCraftsmen));
      }
    });
    return () => {
      unsubscribe();
    };
  }, []);

  // Driver Services State (دليل وخدمات السائقين والتكاسي العامة للزبائن)
  const [driverServicesList, setDriverServicesList] = useState<DriverService[]>(() => {
    try {
      const saved = localStorage.getItem("tw_driver_services");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
      localStorage.setItem("tw_driver_services", JSON.stringify(initialDriverServices));
      return initialDriverServices;
    } catch {
      return initialDriverServices;
    }
  });

  const [selectedDriverVehicleFilter, setSelectedDriverVehicleFilter] = useState<string>("all");
  const [showDriverServicesModal, setShowDriverServicesModal] = useState<boolean>(false);

  useEffect(() => {
    const handleDriverServicesUpdate = () => {
      try {
        const saved = localStorage.getItem("tw_driver_services");
        if (saved) {
          setDriverServicesList(JSON.parse(saved));
        }
      } catch {}
    };
    window.addEventListener("tw_driver_services_updated", handleDriverServicesUpdate);
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === "tw_driver_services") handleDriverServicesUpdate();
    };
    window.addEventListener("storage", handleStorageChange);
    return () => {
      window.removeEventListener("tw_driver_services_updated", handleDriverServicesUpdate);
      window.removeEventListener("storage", handleStorageChange);
    };
  }, []);

  // Subscribe to real-time driver services updates from Firebase
  useEffect(() => {
    const unsubscribe = subscribeToDriverServices((cloudServices) => {
      if (cloudServices && Array.isArray(cloudServices) && cloudServices.length > 0) {
        setDriverServicesList(cloudServices);
        localStorage.setItem("tw_driver_services", JSON.stringify(cloudServices));
      }
    });
    return () => {
      unsubscribe();
    };
  }, []);

  const handleAddDriverService = (driver: DriverService) => {
    setDriverServicesList((prev) => {
      const next = [driver, ...prev.filter((d) => d.id !== driver.id)];
      localStorage.setItem("tw_driver_services", JSON.stringify(next));
      return next;
    });
    window.dispatchEvent(new CustomEvent("tw_driver_services_updated"));
    saveDriverServiceToFirestore(driver).catch(() => {});
    saveDriverServiceOnServer(driver).catch(() => {});
  };

  const handleUpdateDriverService = (driver: DriverService) => {
    setDriverServicesList((prev) => {
      const next = prev.map((d) => (d.id === driver.id ? driver : d));
      localStorage.setItem("tw_driver_services", JSON.stringify(next));
      return next;
    });
    window.dispatchEvent(new CustomEvent("tw_driver_services_updated"));
    saveDriverServiceToFirestore(driver).catch(() => {});
    saveDriverServiceOnServer(driver).catch(() => {});
  };

  const handleDeleteDriverService = (id: string) => {
    setDriverServicesList((prev) => {
      const next = prev.filter((d) => d.id !== id);
      localStorage.setItem("tw_driver_services", JSON.stringify(next));
      return next;
    });
    window.dispatchEvent(new CustomEvent("tw_driver_services_updated"));
    deleteDriverServiceFromFirestore(id).catch(() => {});
    deleteDriverServiceOnServer(id).catch(() => {});
  };
  const [bikeHeaderClicks, setBikeHeaderClicks] = useState<number>(0);
  const lastBikeClickTimeRef = useRef<number>(0);

  const handleHeaderBikeClick = () => {
    const now = Date.now();
    if (now - lastBikeClickTimeRef.current > 2500) {
      lastBikeClickTimeRef.current = now;
      setBikeHeaderClicks(1);
      if (!activeOrder) {
        setSelectedStore(null);
        setIsViewingCart(false);
        setIsAdminMode(false);
        setIsDriverMode(false);
      }
      return;
    }

    lastBikeClickTimeRef.current = now;
    const next = bikeHeaderClicks + 1;
    setBikeHeaderClicks(next);

    if (next >= 4) {
      setBikeHeaderClicks(0);
      setShowAuthModal(false);
      setShowManagerSecretModal(true);
    }
  };

  const [currentStoreId, setCurrentStoreId] = useState<string | null>(() => {
    try {
      return localStorage.getItem("tw_current_store_id") || null;
    } catch {
      return null;
    }
  });

  const [isAdminMode, setIsAdminMode] = useState<boolean>(() => {
    try {
      const raw = localStorage.getItem("tw_viewing_admin");
      const role = localStorage.getItem("tw_user_role");
      return role === "admin" && raw === "true";
    } catch {
      return false;
    }
  });

  const [isDriverMode, setIsDriverMode] = useState<boolean>(() => {
    try {
      const raw = localStorage.getItem("tw_viewing_driver");
      const role = localStorage.getItem("tw_user_role");
      return role === "driver" && raw === "true";
    } catch {
      return false;
    }
  });

  // Seamless customer shopping for store owners without logging out
  const [isStoreOwnerBrowsingAsCustomer, setIsStoreOwnerBrowsingAsCustomer] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem("tw_store_browsing_customer") === "true";
    } catch {
      return false;
    }
  });

  const handleToggleStoreOwnerCustomerBrowsing = (forceValue?: boolean) => {
    setIsStoreOwnerBrowsingAsCustomer((prev) => {
      const next = typeof forceValue === "boolean" ? forceValue : !prev;
      try {
        sessionStorage.setItem("tw_store_browsing_customer", String(next));
      } catch {}
      return next;
    });
  };

  const [userProfile, setUserProfile] = useState<UserProfile | null>(() => {
    try {
      const raw = localStorage.getItem("tw_customer_user") || localStorage.getItem("tw_user_profile");
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const [showAccountModal, setShowAccountModal] = useState<boolean>(false);

  // Active staff member details for administrative staff navigation
  const activeStaffMemberInfo = (() => {
    if (userRole !== "admin") return null;
    const activeStaffId = localStorage.getItem("tw_active_staff_id") || userProfile?.staffId;
    let list = initialStaff;
    try {
      const raw = localStorage.getItem("tw_staff_members");
      if (raw) list = JSON.parse(raw);
    } catch {}
    if (activeStaffId) {
      const found = list.find((s: any) => s.id === activeStaffId);
      if (found) return found;
    }
    if (userProfile?.name) {
      const foundByName = list.find((s: any) => s.name === userProfile.name || s.pin === userProfile.pin);
      if (foundByName) return foundByName;
    }
    return list.find((s: any) => s.role === "manager") || list[0];
  })();

  // Global Coupons State
  const [coupons, setCoupons] = useState<Coupon[]>(() => {
    try {
      const saved = localStorage.getItem("tw_coupons");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return initialCoupons;
  });

  useEffect(() => {
    localStorage.setItem("tw_coupons", JSON.stringify(coupons));
  }, [coupons]);

  const handleUpdateUserProfile = async (updatedProfile: UserProfile, extraData?: any) => {
    setUserProfile(updatedProfile);
    localStorage.setItem("tw_user_profile", JSON.stringify(updatedProfile));
    localStorage.setItem("tw_customer_user", JSON.stringify(updatedProfile));
    if (updatedProfile.phone) {
      localStorage.setItem("tw_remembered_phone", updatedProfile.phone);
    }
    if (updatedProfile.name) {
      localStorage.setItem("tw_remembered_name", updatedProfile.name);
    }

    if (userRole === "admin") {
      if (updatedProfile.phone) {
        localStorage.setItem("tw_saved_staff_phone", updatedProfile.phone);
      }
      try {
        const rawStaff = localStorage.getItem("tw_staff_members");
        if (rawStaff) {
          const parsedStaff = JSON.parse(rawStaff);
          const targetId = updatedProfile.staffId || localStorage.getItem("tw_active_staff_id") || "staff_1";
          const targetRec = Array.isArray(parsedStaff)
            ? parsedStaff.find((s: any) => s.id === targetId || (targetId === "staff_1" && s.role === "manager"))
            : null;
          if (targetRec) {
            saveStaffToFirestore(targetRec).catch(() => {});
          }
        }
      } catch {}
    }

    if (userRole === "customer") {
      if (updatedProfile.phone) localStorage.setItem("tw_saved_customer_phone", updatedProfile.phone);
      if (updatedProfile.name) localStorage.setItem("tw_saved_customer_name", updatedProfile.name);
    }

    if (userRole === "driver" || extraData?.driverVehicle) {
      if (updatedProfile.phone) localStorage.setItem("tw_saved_driver_phone", updatedProfile.phone);
      if (updatedProfile.name) localStorage.setItem("tw_saved_driver_name", updatedProfile.name);
      setDriversList((prev) => {
        const next = prev.map((d) =>
          d.phone === updatedProfile.phone || d.name === updatedProfile.name
            ? {
                ...d,
                name: updatedProfile.name,
                phone: updatedProfile.phone,
                pin: updatedProfile.pin,
                vehicle: extraData?.driverVehicle || d.vehicle
              }
            : d
        );
        localStorage.setItem("tw_drivers_list", JSON.stringify(next));
        localStorage.setItem("tw_drivers", JSON.stringify(next));
        return next;
      });
    }

    if (userRole === "store_owner" || extraData?.storeName) {
      if (updatedProfile.phone) localStorage.setItem("tw_saved_store_phone", updatedProfile.phone);
      if (updatedProfile.name) localStorage.setItem("tw_saved_store_name", updatedProfile.name);
      setStores((prev) => {
        const next = prev.map((s) =>
          s.id === currentStoreId || s.ownerPhone === updatedProfile.phone
            ? {
                ...s,
                name: extraData?.storeName || s.name,
                ownerName: updatedProfile.name,
                ownerPhone: updatedProfile.phone,
                ownerPin: updatedProfile.pin,
                contactPhone: updatedProfile.phone || s.contactPhone,
                workingHours: extraData?.storeHours || s.workingHours
              }
            : s
        );
        localStorage.setItem("tw_stores", JSON.stringify(next));
        return next;
      });
    }

    addToastNotification({
      title: "تم حفظ وتحديث بيانات حسابك بنجاح ✅",
      message: `الاسم: ${updatedProfile.name} • الهاتف: ${updatedProfile.phone} • تم مزامنة البيانات عبر الحسابات`,
      type: "success"
    });
  };

  // Admin PIN Gate Modal
  const [showAdminPinModal, setShowAdminPinModal] = useState(false);
  const [adminPinInput, setAdminPinInput] = useState("");
  const [adminPinError, setAdminPinError] = useState("");
  const ADMIN_SECRET_PIN = "1234";

  // Drivers Fleet State
  const [driversList, setDriversList] = useState<DriverMember[]>(() => {
    try {
      const raw = localStorage.getItem("tw_drivers_list") || localStorage.getItem("tw_drivers");
      const parsed = raw ? JSON.parse(raw) : initialDrivers;
      return ensureInitialDriversPreserved(parsed);
    } catch {
      return initialDrivers;
    }
  });

  // Active Order State
  const [activeOrder, setActiveOrder] = useState<Order | null>(() => {
    try {
      const raw = localStorage.getItem("tw_active_order");
      if (raw) {
        const parsed: Order = JSON.parse(raw);
        // Do NOT restore delivered or cancelled orders as active order
        if (parsed && parsed.status !== "delivered" && parsed.status !== "cancelled") {
          return parsed;
        } else {
          localStorage.removeItem("tw_active_order");
        }
      }

      if (typeof window !== "undefined") {
        const params = new URLSearchParams(window.location.search);
        const qOrderId = params.get("orderId");
        const lastId = qOrderId || localStorage.getItem("tw_last_submitted_order_id");
        if (lastId) {
          const rawOrders = localStorage.getItem("tw_orders_list") || localStorage.getItem("tw_all_orders");
          const list: Order[] = rawOrders ? JSON.parse(rawOrders) : [];
          const found = list.find((o) => o.id === lastId);
          if (found && found.status !== "delivered" && found.status !== "cancelled") {
            return found;
          }
        }
      }
      return null;
    } catch (e) {
      return null;
    }
  });

  const [allOrders, setAllOrders] = useState<Order[]>(() => {
    try {
      const raw = localStorage.getItem("tw_orders_list") || localStorage.getItem("tw_all_orders");
      return raw ? JSON.parse(raw) : initialOrders;
    } catch {
      return initialOrders;
    }
  });

  const [selectedLandmark, setSelectedLandmark] = useState<string>(() => {
    return "دوار الساعة (وسط البلد)";
  });
  const [emergencyRush, setEmergencyRush] = useState<boolean>(() => {
    return localStorage.getItem("tw_emergency_rush") === "true";
  });

  // Keep navigation & active view state in sync with localStorage across page refreshes
  useEffect(() => {
    if (selectedCategory) {
      localStorage.setItem("tw_selected_category", selectedCategory);
    }
  }, [selectedCategory]);

  useEffect(() => {
    if (selectedStore) {
      localStorage.setItem("tw_selected_store_id", selectedStore.id);
    } else {
      localStorage.removeItem("tw_selected_store_id");
    }
  }, [selectedStore]);

  useEffect(() => {
    localStorage.setItem("tw_viewing_cart", String(isViewingCart));
    if (isViewingCart) {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }, [isViewingCart]);

  useEffect(() => {
    localStorage.setItem("tw_viewing_admin", String(isAdminMode));
  }, [isAdminMode]);

  useEffect(() => {
    localStorage.setItem("tw_viewing_driver", String(isDriverMode));
  }, [isDriverMode]);

  useEffect(() => {
    if (currentStoreId) {
      localStorage.setItem("tw_current_store_id", currentStoreId);
    } else {
      localStorage.removeItem("tw_current_store_id");
    }
  }, [currentStoreId]);

  // Real-time synchronization for emergency rush, clean slate, and admin commands across all devices and sessions
  const lastProcessedCleanSlateRef = useRef<number>(0);
  useEffect(() => {
    const unsub = subscribeToSystemStatus((sysStatus) => {
      // 1. Emergency Rush sync
      if (typeof sysStatus.emergencyRush === "boolean") {
        setEmergencyRush(sysStatus.emergencyRush);
        try {
          localStorage.setItem("tw_emergency_rush", String(sysStatus.emergencyRush));
        } catch {}
      }

      // 2. Real-time Clean Slate sync across all active user devices without reload
      if (sysStatus.cleanSlateTimestamp && sysStatus.cleanSlateTimestamp > lastProcessedCleanSlateRef.current) {
        lastProcessedCleanSlateRef.current = sysStatus.cleanSlateTimestamp;
        const target = sysStatus.cleanSlateTarget;

        if (target === "zero_transactions" || target === "orders_only") {
          setAllOrders([]);
          try {
            localStorage.setItem("tw_orders", JSON.stringify([]));
            localStorage.setItem("tw_orders_list", JSON.stringify([]));
            localStorage.setItem("tw_all_orders", JSON.stringify([]));
          } catch {}
          setDriversList((prev) =>
            prev.map((d) => ({
              ...d,
              totalDeliveries: 0,
              earnings: 0
            }))
          );
        } else if (target === "all") {
          try {
            localStorage.setItem("tw_clean_slate_active", "true");
            localStorage.setItem("tw_stores", JSON.stringify([]));
            localStorage.setItem("tw_products", JSON.stringify([]));
            localStorage.setItem("tw_orders", JSON.stringify([]));
            localStorage.setItem("tw_orders_list", JSON.stringify([]));
            localStorage.setItem("tw_all_orders", JSON.stringify([]));
          } catch {}
          setStores([]);
          setProducts([]);
          setAllOrders([]);
          setDriversList((prev) =>
            prev.map((d) => ({
              ...d,
              totalDeliveries: 0,
              earnings: 0
            }))
          );
        } else if (target === "restore_defaults") {
          try {
            localStorage.removeItem("tw_clean_slate_active");
            localStorage.removeItem("tw_stores");
            localStorage.removeItem("tw_products");
            localStorage.removeItem("tw_orders");
          } catch {}
          setStores(initialStores);
          setProducts(initialProducts);
          setAllOrders(initialOrders);
        }
      }
    });

    fetchSystemStatusFromServer()
      .then((res) => {
        if (res && typeof res.emergencyRush === "boolean") {
          setEmergencyRush(res.emergencyRush);
          try {
            localStorage.setItem("tw_emergency_rush", String(res.emergencyRush));
          } catch {}
        }
      })
      .catch(() => {});

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === "tw_emergency_rush" && e.newValue !== null) {
        setEmergencyRush(e.newValue === "true");
      }
    };
    window.addEventListener("storage", handleStorageChange);

    return () => {
      unsub();
      window.removeEventListener("storage", handleStorageChange);
    };
  }, []);

  const handleToggleEmergencyRush = async () => {
    const nextRush = !emergencyRush;
    setEmergencyRush(nextRush);
    try {
      localStorage.setItem("tw_emergency_rush", String(nextRush));
    } catch {}

    if (nextRush) {
      addToastNotification({
        title: "تم تجميد استقبال الطلبات في التطبيق 🚨",
        message: "تم تفعيل وضع الضغط وتجميد استقبال الطلبات بنجاح. تم إيقاف استقبال الطلبات على مستوى الخادم والتطبيق.",
        type: "warning"
      });
    } else {
      addToastNotification({
        title: "تم استئناف استقبال الطلبات ✅",
        message: "تم فك التجميد بنجاح، التطبيق جاهز ومتاح لاستقبال طلبات الزبائن.",
        type: "success"
      });
    }

    await Promise.allSettled([
      saveEmergencyRushToFirestore(nextRush),
      saveSystemStatusOnServer(nextRush)
    ]);
  };

  // Automatic cleanup of legacy auto-generated driver service cards for fleet captains
  useEffect(() => {
    const cleanP = (p?: string) => (p || "").replace(/[^0-9]/g, "");
    const fleetPhones = new Set(driversList.map(d => cleanP(d.phone)).filter(Boolean));

    setStores((prev) => {
      const legacyDriverStoreIds: string[] = [];
      const filtered = prev.filter((s) => {
        const isLegacyCaptainStore =
          s.id.startsWith("service_driver_") ||
          s.id === "service_hamza_oweir" ||
          (s.category === "drivers" && fleetPhones.has(cleanP(s.contactPhone)));

        if (isLegacyCaptainStore) {
          legacyDriverStoreIds.push(s.id);
          return false;
        }
        return true;
      });

      if (legacyDriverStoreIds.length > 0) {
        try {
          localStorage.setItem("tw_stores", JSON.stringify(filtered));
          const deletedStores: string[] = JSON.parse(localStorage.getItem("tw_deleted_store_ids") || "[]");
          legacyDriverStoreIds.forEach((id) => {
            if (!deletedStores.includes(id)) deletedStores.push(id);
          });
          localStorage.setItem("tw_deleted_store_ids", JSON.stringify(deletedStores));
        } catch {}

        legacyDriverStoreIds.forEach((sId) => {
          deleteStoreFromFirestore(sId).catch(() => {});
          deleteStoreOnServer(sId).catch(() => {});
        });

        return filtered;
      }
      return prev;
    });
  }, [driversList]);

  // Sound & Toast Notifications State
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [soundEnabled, setSoundEnabledState] = useState<boolean>(() => {
    try {
      return isSoundEnabled();
    } catch {
      return true;
    }
  });
  const [soundChoice, setSoundChoice] = useState<SoundType>(() => {
    try {
      return getSoundType();
    } catch {
      return "chime";
    }
  });
  const [showSoundModal, setShowSoundModal] = useState<boolean>(false);
  const [hasNotifPermission, setHasNotifPermission] = useState<boolean>(() => {
    try {
      return typeof window !== "undefined" && "Notification" in window && Notification.permission === "granted";
    } catch {
      return false;
    }
  });

  // Notification deduplication tracking refs to prevent re-alerting or looping
  const notifiedPendingStoresRef = useRef<Set<string>>(
    (() => {
      try {
        const raw = typeof window !== "undefined" ? localStorage.getItem("tw_notified_pending_store_ids") : null;
        const list = raw ? JSON.parse(raw) : [];
        return new Set<string>(["store-gypsum-board", "store_gypsum_decor", ...list]);
      } catch {
        return new Set<string>(["store-gypsum-board", "store_gypsum_decor"]);
      }
    })()
  );
  const notifiedOrdersRef = useRef<Set<string>>(new Set(initialOrders.map((o) => o.id)));
  const isInitialLoadDoneRef = useRef<boolean>(false);

  // Web Push Background Notifications: Listen for Service Worker sound signals
  useEffect(() => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;

    const handleSwMessage = (event: MessageEvent) => {
      if (event.data?.type === "PLAY_SOUND") {
        playOrderAlertSound(event.data.sound || "ringtone");
        triggerOrderVibration();
      } else if (event.data?.type === "NOTIFICATION_CLICKED") {
        playOrderAlertSound("chime");
        const clickedOrderId = event.data?.data?.orderId;
        if (clickedOrderId) {
          const rawOrders = localStorage.getItem("tw_orders_list") || localStorage.getItem("tw_all_orders");
          const list: Order[] = rawOrders ? JSON.parse(rawOrders) : [];
          const found = list.find((o) => o.id === clickedOrderId);
          if (found) {
            setActiveOrder(found);
          }
        }
      }
    };

    navigator.serviceWorker.addEventListener("message", handleSwMessage);
    return () => {
      navigator.serviceWorker.removeEventListener("message", handleSwMessage);
    };
  }, []);

  // Web Push Auto-Subscription for Background Alerts (wakes up phone when screen is locked/closed)
  useEffect(() => {
    if (
      typeof window === "undefined" ||
      !("Notification" in window) ||
      Notification.permission !== "granted" ||
      !isPushSupported()
    ) {
      return;
    }

    let role: "admin" | "store" | "driver" | "customer" = "customer";
    let identifier = "";

    if (isAdminMode || userRole === "admin") {
      role = "admin";
      identifier = "admin";
    } else if (currentStoreId || userRole === "store_owner") {
      role = "store";
      identifier = currentStoreId || userProfile?.storeId || userProfile?.phone || "";
    } else if (isDriverMode || userRole === "driver") {
      role = "driver";
      identifier = localStorage.getItem("tw_driver_phone") || "";
    } else {
      role = "customer";
      identifier = cleanPhone(
        userProfile?.phone ||
        localStorage.getItem("tw_user_phone") ||
        localStorage.getItem("tw_customer_phone") ||
        activeOrder?.customerPhone ||
        ""
      );
    }

    const matchedStore = stores.find(s => s.id === (currentStoreId || userProfile?.storeId) || (userProfile?.phone && s.ownerPhone === userProfile?.phone));
    const subName = matchedStore?.name || userProfile?.name || localStorage.getItem("tw_user_name") || "";

    const customerOrderIds = Array.from(new Set([
      ...getMyCustomerOrderIds(),
      ...(activeOrder ? [activeOrder.id] : [])
    ]));

    subscribeToPushNotifications({
      role,
      roles: (isAdminMode || userRole === "admin") ? ["admin", "store", "driver"] : [role],
      identifier,
      customerPhone: role === "customer" ? identifier : undefined,
      name: subName,
      orderId: activeOrder?.id || customerOrderIds[0] || "",
      orderIds: customerOrderIds,
      receiveAllAlerts: isAdminMode || userRole === "admin",
    }).catch(() => {});
  }, [isAdminMode, userRole, currentStoreId, isDriverMode, userProfile, stores, activeOrder]);

  const addToastNotification = useCallback((toast: Omit<ToastItem, "id" | "createdAt"> & {
    showSystemNotification?: boolean;
    dedupKey?: string;
  }) => {
    // Only dispatch system / status-bar notification if explicitly flagged
    if (toast.showSystemNotification) {
      const isRingtone = toast.type === "new_order" || toast.type === "driver_assigned" || toast.order?.status === "picked_up";
      showSystemNotification(toast.title, {
        body: toast.message,
        soundType: isRingtone ? "ringtone" : "chime",
        data: { orderId: toast.order?.id },
        dedupKey: toast.dedupKey,
        bypassDedup: true,
        tag: toast.dedupKey || (toast.order?.id ? `tw-order-${toast.order.id}` : undefined)
      });
    }

    setToasts((prev) => {
      // Prevent duplicate notification stacking if one with same order event or title/message already exists
      const isAlreadyShowing = prev.some((t) => {
        if (toast.order && t.order && t.order.id === toast.order.id && t.order.status === toast.order.status) {
          return true;
        }
        if (toast.dedupKey && (t as any).dedupKey && (t as any).dedupKey === toast.dedupKey) {
          return true;
        }
        return t.title === toast.title && t.message === toast.message;
      });
      if (isAlreadyShowing) {
        return prev;
      }
      const newToast: ToastItem = {
        ...toast,
        id: "toast-" + Date.now() + "-" + Math.random().toString(36).substring(2, 7),
        createdAt: Date.now(),
      };
      
      // Auto dismiss after 6 seconds
      setTimeout(() => {
        setToasts((curr) => curr.filter((t) => t.id !== newToast.id));
      }, 6000);

      // Keep maximum 2 toasts on screen simultaneously to prevent layout clutter
      return [newToast, ...prev.slice(0, 1)];
    });
  }, []);

  const handleDismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const handleDismissAllToasts = useCallback(() => {
    setToasts([]);
  }, []);

  // Store Broadcasts State (تنبيهات الإدارة الجماعية لأصحاب المتاجر)
  const [storeBroadcasts, setStoreBroadcasts] = useState<StoreBroadcast[]>(() => {
    const raw = localStorage.getItem("tw_store_broadcasts");
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch (e) {}
    }
    return initialStoreBroadcasts;
  });

  useEffect(() => {
    localStorage.setItem("tw_store_broadcasts", JSON.stringify(storeBroadcasts));
  }, [storeBroadcasts]);

  const handleSendBroadcast = (broadcast: StoreBroadcast) => {
    setStoreBroadcasts((prev) => [broadcast, ...prev]);
    saveBroadcastToFirestore(broadcast);
    addToastNotification({
      title: "تم بث التنبيه الجماعي للمتاجر 📢",
      message: `تم إرسال: "${broadcast.title}" بنجاح`,
      type: "success"
    });
  };

  const handleDeleteBroadcast = (id: string) => {
    setStoreBroadcasts((prev) => prev.filter((b) => b.id !== id));
    addToastNotification({
      title: "تم حذف التعميم",
      message: "تمت إزالة التنبيه من سجل المتاجر",
      type: "info"
    });
  };

  const handleResendBroadcast = (broadcast: StoreBroadcast) => {
    const updated: StoreBroadcast = {
      ...broadcast,
      id: `bc_${Date.now()}`,
      createdAt: new Date().toISOString(),
      readBy: []
    };
    setStoreBroadcasts((prev) => [updated, ...prev]);
    saveBroadcastToFirestore(updated);
    addToastNotification({
      title: "تمت إعادة بث التنبيه 🔄",
      message: `تم إرسال إشعار فوري جديد للمتاجر المستهدفة`,
      type: "success"
    });
  };

  const handleAcknowledgeBroadcast = (broadcastId: string) => {
    const targetStoreId = currentStoreId || userProfile?.storeId;
    if (!targetStoreId) return;

    setStoreBroadcasts((prev) =>
      prev.map((bc) => {
        if (bc.id === broadcastId) {
          const currentRead = bc.readBy || [];
          if (!currentRead.includes(targetStoreId)) {
            const updated = { ...bc, readBy: [...currentRead, targetStoreId] };
            saveBroadcastToFirestore(updated);
            return updated;
          }
        }
        return bc;
      })
    );
    addToastNotification({
      title: "تم تأكيد استلام التعميم ✓",
      message: "تم حفظ تأكيد القراءة لدى إدارة التطبيق",
      type: "success"
    });
  };

  // Store Reviews & Ratings State (نظام تقييم المتاجر وآراء الزبائن)
  const [reviews, setReviews] = useState<StoreReview[]>(() => {
    const raw = localStorage.getItem("tw_store_reviews");
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch (e) {}
    }
    return initialStoreReviews;
  });

  useEffect(() => {
    localStorage.setItem("tw_store_reviews", JSON.stringify(reviews));
  }, [reviews]);

  const handleAddReview = (newRev: Omit<StoreReview, "id" | "createdAt">) => {
    try {
      // Rating is optional and handles 0: if empty or 0, accepted as 0
      const rawR = Number(newRev.rating);
      const finalRating = (newRev.rating === 0 || isNaN(rawR)) ? 0 : Math.max(0, Math.min(5, Math.round(rawR)));
      const review: StoreReview = {
        ...newRev,
        id: `rev_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        orderId: newRev.orderId || `direct_review_${Date.now()}`,
        rating: finalRating,
        createdAt: new Date().toISOString()
      };

      setReviews((prev) => [review, ...(prev || []).filter((r) => r && r.id !== review.id)]);
      saveReviewToFirestore(review).catch((err) => console.warn("Firestore saveReview error:", err));

      // Dynamically calculate and update the store's average rating and count
      setStores((prevStores) => {
        return (prevStores || []).map((st) => {
          if (!st) return st;
          if (st.id === review.storeId || (st.name && review.storeName && st.name === review.storeName)) {
            const currentStoreReviews = (reviews || []).filter(
              (r) => r && (r.storeId === st.id || (st.name && r.storeName === st.name))
            );
            const storeReviews = [...currentStoreReviews, review];
            const ratedReviews = storeReviews.filter((r) => r && typeof r.rating === "number" && r.rating > 0);
            let newAvg = 0;
            if (ratedReviews.length > 0) {
              const sum = ratedReviews.reduce((acc, curr) => acc + Number(curr.rating), 0);
              newAvg = Number((sum / ratedReviews.length).toFixed(1));
            } else {
              newAvg = 0;
            }
            const updatedStore: Store = {
              ...st,
              rating: newAvg,
              ratingCount: storeReviews.length
            };
            saveStoreToFirestore(updatedStore).catch((err) => console.warn("Firestore saveStore error:", err));
            return updatedStore;
          }
          return st;
        });
      });

      addToastNotification({
        title: "شكراً لتقييمك! ⭐",
        message: `تم إضافة تقييمك لـ (${review.storeName || "صاحب المهنة/المتجر"}) بنجاح.`,
        type: "success"
      });
    } catch (err) {
      console.error("Error in handleAddReview:", err);
    }
  };

  // App Update & Feature Releases State (إشعار التحديث الجديد للمستخدمين)
  const [hasNewUpdate, setHasNewUpdate] = useState<boolean>(() => hasPendingUpdate());
  const [currentAppUpdate, setCurrentAppUpdate] = useState<AppUpdateInfo>(() => getLatestUpdate());
  const [showUpdateModal, setShowUpdateModal] = useState<boolean>(false);
  const [showHomeCustomOrderModal, setShowHomeCustomOrderModal] = useState<boolean>(false);

  useEffect(() => {
    const checkUpdates = () => {
      setHasNewUpdate(hasPendingUpdate());
      setCurrentAppUpdate(getLatestUpdate());
    };
    checkUpdates();
    const unsubscribe = subscribeToUpdates(checkUpdates);
    return () => unsubscribe();
  }, []);

  // Universal background scroll-lock: ensures background screen stays completely motionless whenever any modal/dialog is open
  useEffect(() => {
    const isAnyModalOpen = Boolean(
      showAuthModal ||
      showCustomerArchiveModal ||
      showDoctorsModal ||
      showCraftsmenModal ||
      showManagerSecretModal ||
      showDriverServicesModal ||
      showAccountModal ||
      showAdminPinModal ||
      showSoundModal ||
      showUpdateModal ||
      showHomeCustomOrderModal ||
      storeConflictModal
    );

    if (isAnyModalOpen) {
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
  }, [
    showAuthModal,
    showCustomerArchiveModal,
    showDoctorsModal,
    showCraftsmenModal,
    showManagerSecretModal,
    showDriverServicesModal,
    showAccountModal,
    showAdminPinModal,
    showSoundModal,
    showUpdateModal,
    showHomeCustomOrderModal,
    storeConflictModal
  ]);

  const handleApplyUpdate = async () => {
    acknowledgeUpdate(currentAppUpdate.id);
    setHasNewUpdate(false);
    setShowUpdateModal(false);
    if (typeof window !== "undefined") {
      if ("caches" in window) {
        try {
          const keys = await caches.keys();
          await Promise.all(keys.map((k) => caches.delete(k)));
        } catch (e) {
          console.warn("Cache delete:", e);
        }
      }
      if ("serviceWorker" in navigator) {
        try {
          const regs = await navigator.serviceWorker.getRegistrations();
          for (const reg of regs) {
            await reg.unregister();
          }
        } catch (e) {
          console.warn("SW unregister:", e);
        }
      }
      window.location.reload();
    }
  };

  const handleInAppRefresh = async () => {
    if (isAppRefreshing) return;
    setIsAppRefreshing(true);
    try {
      if (soundEnabled) {
        playOrderAlertSound("chime");
      }

      // 1. Sync stores from localStorage
      const rawStores = localStorage.getItem("tw_stores");
      if (rawStores) {
        try {
          const parsed = JSON.parse(rawStores);
          setStores(ensureInitialStoresPreserved(parsed));
        } catch {}
      }

      // 2. Sync products
      const rawProducts = localStorage.getItem("tw_products");
      if (rawProducts) {
        try {
          setProducts(JSON.parse(rawProducts));
        } catch {}
      }

      // 3. Sync orders and active order
      const rawOrders = localStorage.getItem("tw_orders_list") || localStorage.getItem("tw_all_orders");
      if (rawOrders) {
        try {
          setAllOrders(JSON.parse(rawOrders));
        } catch {}
      }
      const rawActive = localStorage.getItem("tw_active_order");
      if (rawActive) {
        try {
          const act = JSON.parse(rawActive);
          if (act && act.status !== "delivered" && act.status !== "cancelled") {
            setActiveOrder(act);
          }
        } catch {}
      }

      // 4. Trigger background Service Worker update check
      if ("serviceWorker" in navigator) {
        navigator.serviceWorker.ready.then((reg) => {
          reg.update().catch(() => {});
        }).catch(() => {});
      }

      // 5. Broadcast global events so all child components re-render fresh state
      window.dispatchEvent(new CustomEvent("tw_stores_updated"));
      window.dispatchEvent(new CustomEvent("tw_products_updated"));
      window.dispatchEvent(new CustomEvent("tw_orders_updated"));
      window.dispatchEvent(new CustomEvent("tw_doctors_updated"));
      window.dispatchEvent(new CustomEvent("tw_craftsmen_updated"));
      window.dispatchEvent(new CustomEvent("tw_driver_services_updated"));

      addToastNotification({
        title: "تم تحديث البيانات بنجاح 🔄",
        message: "تمت مزامنة أحدث المتاجر والعروض والطلبات داخل التطبيق بنجاح وسرعة فائقة.",
        type: "success"
      });
    } catch (e) {
      console.warn("In-app refresh error:", e);
    } finally {
      setTimeout(() => {
        setIsAppRefreshing(false);
      }, 700);
    }
  };

  const handleFullReload = () => {
    window.location.reload();
  };

  const handleClearCacheReload = async () => {
    if ("caches" in window) {
      try {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      } catch (e) {}
    }
    if ("serviceWorker" in navigator) {
      try {
        const regs = await navigator.serviceWorker.getRegistrations();
        for (const reg of regs) {
          await reg.unregister();
        }
      } catch (e) {}
    }
    window.location.reload();
  };

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabledState(next);
    setSoundEnabled(next);
    if (next) {
      playOrderAlertSound(soundChoice);
    }
  };

  const handleSelectSoundType = (type: SoundType) => {
    setSoundChoice(type);
    setSoundType(type);
    playOrderAlertSound(type);
  };

  const handleRequestNotifPermission = async () => {
    const granted = await requestNotificationPermission();
    setHasNotifPermission(granted);
    if (granted) {
      let role: "admin" | "store" | "driver" | "customer" = "customer";
      let identifier = "";
      if (isAdminMode || userRole === "admin") {
        role = "admin";
      } else if (currentStoreId || userRole === "store_owner") {
        role = "store";
        identifier = currentStoreId || "";
      } else if (isDriverMode || userRole === "driver") {
        role = "driver";
        identifier = localStorage.getItem("tw_driver_phone") || "";
      } else {
        role = "customer";
        identifier = localStorage.getItem("tw_user_phone") || "";
      }

      subscribeToPushNotifications({
        role,
        identifier,
        name: localStorage.getItem("tw_user_name") || "",
      }).catch(console.warn);

      showSystemNotification("تم تفعيل تنبيهات الطلبات 🔔", {
        body: "ستتلقى إشعارات فورية مع ظهور أيقونة التطبيق وصوت الرنين حتى لو كان الهاتف مقفلاً تماماً."
      });
    }
  };

  const handleViewToastOrder = useCallback((order: Order) => {
    clearAllSystemNotifications().catch(() => {});
    if (isAdminMode || userRole === "admin") {
      setIsAdminMode(true);
      setIsDriverMode(false);
      setSelectedStore(null);
      setIsViewingCart(false);
    } else if (isDriverMode || userRole === "driver") {
      setIsDriverMode(true);
      setIsAdminMode(false);
      setSelectedStore(null);
      setIsViewingCart(false);
    } else if (currentStoreId) {
      // already in merchant view
    } else {
      setActiveOrder(order);
      setSelectedStore(null);
      setIsViewingCart(false);
    }
  }, [isAdminMode, isDriverMode, userRole, currentStoreId]);

  // Setup Back Button & PopState Protection to keep app running and handle navigation
  useEffect(() => {
    initHistoryProtection();

    const onPopState = () => {
      const hasOpenModal = 
        showAuthModal || 
        showCustomerArchiveModal || 
        showAdminPinModal || 
        showManagerSecretModal ||
        showSoundModal || 
        showUpdateModal ||
        showHomeCustomOrderModal;

      const closeModal = () => {
        setShowAuthModal(false);
        setShowCustomerArchiveModal(false);
        setShowAdminPinModal(false);
        setShowManagerSecretModal(false);
        setShowSoundModal(false);
        setShowUpdateModal(false);
        setShowHomeCustomOrderModal(false);
      };

      handleAppBackButton({
        hasOpenModal,
        closeModal,
        isViewingCart,
        closeCart: () => setIsViewingCart(false),
        hasSelectedStore: !!selectedStore,
        closeStore: () => setSelectedStore(null),
        hasActiveOrder: !!activeOrder,
        closeActiveOrder: () => setActiveOrder(null),
        isAdminMode,
        isDriverMode,
        currentStoreOwnerId: currentStoreId,
        selectedCategory,
        resetCategory: () => setSelectedCategory("all"),
      }, (msg) => {
        addToastNotification({
          order: { id: "tw-live", storeId: "", storeName: "توصيل القرية", items: [], subtotal: 0, deliveryFee: 0, total: 0, status: "pending", createdAt: new Date().toISOString(), customerName: "", customerPhone: "", addressLandmark: "" },
          title: "تطبيق توصيل القرية 🛵",
          message: msg,
          type: "info"
        });
      });
    };

    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [
    showAuthModal,
    showCustomerArchiveModal,
    showAdminPinModal,
    showSoundModal,
    showUpdateModal,
    showHomeCustomOrderModal,
    activeOrder,
    isViewingCart,
    selectedStore,
    selectedCategory,
    isAdminMode,
    isDriverMode,
    currentStoreId,
    addToastNotification
  ]);

  // Real-time Cross-Window & Same-Window Order Broadcast Listener
  useEffect(() => {
    const recentHandledOrders = new Set<string>();

    const handleOrderEvent = (order: Order) => {
      // Prevent duplicate sounds/toasts for the same order within 3 seconds
      if (recentHandledOrders.has(order.id)) return;
      recentHandledOrders.add(order.id);
      setTimeout(() => recentHandledOrders.delete(order.id), 4000);

      // CRITICAL USER REQUIREMENT:
      // Coordinated notification pipeline:
      // 1. When customer orders -> Only Admin receives alert (order.forwardedToStore === false)
      // 2. When Admin forwards to Store -> Store receives exactly one alert
      // 3. When driver is assigned -> Driver receives exactly one alert
      // 4. When captain picks up order -> Customer receives exactly one alert
      // Customers NEVER receive "new_order" system ringing notifications!

      // Always keep order state updated
      setAllOrders((prev) => {
        if (prev.some((o) => o.id === order.id)) return prev;
        return [order, ...prev];
      });

      const isActualAdmin = isAdminMode || userRole === "admin";
      const isStoreOwner = Boolean(currentStoreId || userRole === "store_owner");
      const isDriver = Boolean(isDriverMode || userRole === "driver");

      // 1. If the order has NOT yet been forwarded to the store by Admin:
      if (order.forwardedToStore === false) {
        // ONLY Administration receives the ringing alert and notification!
        if (!isActualAdmin) {
          return;
        }

        const dedupKey = `admin_new_order_${order.id}`;
        if (!shouldDeliverNotification(dedupKey, 600000)) return;

        playOrderAlertSound("ringtone");
        triggerOrderVibration();
        flashTabTitle(`🔔 (طلب جديد وارد للإدارة #${order.id})`);

        const toastTitle = "🔔 طلب جديد وارد للإدارة!";
        const toastMessage = `طلب #${order.id} من الزبون ${order.customerName} إلى (${order.storeName}) - الإجمالي: ${order.total.toLocaleString()} ل.س`;

        showSystemNotification(toastTitle, {
          body: `متجر: ${order.storeName} | الزبون: ${order.customerName} | الإجمالي: ${order.total.toLocaleString()} ل.س`,
          soundType: "ringtone",
          dedupKey,
          tag: `tw-order-${order.id}`
        });

        addToastNotification({
          order,
          title: toastTitle,
          message: toastMessage,
          type: "new_order",
          targetRole: "admin"
        });
        return;
      }

      // 2. If already forwarded order:
      // Alert Store Owner if this belongs to their store
      if (isStoreOwner && currentStoreId && order.storeId === currentStoreId) {
        const dedupKey = `store_forwarded_${order.id}`;
        if (!shouldDeliverNotification(dedupKey, 600000)) return;

        playOrderAlertSound("ringtone");
        triggerOrderVibration();
        flashTabTitle(`🏪 (طلب جديد وارد لمتجرك!)`);

        const toastTitle = "🏪 طلب جديد وارد لمتجرك!";
        const toastMessage = `طلب جديد #${order.id} بقيمة ${order.total.toLocaleString()} ل.س من الزبون ${order.customerName}`;

        showSystemNotification(toastTitle, {
          body: `طلب #${order.id} | الإجمالي: ${order.total.toLocaleString()} ل.س`,
          soundType: "ringtone",
          dedupKey,
          tag: `tw-order-${order.id}`
        });

        addToastNotification({
          order,
          title: toastTitle,
          message: toastMessage,
          type: "new_order",
          targetRole: "store_owner"
        });
        return;
      }

      // Alert Driver if assigned to them
      const myDriverPhone = cleanPhone(userProfile?.phone);
      const isAssignedDriver = isDriver && Boolean(
        (myDriverPhone && cleanPhone(order.driverPhone) === myDriverPhone) ||
        (userProfile?.name && order.driverName === userProfile.name)
      );

      if (isAssignedDriver) {
        const dedupKey = `driver_assigned_${order.id}`;
        if (!shouldDeliverNotification(dedupKey, 600000)) return;

        playOrderAlertSound("ringtone");
        triggerOrderVibration();

        const toastTitle = "🛵 تم إسناد طلب توصيل إليك!";
        const toastMessage = `طلب #${order.id} من (${order.storeName}) جاهز للاستلام والتوصيل.`;

        showSystemNotification(toastTitle, {
          body: toastMessage,
          soundType: "ringtone",
          dedupKey,
          tag: `tw-order-${order.id}`
        });

        addToastNotification({
          order,
          title: toastTitle,
          message: toastMessage,
          type: "driver_assigned",
          targetRole: "driver"
        });
        return;
      }
    };

    // Handler when Admin forwards an order to the Store
    const handleForwardedOrderEvent = (order: Order) => {
      // Update state
      setAllOrders((prev) =>
        prev.map((o) => (o.id === order.id ? { ...o, forwardedToStore: true, forwardedToStoreAt: order.forwardedToStoreAt } : o))
      );

      // If current user is the target store owner
      const isTargetStore = (currentStoreId && order.storeId === currentStoreId) || (userRole === "store_owner" && (!currentStoreId || order.storeId === currentStoreId));
      if (isTargetStore) {
        const dedupKey = `store_forwarded_${order.id}`;
        if (!shouldDeliverNotification(dedupKey, 600000)) return;

        playOrderAlertSound("ringtone");
        triggerOrderVibration();
        flashTabTitle(`🏪 (طلب جديد محال من الإدارة لمتجرك!)`);

        const toastTitle = "🏪 طلب جديد وارد لمتجرك من الإدارة!";
        const toastMessage = `طلب #${order.id} من الزبون ${order.customerName} بقيمة ${order.total.toLocaleString()} ل.س - تم تدقيقه من الإدارة، يرجى الاعتماد والبدء بالتحضير.`;

        showSystemNotification(toastTitle, {
          body: `طلب #${order.id} | الزبون: ${order.customerName} | الإجمالي: ${order.total.toLocaleString()} ل.س`,
          soundType: "ringtone",
          dedupKey,
          tag: `tw-order-${order.id}`
        });

        addToastNotification({
          order,
          title: toastTitle,
          message: toastMessage,
          type: "new_order",
          targetRole: "store_owner"
        });
      }
    };

    // 1. Same-window custom event listeners
    const onCustomOrderEvent = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent.detail && customEvent.detail.order) {
        handleOrderEvent(customEvent.detail.order);
      }
    };
    window.addEventListener("tw_new_order_event", onCustomOrderEvent);

    const onCustomForwardedEvent = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent.detail && customEvent.detail.order) {
        handleForwardedOrderEvent(customEvent.detail.order);
      }
    };
    window.addEventListener("tw_order_forwarded_event", onCustomForwardedEvent);

    // 2. Cross-tab BroadcastChannel listener
    const channel = getOrderBroadcastChannel();
    if (channel) {
      channel.onmessage = (event) => {
        if (event.data && event.data.type === "NEW_ORDER" && event.data.order) {
          handleOrderEvent(event.data.order);
        } else if (event.data && event.data.type === "ORDER_FORWARDED_TO_STORE" && event.data.order) {
          handleForwardedOrderEvent(event.data.order);
        }
      };
    }

    // 3. Storage event listener (universal fallback across all browser tabs)
    const onStorageEvent = (e: StorageEvent) => {
      if (e.key === "tw_last_broadcast_order" && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          if (parsed && parsed.order) {
            handleOrderEvent(parsed.order);
          }
        } catch {}
      } else if (e.key === "tw_last_forwarded_order" && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          if (parsed && parsed.order) {
            handleForwardedOrderEvent(parsed.order);
          }
        } catch {}
      }
    };
    window.addEventListener("storage", onStorageEvent);

    return () => {
      window.removeEventListener("tw_new_order_event", onCustomOrderEvent);
      window.removeEventListener("tw_order_forwarded_event", onCustomForwardedEvent);
      window.removeEventListener("storage", onStorageEvent);
      if (channel) {
        channel.onmessage = null;
      }
    };
  }, [addToastNotification, isAdminMode, isDriverMode, userRole, currentStoreId, stores]);

  // Auto-scroll to top on view changes
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [selectedStore, isViewingCart, activeOrder, isAdminMode, isDriverMode]);

  // Synchronize Storage
  useEffect(() => {
    localStorage.setItem("tw_stores", JSON.stringify(stores));
  }, [stores]);

  useEffect(() => {
    localStorage.setItem("tw_products", JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem("tw_categories", JSON.stringify(categories));
  }, [categories]);

  useEffect(() => {
    localStorage.setItem("tw_map_nodes", JSON.stringify(mapNodes));
  }, [mapNodes]);

  useEffect(() => {
    localStorage.setItem("tw_cart_items", JSON.stringify(cartItems));
  }, [cartItems]);

  // Keep existing cart items synchronized live whenever store-wide or product discounts change
  useEffect(() => {
    setCartItems((prev) => {
      if (prev.length === 0) return prev;
      let changed = false;
      const next = prev.map((item) => {
        const latestProduct = products.find((p) => p.id === item.product.id) || item.product;
        const latestStore = stores.find((s) => s.id === latestProduct.storeId);
        const latestSize = item.selectedSize && latestProduct.sizes
          ? latestProduct.sizes.find((sz) => sz.name === item.selectedSize?.name) || item.selectedSize
          : item.selectedSize;
        const pricing = getCartItemPricing(
          latestProduct,
          latestStore,
          latestSize,
          item.selectedAdditions || []
        );
        const nextOriginal = pricing.hasDiscount ? pricing.originalTotalItemPrice : undefined;
        const nextDiscount = pricing.hasDiscount ? pricing.discountPercent : undefined;

        if (
          item.totalItemPrice !== pricing.totalItemPrice ||
          item.originalItemPrice !== nextOriginal ||
          item.appliedDiscountPercent !== nextDiscount ||
          item.product.price !== latestProduct.price ||
          item.product.originalPrice !== latestProduct.originalPrice
        ) {
          changed = true;
          return {
            ...item,
            product: latestProduct,
            selectedSize: latestSize,
            totalItemPrice: pricing.totalItemPrice,
            originalItemPrice: nextOriginal,
            appliedDiscountPercent: nextDiscount
          };
        }
        return item;
      });
      return changed ? next : prev;
    });
  }, [stores, products]);

  useEffect(() => {
    try {
      localStorage.setItem("tw_drivers_list", JSON.stringify(driversList));
      localStorage.setItem("tw_drivers", JSON.stringify(driversList));
    } catch {}
  }, [driversList]);

  useEffect(() => {
    localStorage.setItem("tw_viewing_admin", String(isAdminMode));
  }, [isAdminMode]);

  useEffect(() => {
    localStorage.setItem("tw_viewing_driver", String(isDriverMode));
  }, [isDriverMode]);

  useEffect(() => {
    if (currentStoreId) {
      localStorage.setItem("tw_current_store_id", currentStoreId);
    } else {
      localStorage.removeItem("tw_current_store_id");
    }
  }, [currentStoreId]);

  useEffect(() => {
    if (activeOrder) {
      localStorage.setItem("tw_active_order", JSON.stringify(activeOrder));
    } else {
      localStorage.removeItem("tw_active_order");
    }
  }, [activeOrder]);

  useEffect(() => {
    localStorage.setItem("tw_orders_list", JSON.stringify(allOrders));
  }, [allOrders]);

  // Dynamic Live Sync: Keep active customer order updated with assigned driver & status in real-time
  useEffect(() => {
    if (activeOrder) {
      const fresh = allOrders.find((o) => o.id === activeOrder.id);
      if (
        fresh &&
        (fresh.status !== activeOrder.status ||
          fresh.driverName !== activeOrder.driverName ||
          fresh.driverPhone !== activeOrder.driverPhone ||
          fresh.driverVehicle !== activeOrder.driverVehicle)
      ) {
        // If order status changed, notify customer with status bar icon, chime & vibration
        if (fresh.status !== activeOrder.status) {
          let statusTitle = `تحديث طلبك #${fresh.id}`;
          let statusMsg = "";
          if (fresh.status === "accepted") {
            statusTitle = `📋 تم قبول طلبك #${fresh.id}`;
            statusMsg = `تم تأكيد وقبول طلبك من متجر (${fresh.storeName}).`;
          } else if (fresh.status === "preparing") {
            statusTitle = `🍳 جاري تجهيز طلبك #${fresh.id}`;
            statusMsg = `بدأ متجر (${fresh.storeName}) بتجهيز طلبك وسيتم تسليمه للكابتن قريباً.`;
          } else if (fresh.status === "picked_up") {
            statusTitle = `🛵 طلبك #${fresh.id} خرج للتوصيل!`;
            statusMsg = fresh.driverName 
              ? `الكابتن (${fresh.driverName}) استلم طلبك من متجر (${fresh.storeName}) وهو في الطريق إليك الآن.` 
              : `الكابتن استلم طلبك من متجر (${fresh.storeName}) وهو في الطريق إليك الآن.`;
          } else if (fresh.status === "delivered") {
            statusTitle = `🎉 تم تسليم طلبك #${fresh.id} بنجاح!`;
            statusMsg = "تم تأكيد التسليم ومطابقة كود الأمان بنجاح. شكراً لاختيارك توصيل!";
          } else if (fresh.status === "cancelled") {
            statusTitle = `❌ تم إلغاء طلبك #${fresh.id}`;
            statusMsg = (fresh as any).cancellationReason || "تم إلغاء الطلب من قبل المتجر أو الإدارة.";
          }

          if (statusMsg) {
            const dedupKey = `customer_status_${fresh.id}_${fresh.status}`;
            if (shouldDeliverNotification(dedupKey, 300000)) {
              if (fresh.status === "picked_up") {
                playOrderAlertSound("ringtone");
                triggerOrderVibration();
                flashTabTitle(`🛵 طلبك #${fresh.id} مع الكابتن الآن!`);
                showSystemNotification(statusTitle, {
                  body: statusMsg,
                  soundType: "ringtone",
                  dedupKey,
                  tag: `tw-order-${fresh.id}`
                });
              } else {
                playOrderAlertSound("chime");
                triggerOrderVibration();
              }

              addToastNotification({
                order: fresh,
                title: statusTitle,
                message: statusMsg,
                type: fresh.status === "delivered" ? "success" : "status_change",
                targetRole: "customer",
                dedupKey
              });
            }
          }
        } else if (fresh.driverName && !activeOrder.driverName) {
          const driverDedup = `driver_assigned_cust_${fresh.id}`;
          if (shouldDeliverNotification(driverDedup, 300000)) {
            addToastNotification({
              order: fresh,
              title: `🛵 تم تعيين كابتن التوصيل لطلبك #${fresh.id}`,
              message: `الكابتن (${fresh.driverName}) سيتولى نقل وتوصيل طلبك.`,
              type: "driver_assigned",
              targetRole: "customer",
              dedupKey: driverDedup
            });
          }
        }

        // If order was delivered or cancelled, remove from activeOrder so it disappears from customer tracking view and moves to archive
        if (fresh.status === "delivered" || fresh.status === "cancelled") {
          setActiveOrder(null);
          localStorage.removeItem("tw_active_order");
          recordCustomerOrderId(fresh.id);
        } else {
          setActiveOrder(fresh);
        }
        if (typeof window !== "undefined") {
          localStorage.setItem(`tw_customer_seen_status_${fresh.id}`, fresh.status);
        }
      }
    }
  }, [allOrders]);

  // Handlers for store registration and management with instant local update + Firebase & server persistence
  const handleAddNewStore = async (newStore: Store) => {
    setStores((prev) => {
      const filtered = prev.filter((s) => s.id !== newStore.id && (!s.ownerPhone || s.ownerPhone !== newStore.ownerPhone));
      return [newStore, ...filtered];
    });
    addToastNotification({
      title: "تم إرسال طلب تسجيل المتجر 🏪",
      message: `طلب تسجيل متجر "${newStore.name}" قيد مراجعة واعتماد الإدارة!`,
      type: "info"
    });
    await Promise.allSettled([
      saveStoreToFirestore(newStore),
      registerStoreOnServer(newStore)
    ]);
  };

  const handleUpdateStore = async (updatedStore: Store) => {
    const prevStore = stores.find((item) => item.id === updatedStore.id);
    let sanitizedStore = { ...updatedStore };
    if (sanitizedStore.isApproved !== false && sanitizedStore.description && (sanitizedStore.description.includes("بانتظار اعتماد") || sanitizedStore.description.includes("بانتظار الاعتماد"))) {
      const isFood = sanitizedStore.category === "food" || (sanitizedStore.name && (sanitizedStore.name.includes("مواد") || sanitizedStore.name.includes("سوبرماركت")));
      const isFuel = sanitizedStore.category === "fuel";
      sanitizedStore.description = isFuel
        ? "مركز معتمد لتوصيل أسطوانات الغاز المنزلي والمحروقات بالمنصة"
        : isFood
        ? "متجر مواد غذائية وتموينية طازجة معتمد في المنصة"
        : "متجر معتمد ونشط في المنصة";
    }
    setStores((prev) => prev.map((item) => (item.id === sanitizedStore.id ? sanitizedStore : item)));
    setSelectedStore((curr) => (curr && curr.id === sanitizedStore.id ? sanitizedStore : curr));

    // Accurate contextual notifications for store actions:
    if (sanitizedStore.isHidden === true && (!prevStore || !prevStore.isHidden)) {
      addToastNotification({
        title: "تم إخفاء المتجر عن الزبائن 🔒",
        message: `تم إخفاء متجر "${sanitizedStore.name}" بنجاح ولن يظهر للزبائن في التطبيق حتى تقوم بإظهاره.`,
        type: "warning"
      });
    } else if (!sanitizedStore.isHidden && prevStore?.isHidden === true) {
      addToastNotification({
        title: "تم إظهار المتجر للزبائن 👁️",
        message: `تم إظهار متجر "${sanitizedStore.name}" بنجاح وأصبح مرئياً ونشطاً لجميع الزبائن.`,
        type: "info"
      });
    } else if (sanitizedStore.status === "closed" && prevStore?.status !== "closed") {
      addToastNotification({
        title: "تم إغلاق المتجر مؤقتاً 🔴",
        message: `تم إغلاق متجر "${sanitizedStore.name}" مؤقتاً ولن يستقبل طلبات جديدة من الزبائن.`,
        type: "warning"
      });
    } else if (sanitizedStore.status === "open" && prevStore?.status === "closed") {
      addToastNotification({
        title: "تم فتح المتجر بنجاح 🟢",
        message: `تم فتح متجر "${sanitizedStore.name}" وهو متاح وجاهز لاستقبال طلبات الزبائن.`,
        type: "info"
      });
    } else if (sanitizedStore.isApproved === true && prevStore?.isApproved === false) {
      notifiedPendingStoresRef.current.add(sanitizedStore.id);
      try {
        localStorage.setItem(
          "tw_notified_pending_store_ids",
          JSON.stringify(Array.from(notifiedPendingStoresRef.current))
        );
      } catch {}
      addToastNotification({
        title: "تم اعتماد المتجر بنجاح ✅",
        message: `تمت الموافقة على اعتماد متجر "${sanitizedStore.name}" وأصبح مرئياً لجميع الزبائن.`,
        type: "info"
      });
    } else if (sanitizedStore.isApproved === false && prevStore?.isApproved !== false) {
      addToastNotification({
        title: "تم تعليق اعتماد المتجر ⏳",
        message: `تم إلغاء تفعيل متجر "${sanitizedStore.name}" وإخفاؤه عن الزبائن لحين المراجعة.`,
        type: "warning"
      });
    } else if (
      prevStore &&
      (
        (prevStore.tickerAnnouncement || "").trim() !== (sanitizedStore.tickerAnnouncement || "").trim() ||
        getStoreDiscountPercent(prevStore) !== getStoreDiscountPercent(sanitizedStore)
      ) &&
      !(sanitizedStore.tickerAnnouncement || "").trim() &&
      getStoreDiscountPercent(sanitizedStore) === 0
    ) {
      addToastNotification({
        title: "تم إلغاء العرض والخصم",
        message: `تم حذف عرض وخصم متجر "${sanitizedStore.name}" وعادت أسعار المنتجات لوضعها الطبيعي.`,
        type: "warning"
      });
    } else if (
      prevStore &&
      (
        (prevStore.tickerAnnouncement || "").trim() !== (sanitizedStore.tickerAnnouncement || "").trim() ||
        getStoreDiscountPercent(prevStore) !== getStoreDiscountPercent(sanitizedStore)
      ) &&
      (Boolean((sanitizedStore.tickerAnnouncement || "").trim()) || getStoreDiscountPercent(sanitizedStore) > 0)
    ) {
      const nextPct = getStoreDiscountPercent(sanitizedStore);
      addToastNotification({
        title: nextPct > 0 ? `تم تفعيل خصم ${nextPct}%` : "تم تحديث شريط العروض",
        message: nextPct > 0
          ? `تمت مزامنة خصم ${nextPct}% على جميع منتجات متجر "${sanitizedStore.name}" (قبل وبعد الخصم).`
          : `يظهر الآن عرض متجر "${sanitizedStore.name}" في شريط العروض للزبائن.`,
        type: "success"
      });
    } else if (prevStore && JSON.stringify(prevStore) !== JSON.stringify(sanitizedStore)) {
      addToastNotification({
        title: "تم تحديث بيانات المتجر 🏪",
        message: `تم حفظ التعديلات على متجر "${sanitizedStore.name}" بنجاح.`,
        type: "info"
      });
    }

    await Promise.allSettled([
      saveStoreToFirestore(sanitizedStore),
      updateStoreOnServer(sanitizedStore)
    ]);
  };

  const handleDeleteStore = async (storeId: string) => {
    try {
      const raw = localStorage.getItem("tw_deleted_store_ids");
      const currentDeleted: string[] = raw ? JSON.parse(raw) : [];
      if (!currentDeleted.includes(storeId)) {
        currentDeleted.push(storeId);
        localStorage.setItem("tw_deleted_store_ids", JSON.stringify(currentDeleted));
      }
    } catch (e) {}

    // Never re-alert about deleted stores
    notifiedPendingStoresRef.current.add(storeId);
    try {
      localStorage.setItem(
        "tw_notified_pending_store_ids",
        JSON.stringify(Array.from(notifiedPendingStoresRef.current))
      );
    } catch {}

    setStores((prev) => prev.filter((item) => item.id !== storeId));
    if (selectedStore?.id === storeId) {
      setSelectedStore(null);
    }

    await Promise.allSettled([
      deleteStoreFromFirestore(storeId),
      deleteStoreOnServer(storeId)
    ]);
  };

  // Product management handlers
  const handleAddNewProduct = async (product: Product) => {
    setProducts((prev) => [...prev, product]);
    if (product.isApproved === false || product.approvalStatus === "pending") {
      addToastNotification({
        title: "تم إرسال الصنف للاعتماد ⏳",
        message: `تم رفع الصنف "${product.name}" بنجاح وهو بانتظار مراجعة واعتماد الإدارة ليظهر للزبائن.`,
        type: "info"
      });
    } else {
      addToastNotification({
        title: "تمت إضافة الصنف بنجاح 🍽️",
        message: `الصنف "${product.name}" متاح ومعروض الآن للزبائن.`,
        type: "info"
      });
    }
    await Promise.allSettled([
      saveProductToFirestore(product),
      saveProductOnServer(product)
    ]);
  };

  const handleUpdateProduct = async (product: Product) => {
    const prevProduct = products.find((item) => item.id === product.id);
    setProducts((prev) => prev.map((item) => (item.id === product.id ? product : item)));

    // Accurate contextual notifications for product actions:
    // 1. Check if hiding the product
    if (product.isHidden === true && (!prevProduct || !prevProduct.isHidden)) {
      addToastNotification({
        title: "تم إخفاء الصنف بنجاح 🔒",
        message: `تم إخفاء صنف "${product.name}" عن الزبائن ولن يظهر في المتجر حتى تقوم بإظهاره مجدداً.`,
        type: "warning"
      });
    }
    // 2. Check if showing a previously hidden product
    else if (!product.isHidden && prevProduct?.isHidden === true) {
      addToastNotification({
        title: "تم إظهار الصنف للزبائن 👁️",
        message: `تم إظهار صنف "${product.name}" بنجاح وأصبح معروضاً للزبائن الآن.`,
        type: "info"
      });
    }
    // 3. Check if approving a pending or unapproved product
    else if (
      product.approvalStatus === "approved" &&
      product.isApproved === true &&
      (!prevProduct || prevProduct.isApproved === false || prevProduct.approvalStatus !== "approved")
    ) {
      addToastNotification({
        title: "تم اعتماد الصنف بنجاح ✅",
        message: `تمت الموافقة على عرض "${product.name}" وأصبح مرئياً لجميع الزبائن.`,
        type: "info"
      });
    }
    // 4. Check if rejected
    else if (product.approvalStatus === "rejected" && (!prevProduct || prevProduct.approvalStatus !== "rejected")) {
      addToastNotification({
        title: "تم رفض الصنف ❌",
        message: `تم رفض صنف "${product.name}" (${product.rejectionReason || "يرجى تعديل البيانات"}).`,
        type: "warning"
      });
    }
    // 5. Normal product details update (name, price, image, description, sizes...)
    else {
      addToastNotification({
        title: "تم تحديث الصنف بنجاح ✏️",
        message: `تم حفظ التعديلات على صنف "${product.name}".`,
        type: "info"
      });
    }

    await Promise.allSettled([
      saveProductToFirestore(product),
      updateProductOnServer(product)
    ]);
  };

  const handleDeleteProduct = async (productId: string) => {
    try {
      const raw = localStorage.getItem("tw_deleted_product_ids");
      const currentDeleted: string[] = raw ? JSON.parse(raw) : [];
      if (!currentDeleted.includes(productId)) {
        currentDeleted.push(productId);
        localStorage.setItem("tw_deleted_product_ids", JSON.stringify(currentDeleted));
      }
    } catch (e) {}

    setProducts((prev) => prev.filter((item) => item.id !== productId));
    await Promise.allSettled([
      deleteProductFromFirestore(productId),
      deleteProductOnServer(productId)
    ]);
  };

  // Driver Fleet Management Handlers
  const handleAddNewDriver = async (driver: DriverMember) => {
    // Unmark from deleted list if previously deleted
    try {
      const deletedDrivers: string[] = JSON.parse(localStorage.getItem("tw_deleted_driver_ids") || "[]");
      localStorage.setItem("tw_deleted_driver_ids", JSON.stringify(deletedDrivers.filter(id => id !== driver.id)));
    } catch {}

    setDriversList((prev) => {
      const updated = [...prev.filter((d) => d.id !== driver.id), driver];
      try {
        localStorage.setItem("tw_drivers_list", JSON.stringify(updated));
        localStorage.setItem("tw_drivers", JSON.stringify(updated));
      } catch {}
      return updated;
    });

    addToastNotification({
      title: "تمت إضافة وتفعيل الكابتن بنجاح 🛵",
      message: `تم تسجيل الكابتن "${driver.name}" في الأسطول وتفعيله فوراً لتسجيل الدخول واستقبال الطلبات.`,
      type: "success"
    });

    // NOTE: Fleet captains are internal delivery staff and should NEVER be added to customer-facing 'drivers' marketplace services.
    // Ensure any previously generated store for this driver is purged:
    const cleanP = (p?: string) => (p || "").replace(/[^0-9]/g, "");
    const targetPhone = cleanP(driver.phone);
    const driverStoreId = driver.id === "driver_hamza" ? "service_hamza_oweir" : "service_driver_" + driver.id.replace(/[^a-zA-Z0-9_]/g, "_");

    setStores((prev) => {
      const filtered = prev.filter(s => {
        if (s.id === driverStoreId) return false;
        if (driver.id === "driver_hamza" && s.id === "service_hamza_oweir") return false;
        if (s.id.startsWith("service_driver_") && s.id.includes(driver.id)) return false;
        if (s.category === "drivers" && targetPhone && cleanP(s.contactPhone) === targetPhone) return false;
        return true;
      });
      try {
        localStorage.setItem("tw_stores", JSON.stringify(filtered));
      } catch {}
      return filtered;
    });

    await Promise.allSettled([
      saveDriverToFirestore(driver),
      saveDriverOnServer(driver),
      deleteStoreFromFirestore(driverStoreId).catch(() => {}),
      deleteStoreOnServer(driverStoreId).catch(() => {})
    ]);
  };

  const handleUpdateDriver = async (driver: DriverMember) => {
    const prevDriver = driversList.find((d) => d.id === driver.id);

    setDriversList((prev) => {
      const updated = prev.map((d) => (d.id === driver.id ? driver : d));
      try {
        localStorage.setItem("tw_drivers_list", JSON.stringify(updated));
        localStorage.setItem("tw_drivers", JSON.stringify(updated));
      } catch {}
      return updated;
    });

    // Ensure any legacy store cards for this driver are removed from stores
    const cleanP = (p?: string) => (p || "").replace(/[^0-9]/g, "");
    const targetPhone = cleanP(driver.phone);
    const driverStoreId = driver.id === "driver_hamza" ? "service_hamza_oweir" : "service_driver_" + driver.id.replace(/[^a-zA-Z0-9_]/g, "_");

    setStores((prev) => {
      const filtered = prev.filter(s => {
        if (s.id === driverStoreId) return false;
        if (driver.id === "driver_hamza" && s.id === "service_hamza_oweir") return false;
        if (s.id.startsWith("service_driver_") && s.id.includes(driver.id)) return false;
        if (s.category === "drivers" && targetPhone && cleanP(s.contactPhone) === targetPhone) return false;
        return true;
      });
      try {
        localStorage.setItem("tw_stores", JSON.stringify(filtered));
      } catch {}
      return filtered;
    });

    // Contextual toast notifications for driver changes:
    if (driver.isHidden === true && (!prevDriver || !prevDriver.isHidden)) {
      addToastNotification({
        title: "تم إخفاء الكابتن 🔒",
        message: `تم إخفاء الكابتن "${driver.name}" عن المنصة ولن يستقبل طلبات جديدة.`,
        type: "warning"
      });
    } else if (!driver.isHidden && prevDriver?.isHidden === true) {
      addToastNotification({
        title: "تم إظهار الكابتن 👁️",
        message: `تم تفعيل ظهور الكابتن "${driver.name}" وأصبح مرئياً ومتاحاً في أسطول التوصيل.`,
        type: "info"
      });
    } else if (driver.status === "offline" && prevDriver?.status !== "offline") {
      addToastNotification({
        title: "تم ضبط الكابتن: غير متصل ⛔",
        message: `الكابتن "${driver.name}" غير متصل حالياً وتم إيقاف استقبال الطلبات له مؤقتاً.`,
        type: "warning"
      });
    } else if (driver.status === "available" && prevDriver?.status !== "available") {
      addToastNotification({
        title: "تم تفعيل جاهزية الكابتن 🛵",
        message: `الكابتن "${driver.name}" متاح الآن وجاهز لاستقبال وتوصيل الطلبات.`,
        type: "info"
      });
    } else if (driver.status === "busy" && prevDriver?.status !== "busy") {
      addToastNotification({
        title: "تم ضبط الكابتن: مشغول ⏳",
        message: `الكابتن "${driver.name}" قيد توصيل طلب حالياً (مشغول).`,
        type: "info"
      });
    } else {
      addToastNotification({
        title: "تم حفظ بيانات الكابتن ✅",
        message: `تم حفظ تعديلات بيانات الكابتن "${driver.name}" بنجاح.`,
        type: "info"
      });
    }

    const tasks: Promise<any>[] = [
      saveDriverToFirestore(driver),
      updateDriverOnServer(driver),
      deleteStoreFromFirestore(driverStoreId).catch(() => {}),
      deleteStoreOnServer(driverStoreId).catch(() => {})
    ];
    await Promise.allSettled(tasks);
  };

  const handleDeleteDriver = async (driverId: string) => {
    // 1. Mark driverId as deleted
    try {
      const deletedDrivers: string[] = JSON.parse(localStorage.getItem("tw_deleted_driver_ids") || "[]");
      if (!deletedDrivers.includes(driverId)) {
        deletedDrivers.push(driverId);
        localStorage.setItem("tw_deleted_driver_ids", JSON.stringify(deletedDrivers));
      }
    } catch {}

    // 2. Remove from driversList
    setDriversList((prev) => {
      const updated = prev.filter((d) => d.id !== driverId);
      try {
        localStorage.setItem("tw_drivers_list", JSON.stringify(updated));
        localStorage.setItem("tw_drivers", JSON.stringify(updated));
      } catch {}
      return updated;
    });

    // 3. Remove associated store from stores state and localStorage
    const removedStoreIds: string[] = [];
    setStores((prev) => {
      const nextStores = prev.filter((s) => {
        const isMatch =
          s.id === `service_driver_${driverId}` ||
          (driverId === "driver_hamza" && s.id === "service_hamza_oweir") ||
          (s.category === "drivers" && s.id.includes(driverId));
        if (isMatch) {
          removedStoreIds.push(s.id);
          return false;
        }
        return true;
      });

      try {
        localStorage.setItem("tw_stores", JSON.stringify(nextStores));
      } catch {}
      return nextStores;
    });

    // 4. Mark removed store IDs as deleted
    try {
      const deletedStores: string[] = JSON.parse(localStorage.getItem("tw_deleted_store_ids") || "[]");
      removedStoreIds.forEach(id => {
        if (!deletedStores.includes(id)) deletedStores.push(id);
      });
      if (driverId === "driver_hamza" && !deletedStores.includes("service_hamza_oweir")) {
        deletedStores.push("service_hamza_oweir");
      }
      localStorage.setItem("tw_deleted_store_ids", JSON.stringify(deletedStores));
    } catch {}

    addToastNotification({
      title: "تم حذف الكابتن بنجاح 🗑️",
      message: "تم حذف الكابتن نهائياً وإزالته من أسطول التوصيل.",
      type: "info"
    });

    const tasks: Promise<any>[] = [
      deleteDriverFromFirestore(driverId),
      deleteDriverOnServer(driverId)
    ];
    removedStoreIds.forEach(id => {
      tasks.push(deleteStoreFromFirestore(id));
      tasks.push(deleteStoreOnServer(id));
    });
    if (driverId === "driver_hamza") {
      tasks.push(deleteStoreFromFirestore("service_hamza_oweir"));
      tasks.push(deleteStoreOnServer("service_hamza_oweir"));
    }
    await Promise.allSettled(tasks);
  };

  // Category Management Handlers (Admin dynamic categories: meat, clothes, etc.)
  const handleAddNewCategory = async (category: Category) => {
    // Clear from deleted category IDs if re-added
    try {
      const rawDeleted = localStorage.getItem("tw_deleted_category_ids");
      if (rawDeleted) {
        const deletedIds: string[] = JSON.parse(rawDeleted);
        const filtered = deletedIds.filter((id) => id !== category.id);
        localStorage.setItem("tw_deleted_category_ids", JSON.stringify(filtered));
      }
    } catch (e) {}

    let updatedList: Category[] = [];
    setCategories((prev) => {
      if (prev.some((c) => c.id === category.id)) {
        updatedList = prev.map((c) => (c.id === category.id ? category : c));
      } else {
        updatedList = [...prev, category];
      }
      try {
        localStorage.setItem("tw_categories", JSON.stringify(updatedList));
      } catch (e) {}
      return updatedList;
    });

    addToastNotification({
      title: "تمت إضافة التصنيف الرئيسي بنجاح 🏷️",
      message: `أصبح تصنيف "${category.label}" متاحاً الآن في شريط تصفح القرية والمتاجر.`,
      type: "success"
    });

    const finalList = updatedList.length > 0 ? updatedList : [...categories, category];
    await Promise.allSettled([
      saveCategoryToFirestore(category),
      syncCategoriesToFirestore(finalList),
      saveCategoryOnServer(category),
      reorderCategoriesOnServer(finalList)
    ]);
  };

  const handleUpdateCategory = async (category: Category) => {
    const prevCat = categories.find((c) => c.id === category.id);
    let updatedList: Category[] = [];
    setCategories((prev) => {
      updatedList = prev.map((c) => (c.id === category.id ? category : c));
      try {
        localStorage.setItem("tw_categories", JSON.stringify(updatedList));
      } catch (e) {}
      return updatedList;
    });

    if (category.isHidden === true && (!prevCat || !prevCat.isHidden)) {
      addToastNotification({
        title: "تم إخفاء التصنيف بنجاح 🔒",
        message: `تم إخفاء تصنيف "${category.label}" عن شريط الصفحة الرئيسية للزبائن.`,
        type: "warning"
      });
    } else if (!category.isHidden && prevCat?.isHidden === true) {
      addToastNotification({
        title: "تم إظهار التصنيف للزبائن 👁️",
        message: `تم إظهار تصنيف "${category.label}" وأصبح معروضاً في شريط الصفحة الرئيسية.`,
        type: "info"
      });
    } else {
      addToastNotification({
        title: "تم تحديث التصنيف ✅",
        message: `تم حفظ تعديلات تصنيف "${category.label}".`,
        type: "info"
      });
    }

    const finalList = updatedList.length > 0 ? updatedList : categories.map((c) => (c.id === category.id ? category : c));
    await Promise.allSettled([
      saveCategoryToFirestore(category),
      syncCategoriesToFirestore(finalList),
      saveCategoryOnServer(category),
      reorderCategoriesOnServer(finalList)
    ]);
  };

  const handleDeleteCategory = async (categoryId: string) => {
    // 1. Mark as permanently deleted in local cache
    let deletedIds: string[] = ["cat_mtuj2s13ho2"];
    try {
      const rawDeleted = localStorage.getItem("tw_deleted_category_ids");
      if (rawDeleted) {
        const parsed = JSON.parse(rawDeleted);
        if (Array.isArray(parsed)) deletedIds = Array.from(new Set([...deletedIds, ...parsed]));
      }
    } catch (e) {}
    if (!deletedIds.includes(categoryId)) {
      deletedIds.push(categoryId);
    }
    try {
      localStorage.setItem("tw_deleted_category_ids", JSON.stringify(deletedIds));
    } catch (e) {}

    // 2. Synchronously filter state
    const nextList = categories.filter((c) => c.id !== categoryId && c.id !== "cat_mtuj2s13ho2");
    setCategories(nextList);
    try {
      localStorage.setItem("tw_categories", JSON.stringify(nextList));
    } catch (e) {}

    // 3. Store Safety: Reassign any stores assigned to this category so they never become orphaned or invisible
    const fallbackCategory = (categoryId.includes("cloth") || categoryId.includes("mtuj2s13ho2")) ? "clothes" : "supermarkets";
    const affectedStores = stores.filter((s) => s.category === categoryId);
    if (affectedStores.length > 0) {
      const updatedStores = stores.map((s) => (s.category === categoryId ? { ...s, category: fallbackCategory } : s));
      setStores(updatedStores);
      try {
        localStorage.setItem("tw_stores", JSON.stringify(updatedStores));
      } catch (e) {}
      // Sync each affected store to backend and firestore
      for (const st of affectedStores) {
        handleUpdateStore({ ...st, category: fallbackCategory });
      }
    }

    addToastNotification({
      title: "تم حذف التصنيف 🗑️",
      message: affectedStores.length > 0
        ? `تم حذف التصنيف، ونقل ${affectedStores.length} متجر مرتبط تلقائياً لتصنيف نشط لحمايتها من الاختفاء.`
        : "تم حذف التصنيف بنجاح من شريط المنصة والمتاجر.",
      type: "info"
    });

    // 4. Persist deletion across Firestore and Node server
    await Promise.allSettled([
      deleteCategoryFromFirestore(categoryId),
      syncCategoriesToFirestore(nextList),
      deleteCategoryOnServer(categoryId),
      reorderCategoriesOnServer(nextList)
    ]);
  };

  const handleReorderCategories = async (newCategories: Category[]) => {
    setCategories(newCategories);
    try {
      localStorage.setItem("tw_categories", JSON.stringify(newCategories));
    } catch (e) {}

    addToastNotification({
      title: "تم حفظ ترتيب التصنيفات ↕️",
      message: "تم تحديث ترتيب ظهور التصنيفات في شريط تصفح القرية.",
      type: "info"
    });

    await Promise.allSettled([
      syncCategoriesToFirestore(newCategories),
      reorderCategoriesOnServer(newCategories)
    ]);
  };

  // Firebase Firestore Real-Time Subscriptions (Synchronize Orders, Stores, Products, Drivers, Reviews across all users)
  useEffect(() => {
    // 0. Test connection safely according to Firebase skill
    testFirestoreConnection().catch(() => {});

    // 1. Seed initial sample data to Firestore if not already present
    seedInitialFirestoreData().catch((err) => console.warn("Firestore seed notice:", err));

    // 2. Real-time orders listener
    const unsubOrders = subscribeToOrders((cloudOrders) => {
      if (!cloudOrders) return;
      if (cloudOrders.length === 0) {
        setAllOrders((prev) => {
          if (prev.length === 0) return prev;
          localStorage.setItem("tw_orders", JSON.stringify([]));
          localStorage.setItem("tw_orders_list", JSON.stringify([]));
          localStorage.setItem("tw_all_orders", JSON.stringify([]));
          return [];
        });
        return;
      }

      // On first load, mark all existing orders as notified so no alert storm occurs
      if (!isInitialLoadDoneRef.current) {
        cloudOrders.forEach((o) => notifiedOrdersRef.current.add(o.id));
        isInitialLoadDoneRef.current = true;
      }

      setAllOrders((prev) => {
        const prevMap = new Map(prev.map((o) => [o.id, o]));
        let hasChanges = false;
        const newOrders: Order[] = [];
        const newlyAssignedDriverOrders: Order[] = [];
        const newlyForwardedStoreOrders: Order[] = [];

        const uPhone = cleanPhone(userProfile?.phone);

        // Resolve current store details for store owner matching
        const matchedMyStore = stores.find((s) => 
          (currentStoreId && s.id === currentStoreId) ||
          (userProfile?.storeId && s.id === userProfile.storeId) ||
          (uPhone && (cleanPhone(s.ownerPhone) === uPhone || cleanPhone(s.contactPhone) === uPhone))
        );
        const myStoreId = currentStoreId || userProfile?.storeId || matchedMyStore?.id;
        const myStoreName = normalizeArabic(matchedMyStore?.name || userProfile?.name);

        for (const co of cloudOrders) {
          const existing = prevMap.get(co.id);
          if (!existing) {
            hasChanges = true;
            if (!notifiedOrdersRef.current.has(co.id)) {
              newOrders.push(co);
              notifiedOrdersRef.current.add(co.id);
            }
          } else if (
            existing.status !== co.status ||
            existing.driverId !== co.driverId ||
            existing.driverName !== co.driverName ||
            existing.forwardedToStore !== co.forwardedToStore
          ) {
            hasChanges = true;

            // Check if this order was assigned to the logged-in driver by the administration
            const isMeDriver = (userRole === "driver" || isDriverMode) && (
              (co.driverPhone && cleanPhone(co.driverPhone) === uPhone) ||
              (co.driverName && userProfile?.name && (co.driverName.includes(userProfile.name) || userProfile.name.includes(co.driverName))) ||
              (userProfile?.id && co.driverId === userProfile.id)
            );
            const wasAssignedToMeBefore = existing && (
              (existing.driverPhone && cleanPhone(existing.driverPhone) === uPhone) ||
              (existing.driverName && userProfile?.name && existing.driverName.includes(userProfile.name)) ||
              (userProfile?.id && existing.driverId === userProfile.id)
            );

            if (isMeDriver && !wasAssignedToMeBefore && co.driverId) {
              newlyAssignedDriverOrders.push(co);
            }

            // Real-time alert when assigned order status changes (e.g. store marks ready for pickup or cancelled)
            if (isMeDriver && existing && existing.status !== co.status) {
              if (co.status === "ready_for_pickup") {
                playOrderAlertSound("chime");
                triggerOrderVibration();
                flashTabTitle(`🔔 (طلبك جاهز للاستلام #${co.id})`);
                showSystemNotification(`🔔 طلبك جاهز للاستلام الآن!`, {
                  body: `الطلب #${co.id} من متجر (${co.storeName}) جاهز للاستلام والتوجه للزبون.`
                });
                addToastNotification({
                  order: co,
                  title: "🔔 الطلب جاهز للاستلام في المتجر!",
                  message: `أنهى متجر (${co.storeName}) تجهيز الطلب #${co.id}. يمكنك التوجه لاستلامه وتوصيله.`,
                  type: "status_change",
                  targetRole: "driver"
                });
              } else if (co.status === "cancelled") {
                playOrderAlertSound("chime");
                addToastNotification({
                  order: co,
                  title: "⚠️ تم إلغاء الطلب من المتجر أو الإدارة",
                  message: `تم إلغاء الطلب #${co.id}. تم تحديث قائمتك ومحفظتك تلقائياً.`,
                  type: "warning",
                  targetRole: "driver"
                });
              } else if (co.status === "delivered") {
                addToastNotification({
                  order: co,
                  title: "✅ تم تأكيد تسليم الطلب!",
                  message: `تم تسجيل الطلب #${co.id} كمسلّم بنجاح وإيداع أجور التوصيل في محفظتك.`,
                  type: "success",
                  targetRole: "driver"
                });
              }
            }

            // Check if this order was forwarded to the logged-in store owner
            const wasForwardedBefore = existing.forwardedToStore === true;
            const isNowForwarded = co.forwardedToStore === true;
            if (isNowForwarded && !wasForwardedBefore && userRole === "store_owner") {
              const ordStoreName = normalizeArabic(co.storeName);
              const isMyStore = Boolean(
                (myStoreId && co.storeId === myStoreId) ||
                (matchedMyStore?.id && co.storeId === matchedMyStore.id) ||
                (uPhone && matchedMyStore && (
                  (matchedMyStore.ownerPhone && cleanPhone(matchedMyStore.ownerPhone) === uPhone) ||
                  (matchedMyStore.contactPhone && cleanPhone(matchedMyStore.contactPhone) === uPhone)
                )) ||
                (myStoreName && ordStoreName && (
                  myStoreName.includes(ordStoreName) ||
                  ordStoreName.includes(myStoreName)
                ))
              );

              if (isMyStore) {
                newlyForwardedStoreOrders.push(co);
              }
            }
          }
        }

        if (!hasChanges && prev.length === cloudOrders.length) {
          return prev;
        }

        // Process newly assigned orders directly to the assigned captain
        if (newlyAssignedDriverOrders.length > 0) {
          newlyAssignedDriverOrders.forEach((assignedOrd) => {
            playOrderAlertSound("ringtone");
            triggerOrderVibration();
            flashTabTitle(`🛵 (طلب توصيل مسند لك #${assignedOrd.id})`);
            showSystemNotification(`🛵 تم إسناد طلب جديد إليك من الإدارة!`, {
              body: `طلب #${assignedOrd.id} من (${assignedOrd.storeName}) للتوصيل إلى (${assignedOrd.addressLandmark || "الزبون"}) - يتم تأكيد التسليم عند استلام كود الزبون`
            });
            addToastNotification({
              order: assignedOrd,
              title: "🛵 تم إسناد طلب جديد إليك من الإدارة!",
              message: `طلب #${assignedOrd.id} من متجر (${assignedOrd.storeName}) موجه إليك الآن للتوصيل.`,
              type: "driver_assigned",
              targetRole: "driver"
            });
          });
        }

        // Process newly forwarded orders directly to the store owner
        if (newlyForwardedStoreOrders.length > 0) {
          newlyForwardedStoreOrders.forEach((fwdOrd) => {
            playOrderAlertSound("ringtone");
            triggerOrderVibration();
            flashTabTitle(`🏪 (طلب جديد محال لمتجرك #${fwdOrd.id})`);
            showSystemNotification(`🏪 طلب جديد محال لمتجرك #${fwdOrd.id}!`, {
              body: `أحالت الإدارة إليك طلباً بقيمة ${fwdOrd.total.toLocaleString()} ل.س - انقر للاعتماد وبدء التجهيز`
            });
            addToastNotification({
              order: fwdOrd,
              title: "🏪 طلب جديد وارد لمتجرك! 🛍️",
              message: `أحالت الإدارة طلباً جديداً #${fwdOrd.id} بقيمة ${fwdOrd.total.toLocaleString()} ل.س من الزبون ${fwdOrd.customerName}`,
              type: "new_order",
              targetRole: "store_owner",
              showSystemNotification: true
            });
          });
        }

        // Process newly incoming orders notifications
        if (newOrders.length > 0) {
          newOrders.forEach((newOrd) => {
            if (userRole === "store_owner") {
              const ordStoreName = normalizeArabic(newOrd.storeName);
              const isMyStoreOrder = Boolean(
                (myStoreId && newOrd.storeId === myStoreId) ||
                (matchedMyStore?.id && newOrd.storeId === matchedMyStore.id) ||
                (uPhone && matchedMyStore && (
                  (matchedMyStore.ownerPhone && cleanPhone(matchedMyStore.ownerPhone) === uPhone) ||
                  (matchedMyStore.contactPhone && cleanPhone(matchedMyStore.contactPhone) === uPhone)
                )) ||
                (myStoreName && ordStoreName && (
                  myStoreName.includes(ordStoreName) ||
                  ordStoreName.includes(myStoreName)
                ))
              );

              // Notify store owner only if the order is already forwarded or direct
              if (isMyStoreOrder && newOrd.forwardedToStore !== false) {
                playOrderAlertSound("ringtone");
                triggerOrderVibration();
                showSystemNotification(`🏪 طلب جديد وارد لمتجرك #${newOrd.id}!`, {
                  body: `بقيمة ${newOrd.total.toLocaleString()} ل.س من الزبون ${newOrd.customerName}`
                });
                addToastNotification({
                  order: newOrd,
                  title: "🏪 طلب جديد وارد لمتجرك! 🛍️",
                  message: `طلب جديد #${newOrd.id} بقيمة ${newOrd.total.toLocaleString()} ل.س من الزبون ${newOrd.customerName}`,
                  type: "new_order"
                });
              }
            } else if (isAdminMode || userRole === "admin") {
              playOrderAlertSound("ringtone");
              showSystemNotification(`🔔 طلب جديد وارد للإدارة #${newOrd.id}!`, {
                body: `متجر: ${newOrd.storeName} | الزبون: ${newOrd.customerName} | ${newOrd.total} ل.س`
              });
              addToastNotification({
                order: newOrd,
                title: "🔔 طلب جديد وارد للإدارة! 🛍️",
                message: `طلب #${newOrd.id} إلى (${newOrd.storeName}) من الزبون ${newOrd.customerName}`,
                type: "new_order"
              });
            }
          });
        }

        return cloudOrders;
      });
    });

    // 3. Real-time stores listener
    const unsubStores = subscribeToStores((cloudStores) => {
      if (!cloudStores || cloudStores.length === 0) return;
      
      // Check if there is a newly registered store waiting for approval
      cloudStores.forEach((st) => {
        if (st.isApproved === false && !notifiedPendingStoresRef.current.has(st.id)) {
          notifiedPendingStoresRef.current.add(st.id);
          try {
            localStorage.setItem(
              "tw_notified_pending_store_ids",
              JSON.stringify(Array.from(notifiedPendingStoresRef.current))
            );
          } catch {}
          if (isAdminMode || userRole === "admin") {
            addToastNotification({
              title: "🔔 طلب تسجيل متجر جديد",
              message: `قام متجر "${st.name}" بالتسجيل وينتظر موافقة واعتماد الإدارة!`,
              type: "info"
            });
            playOrderAlertSound("chime");
          }
        }
      });

      // Check if logged-in store owner's store was just approved by Admin!
      if (userRole === "store_owner" || currentStoreId) {
        const uPhone = cleanPhone(userProfile?.phone);
        cloudStores.forEach((st) => {
          const isMyStore = Boolean(
            (currentStoreId && st.id === currentStoreId) ||
            (userProfile?.storeId && st.id === userProfile.storeId) ||
            (uPhone && (cleanPhone(st.ownerPhone) === uPhone || cleanPhone(st.contactPhone) === uPhone)) ||
            (userProfile?.name && normalizeArabic(st.name).includes(normalizeArabic(userProfile.name)))
          );

          if (isMyStore && st.isApproved === true) {
            setStores((currentLocal) => {
              const prevSt = currentLocal.find((s) => s.id === st.id);
              if (prevSt && prevSt.isApproved === false) {
                addToastNotification({
                  title: "🎉 مبارك! تم اعتماد وتفعيل متجرك!",
                  message: `تمت موافقة الإدارة على تفعيل متجر "${st.name}". متجرك الآن معتمد وظاهر لجميع زبائن القرية!`,
                  type: "info"
                });
                playOrderAlertSound("chime");
              }
              return currentLocal;
            });
            if (!currentStoreId || currentStoreId !== st.id) {
              setCurrentStoreId(st.id);
              localStorage.setItem("tw_current_store_id", st.id);
            }
          }
        });
      }

      setStores((prev) => {
        if (cloudStores.length === 0 && localStorage.getItem("tw_clean_slate_active") === "true") {
          return [];
        }
        const merged = ensureInitialStoresPreserved(cloudStores);
        if (merged.length !== prev.length || JSON.stringify(merged) !== JSON.stringify(prev)) {
          return merged;
        }
        return prev;
      });

      // Synchronize active selectedStore view in real-time when store owner toggles status
      setSelectedStore((curr) => {
        if (!curr) return curr;
        const fresh = cloudStores.find((s) => s.id === curr.id);
        if (!fresh) return curr;
        if (fresh.status !== curr.status || JSON.stringify(fresh) !== JSON.stringify(curr)) {
          return fresh;
        }
        return curr;
      });
    });

    // 4. Real-time products listener
    const unsubProducts = subscribeToProducts((cloudProducts) => {
      if (!cloudProducts) return;
      if (cloudProducts.length === 0 && localStorage.getItem("tw_clean_slate_active") === "true") {
        setProducts([]);
        return;
      }
      setProducts(ensureInitialProductsPreserved(cloudProducts));
    });

    // 5. Real-time drivers listener
    const unsubDrivers = subscribeToDrivers((cloudDrivers) => {
      setDriversList((prev) => {
        const merged = ensureInitialDriversPreserved(cloudDrivers || []);
        if (merged.length !== prev.length || JSON.stringify(merged) !== JSON.stringify(prev)) {
          return merged;
        }
        return prev;
      });
    });

    // 6. Real-time reviews listener
    const unsubReviews = subscribeToReviews((cloudReviews) => {
      if (!cloudReviews || cloudReviews.length === 0) return;
      setReviews(cloudReviews);
    });

    // 7. Real-time broadcasts listener
    const unsubBroadcasts = subscribeToBroadcasts((cloudBroadcasts) => {
      if (!cloudBroadcasts || cloudBroadcasts.length === 0) return;
      setStoreBroadcasts(cloudBroadcasts);
    });

    // 8. Real-time categories listener
    const unsubCategories = subscribeToCategories((cloudCategories) => {
      if (!cloudCategories || !Array.isArray(cloudCategories) || cloudCategories.length === 0) return;
      let deletedIds: string[] = ["cat_mtuj2s13ho2"];
      try {
        const rawDel = localStorage.getItem("tw_deleted_category_ids");
        if (rawDel) {
          const parsed = JSON.parse(rawDel);
          if (Array.isArray(parsed)) deletedIds = Array.from(new Set([...deletedIds, ...parsed]));
        }
      } catch (e) {}
      const deletedSet = new Set<string>(deletedIds);

      setCategories((currentLocal) => {
        const cloudMap = new Map(cloudCategories.map((c) => [c.id, c]));
        const merged: Category[] = [];
        const seen = new Set<string>();
        // Preserve local categories, update if present in cloud (skip deleted & aliases)
        for (const local of currentLocal) {
          if (deletedSet.has(local.id) || local.id === "cat_mtuj2s13ho2" || local.label === "ألبسة وملابس وأزياء") continue;
          const item = cloudMap.get(local.id) || local;
          if (item.id === "clothes" && (item.label === "ألبسة وأزياء" || item.label === "ألبسة وازياء")) {
            merged.push({ ...item, label: "ملابس وازياء" });
          } else {
            merged.push(item);
          }
          seen.add(local.id);
        }
        // Add new cloud categories if not deleted
        for (const cloud of cloudCategories) {
          if (!seen.has(cloud.id) && !deletedSet.has(cloud.id) && cloud.id !== "cat_mtuj2s13ho2" && cloud.label !== "ألبسة وملابس وأزياء") {
            if (cloud.id === "clothes" && (cloud.label === "ألبسة وأزياء" || cloud.label === "ألبسة وازياء")) {
              merged.push({ ...cloud, label: "ملابس وازياء" });
            } else {
              merged.push(cloud);
            }
            seen.add(cloud.id);
          }
        }
        // Add default categories only if not explicitly deleted
        for (const def of initialCategories) {
          if (!seen.has(def.id) && !deletedSet.has(def.id)) {
            if (def.id === "fuel") {
              const docIdx = merged.findIndex((c) => c.id === "doctors");
              if (docIdx >= 0) merged.splice(docIdx, 0, def);
              else merged.push(def);
            } else {
              merged.push(def);
            }
            seen.add(def.id);
          }
        }
        if (currentLocal.length !== merged.length || JSON.stringify(currentLocal) !== JSON.stringify(merged)) {
          return merged;
        }
        return currentLocal;
      });
    });

    return () => {
      unsubOrders();
      unsubStores();
      unsubProducts();
      unsubDrivers();
      unsubReviews();
      unsubBroadcasts();
      unsubCategories();
    };
  }, [isAdminMode, isDriverMode, userRole, userProfile?.phone, userProfile?.name, currentStoreId, addToastNotification]);

  // Background server sync: continuous sync across all devices, portals, and browsers
  useEffect(() => {
    let isMounted = true;
    const cleanPhone = (p?: string) => (p || "").replace(/[^0-9]/g, "");

    const performSync = async () => {
      const serverData = await fetchServerSync();
      if (!serverData || !isMounted) return;

      // 1. Sync Stores
      if (serverData.stores && Array.isArray(serverData.stores)) {
        setStores((currentLocal) => {
          const currentMap = new Map<string, Store>(currentLocal.map((s) => [s.id, s]));
          let hasDiff = false;

          for (const sStore of serverData.stores) {
            const localStore = currentMap.get(sStore.id);
            if (!localStore || localStore.isApproved !== sStore.isApproved || localStore.status !== sStore.status || localStore.name !== sStore.name) {
              hasDiff = true;
              break;
            }
          }

          if (hasDiff || currentLocal.length !== serverData.stores.length) {
            // Check if there's a new pending store waiting for Admin approval
            const newPending = serverData.stores.find(
              (s) => s.isApproved === false && !notifiedPendingStoresRef.current.has(s.id)
            );
            if (newPending) {
              notifiedPendingStoresRef.current.add(newPending.id);
              try {
                localStorage.setItem(
                  "tw_notified_pending_store_ids",
                  JSON.stringify(Array.from(notifiedPendingStoresRef.current))
                );
              } catch {}
              if (isAdminMode || userRole === "admin") {
                addToastNotification({
                  title: "🔔 طلب تسجيل متجر جديد",
                  message: `قام متجر "${newPending.name}" بالتسجيل وينتظر موافقة واعتماد الإدارة!`,
                  type: "info"
                });
                playOrderAlertSound("chime");
              }
            }

            // Check if Store Owner's store was just approved by Admin!
            if (userRole === "store_owner" || currentStoreId) {
              const uPhone = cleanPhone(userProfile?.phone);
              const myServerStore = serverData.stores.find((s) => 
                (currentStoreId && s.id === currentStoreId) || 
                (userProfile?.storeId && s.id === userProfile.storeId) ||
                (uPhone && (cleanPhone(s.ownerPhone) === uPhone || cleanPhone(s.contactPhone) === uPhone)) ||
                (userProfile?.name && normalizeArabic(s.name).includes(normalizeArabic(userProfile.name)))
              );
              const myLocalStore = currentLocal.find((s) => 
                (currentStoreId && s.id === currentStoreId) || 
                (userProfile?.storeId && s.id === userProfile.storeId) ||
                (uPhone && (cleanPhone(s.ownerPhone) === uPhone || cleanPhone(s.contactPhone) === uPhone)) ||
                (userProfile?.name && normalizeArabic(s.name).includes(normalizeArabic(userProfile.name)))
              );

              if (myServerStore && myServerStore.isApproved === true && (!myLocalStore || myLocalStore.isApproved === false)) {
                addToastNotification({
                  title: "🎉 مبارك! تم اعتماد وتفعيل متجرك!",
                  message: `تمت موافقة الإدارة على تفعيل متجر "${myServerStore.name}". متجرك الآن معتمد وظاهر لجميع زبائن القرية!`,
                  type: "info"
                });
                playOrderAlertSound("chime");
                if (!currentStoreId || currentStoreId !== myServerStore.id) {
                  setCurrentStoreId(myServerStore.id);
                  localStorage.setItem("tw_current_store_id", myServerStore.id);
                }
              }
            }

            return ensureInitialStoresPreserved(serverData.stores);
          }
          return currentLocal;
        });
      }

      // 2. Sync Orders
      if (serverData.orders && Array.isArray(serverData.orders)) {
        setAllOrders((currentLocal) => {
          const currentMap = new Map<string, Order>(currentLocal.map((o) => [o.id, o]));
          let hasDiff = false;
          const newlyArrivedOrders: Order[] = [];
          const statusChangedOrders: { oldOrder: Order; newOrder: Order }[] = [];

          for (const sOrder of serverData.orders) {
            const localOrder = currentMap.get(sOrder.id);
            if (!localOrder) {
              hasDiff = true;
              if (!notifiedOrdersRef.current.has(sOrder.id)) {
                newlyArrivedOrders.push(sOrder);
                notifiedOrdersRef.current.add(sOrder.id);
              }
            } else if (
              localOrder.status !== sOrder.status || 
              localOrder.driverId !== sOrder.driverId || 
              localOrder.driverName !== sOrder.driverName ||
              localOrder.forwardedToStore !== sOrder.forwardedToStore ||
              localOrder.storeAccepted !== sOrder.storeAccepted
            ) {
              hasDiff = true;
              statusChangedOrders.push({ oldOrder: localOrder, newOrder: sOrder });
            }
          }

          if (hasDiff) {
            // Process newly arrived incoming orders alerts strictly coordinated by role
            if (newlyArrivedOrders.length > 0) {
              newlyArrivedOrders.forEach((newOrd) => {
                // 1. Admin: ONLY if order is pending and not forwarded to store yet
                if (isAdminMode || userRole === "admin") {
                  if (newOrd.forwardedToStore === false) {
                    const dedupKey = `admin_new_order_${newOrd.id}`;
                    if (shouldDeliverNotification(dedupKey, 600000)) {
                      playOrderAlertSound("ringtone");
                      triggerOrderVibration();
                      addToastNotification({
                        order: newOrd,
                        title: "🔔 طلب جديد وارد للإدارة! 🛍️",
                        message: `طلب #${newOrd.id} إلى (${newOrd.storeName}) من الزبون ${newOrd.customerName}`,
                        type: "new_order",
                        targetRole: "admin",
                        showSystemNotification: true,
                        dedupKey
                      });
                    }
                  }
                }

                // 2. Store Owner: ONLY if forwarded to store AND it belongs to their store
                if (userRole === "store_owner" || currentStoreId) {
                  const uPhone = cleanPhone(userProfile?.phone);
                  const matchedMyStore = stores.find((s) => 
                    (currentStoreId && s.id === currentStoreId) ||
                    (userProfile?.storeId && s.id === userProfile.storeId) ||
                    (uPhone && (cleanPhone(s.ownerPhone) === uPhone || cleanPhone(s.contactPhone) === uPhone))
                  );
                  const myStoreId = currentStoreId || userProfile?.storeId || matchedMyStore?.id;
                  const myStoreName = normalizeArabic(matchedMyStore?.name || userProfile?.name);
                  const ordStoreName = normalizeArabic(newOrd.storeName);

                  const isMyStoreOrder = 
                    newOrd.forwardedToStore === true && 
                    Boolean(
                      (myStoreId && newOrd.storeId === myStoreId) ||
                      (matchedMyStore?.id && newOrd.storeId === matchedMyStore.id) ||
                      (uPhone && matchedMyStore && (
                        (matchedMyStore.ownerPhone && cleanPhone(matchedMyStore.ownerPhone) === uPhone) ||
                        (matchedMyStore.contactPhone && cleanPhone(matchedMyStore.contactPhone) === uPhone)
                      )) ||
                      (myStoreName && ordStoreName && (
                        myStoreName.includes(ordStoreName) ||
                        ordStoreName.includes(myStoreName)
                      ))
                    );

                  if (isMyStoreOrder) {
                    const dedupKey = `store_forwarded_${newOrd.id}`;
                    if (shouldDeliverNotification(dedupKey, 600000)) {
                      playOrderAlertSound("ringtone");
                      triggerOrderVibration();
                      addToastNotification({
                        order: newOrd,
                        title: "🏪 طلب جديد وارد لمتجرك! 🛍️",
                        message: `طلب جديد #${newOrd.id} بقيمة ${newOrd.total.toLocaleString()} ل.س من الزبون ${newOrd.customerName}`,
                        type: "new_order",
                        targetRole: "store_owner",
                        showSystemNotification: true,
                        dedupKey
                      });
                    }
                  }
                }

                // 3. Driver: ONLY if assigned to this driver
                if (isDriverMode || userRole === "driver") {
                  const myDriverPhone = cleanPhone(userProfile?.phone);
                  const isAssignedToMe = Boolean(
                    (myDriverPhone && cleanPhone(newOrd.driverPhone) === myDriverPhone) || 
                    (userProfile?.name && newOrd.driverName === userProfile.name)
                  );

                  if (isAssignedToMe) {
                    const dedupKey = `driver_assigned_${newOrd.id}`;
                    if (shouldDeliverNotification(dedupKey, 600000)) {
                      playOrderAlertSound("ringtone");
                      triggerOrderVibration();
                      addToastNotification({
                        order: newOrd,
                        title: "🛵 طلب توصيل جديد تم إسناده إليك!",
                        message: `طلب #${newOrd.id} جاهز للتوصيل من (${newOrd.storeName})`,
                        type: "driver_assigned",
                        targetRole: "driver",
                        showSystemNotification: true,
                        dedupKey
                      });
                    }
                  }
                }
              });
            }

            // Process orders whose status or assignment changed
            if (statusChangedOrders.length > 0) {
              statusChangedOrders.forEach(({ oldOrder, newOrder }) => {
                // 1. Customer: if this order belongs to the customer
                const isCust = isOrderBelongingToCustomer(newOrder, userProfile, activeOrder);
                if (isCust) {
                  // Track this order ID as belonging to this customer
                  recordCustomerOrderId(newOrder.id);

                  if (newOrder.status === "picked_up" && oldOrder.status !== "picked_up") {
                    const dedupKey = `customer_status_${newOrder.id}_picked_up`;
                    if (shouldDeliverNotification(dedupKey, 300000)) {
                      playOrderAlertSound("ringtone");
                      triggerOrderVibration();
                      flashTabTitle(`🛵 طلبك #${newOrder.id} مع الكابتن الآن!`);
                      addToastNotification({
                        order: newOrder,
                        title: `🛵 طلبك #${newOrder.id} خرج للتوصيل!`,
                        message: newOrder.driverName 
                          ? `الكابتن (${newOrder.driverName}) استلم طلبك من متجر (${newOrder.storeName}) وهو في الطريق إليك الآن.` 
                          : `الكابتن استلم طلبك من متجر (${newOrder.storeName}) وهو في الطريق إليك الآن.`,
                        type: "status_change",
                        targetRole: "customer",
                        showSystemNotification: true,
                        dedupKey
                      });
                    }
                  } else if (newOrder.status === "delivered" && oldOrder.status !== "delivered") {
                    const dedupKey = `customer_status_${newOrder.id}_delivered`;
                    if (shouldDeliverNotification(dedupKey, 300000)) {
                      playOrderAlertSound("chime");
                      triggerOrderVibration();
                      addToastNotification({
                        order: newOrder,
                        title: `🎉 تم تسليم طلبك #${newOrder.id} بنجاح!`,
                        message: `تم تسليم الطلب ومطابقة كود الأمان بنجاح. شكراً لاختيارك توصيل!`,
                        type: "success",
                        targetRole: "customer",
                        showSystemNotification: true,
                        dedupKey
                      });
                    }
                  } else if ((newOrder.status === "accepted" || newOrder.status === "preparing") && oldOrder.status === "pending") {
                    const dedupKey = `customer_status_${newOrder.id}_${newOrder.status}`;
                    if (shouldDeliverNotification(dedupKey, 300000)) {
                      playOrderAlertSound("chime");
                      addToastNotification({
                        order: newOrder,
                        title: `🍳 بدأ تجهيز طلبك #${newOrder.id}!`,
                        message: `المتجر (${newOrder.storeName}) اعتمد طلبك وبدأ في التجهيز.`,
                        type: "status_change",
                        targetRole: "customer",
                        showSystemNotification: true,
                        dedupKey
                      });
                    }
                  }

                  // Update activeOrder so live tracker shows status update instantly
                  if (newOrder.status === "delivered" || newOrder.status === "cancelled") {
                    if (activeOrder && activeOrder.id === newOrder.id) {
                      setActiveOrder(null);
                      localStorage.removeItem("tw_active_order");
                      recordCustomerOrderId(newOrder.id);
                    }
                  } else if (!activeOrder || activeOrder.id === newOrder.id) {
                    setActiveOrder(newOrder);
                  }
                  if (typeof window !== "undefined") {
                    localStorage.setItem(`tw_customer_seen_status_${newOrder.id}`, newOrder.status);
                  }
                }

                // 2. Driver assigned notifications
                if (isDriverMode || userRole === "driver") {
                  const myDriverPhone = cleanPhone(userProfile?.phone);
                  const wasAssigned = Boolean(
                    (myDriverPhone && cleanPhone(oldOrder.driverPhone) === myDriverPhone) || 
                    (userProfile?.name && oldOrder.driverName === userProfile.name)
                  );
                  const isNowAssigned = Boolean(
                    (myDriverPhone && cleanPhone(newOrder.driverPhone) === myDriverPhone) || 
                    (userProfile?.name && newOrder.driverName === userProfile.name)
                  );

                  if (!wasAssigned && isNowAssigned) {
                    const dedupKey = `driver_assigned_${newOrder.id}`;
                    if (shouldDeliverNotification(dedupKey, 600000)) {
                      playOrderAlertSound("ringtone");
                      triggerOrderVibration();
                      addToastNotification({
                        order: newOrder,
                        title: "🛵 طلب توصيل جديد تم إسناده إليك!",
                        message: `طلب #${newOrder.id} جاهز للتوصيل من (${newOrder.storeName})`,
                        type: "driver_assigned",
                        targetRole: "driver",
                        showSystemNotification: true,
                        dedupKey
                      });
                    }
                  }
                }

                // 3. Store Owner: if store was forwarded an existing order
                if (userRole === "store_owner" || currentStoreId) {
                  const uPhone = cleanPhone(userProfile?.phone);
                  const matchedMyStore = stores.find((s) => 
                    (currentStoreId && s.id === currentStoreId) ||
                    (userProfile?.storeId && s.id === userProfile.storeId) ||
                    (uPhone && (cleanPhone(s.ownerPhone) === uPhone || cleanPhone(s.contactPhone) === uPhone))
                  );
                  const myStoreId = currentStoreId || userProfile?.storeId || matchedMyStore?.id;
                  const myStoreName = normalizeArabic(matchedMyStore?.name || userProfile?.name);
                  const ordStoreName = normalizeArabic(newOrder.storeName);

                  const isMyStore = Boolean(
                    (myStoreId && newOrder.storeId === myStoreId) ||
                    (matchedMyStore?.id && newOrder.storeId === matchedMyStore.id) ||
                    (uPhone && matchedMyStore && (
                      (matchedMyStore.ownerPhone && cleanPhone(matchedMyStore.ownerPhone) === uPhone) ||
                      (matchedMyStore.contactPhone && cleanPhone(matchedMyStore.contactPhone) === uPhone)
                    )) ||
                    (myStoreName && ordStoreName && (
                      myStoreName.includes(ordStoreName) ||
                      ordStoreName.includes(myStoreName)
                    ))
                  );
                  if (isMyStore && newOrder.forwardedToStore === true && oldOrder.forwardedToStore !== true) {
                    const dedupKey = `store_forwarded_${newOrder.id}`;
                    if (shouldDeliverNotification(dedupKey, 600000)) {
                      playOrderAlertSound("ringtone");
                      triggerOrderVibration();
                      addToastNotification({
                        order: newOrder,
                        title: "🏪 طلب جديد وارد لمتجرك! 🛍️",
                        message: `طلب جديد #${newOrder.id} بقيمة ${newOrder.total.toLocaleString()} ل.س من الزبون ${newOrder.customerName}`,
                        type: "new_order",
                        targetRole: "store_owner",
                        showSystemNotification: true,
                        dedupKey
                      });
                    }
                  }
                }

                // 4. Admin: if store accepted the order
                if (isAdminMode || userRole === "admin") {
                  if (newOrder.storeAccepted === true && oldOrder.storeAccepted !== true) {
                    const dedupKey = `admin_store_accepted_${newOrder.id}`;
                    if (shouldDeliverNotification(dedupKey, 60000)) {
                      playOrderAlertSound("chime");
                      addToastNotification({
                        order: newOrder,
                        title: "✅ اعتمد المتجر الطلب! (يرجى اختيار الكابتن 🛵)",
                        message: `متجر (${newOrder.storeName}) وافق على الطلب #${newOrder.id}. يرجى توجيه الكابتن الآن.`,
                        type: "status_change",
                        targetRole: "admin",
                        showSystemNotification: true,
                        dedupKey
                      });
                    }
                  }
                }
              });
            }

            return serverData.orders;
          }
          return currentLocal;
        });
      }

      // 3. Sync Products
      if (serverData.products && Array.isArray(serverData.products) && serverData.products.length > 0) {
        setProducts((currentLocal) => {
          const remoteMap = new Map(serverData.products.map((p: any) => [p.id, p]));
          let hasDiff = false;
          if (serverData.products.length !== currentLocal.length) {
            hasDiff = true;
          } else {
            for (const local of currentLocal) {
              const remote = remoteMap.get(local.id);
              if (!remote || remote.stock !== local.stock || remote.soldCount !== local.soldCount || remote.inStock !== local.inStock || remote.isAvailable !== local.isAvailable) {
                hasDiff = true;
                break;
              }
            }
          }
          if (hasDiff) {
            return ensureInitialProductsPreserved(serverData.products);
          }
          return currentLocal;
        });
      }

      // 4. Sync Drivers Fleet
      if (serverData.drivers && Array.isArray(serverData.drivers) && serverData.drivers.length > 0) {
        setDriversList((currentLocal) => {
          const merged = ensureInitialDriversPreserved(serverData.drivers!);
          if (merged.length !== currentLocal.length || JSON.stringify(merged) !== JSON.stringify(currentLocal)) {
            return merged;
          }
          return currentLocal;
        });
      }

      // 5. Sync Categories (meat, clothes, dynamic categories)
      if (serverData.categories && Array.isArray(serverData.categories) && serverData.categories.length > 0) {
        let deletedIds: string[] = ["cat_mtuj2s13ho2"];
        try {
          const rawDel = localStorage.getItem("tw_deleted_category_ids");
          if (rawDel) {
            const parsed = JSON.parse(rawDel);
            if (Array.isArray(parsed)) deletedIds = Array.from(new Set([...deletedIds, ...parsed]));
          }
        } catch (e) {}
        const deletedSet = new Set<string>(deletedIds);

        setCategories((currentLocal) => {
          const serverMap = new Map(serverData.categories!.map((c) => [c.id, c]));
          const merged: Category[] = [];
          const seen = new Set<string>();
          // Preserve all current local categories, updating any edited server properties (skip deleted & aliases)
          for (const local of currentLocal) {
            if (deletedSet.has(local.id) || local.id === "cat_mtuj2s13ho2" || local.label === "ألبسة وملابس وأزياء") continue;
            const item = serverMap.get(local.id) || local;
            if (item.id === "clothes" && (item.label === "ألبسة وأزياء" || item.label === "ألبسة وازياء")) {
              merged.push({ ...item, label: "ملابس وازياء" });
            } else {
              merged.push(item);
            }
            seen.add(local.id);
          }
          // Include any server categories not currently in local and not deleted
          for (const sCat of serverData.categories!) {
            if (!seen.has(sCat.id) && !deletedSet.has(sCat.id) && sCat.id !== "cat_mtuj2s13ho2" && sCat.label !== "ألبسة وملابس وأزياء") {
              if (sCat.id === "clothes" && (sCat.label === "ألبسة وأزياء" || sCat.label === "ألبسة وازياء")) {
                merged.push({ ...sCat, label: "ملابس وازياء" });
              } else {
                merged.push(sCat);
              }
              seen.add(sCat.id);
            }
          }
          // Only add initial default categories if not explicitly deleted
          for (const def of initialCategories) {
            if (!seen.has(def.id) && !deletedSet.has(def.id)) {
              if (def.id === "fuel") {
                const docIdx = merged.findIndex((c) => c.id === "doctors");
                if (docIdx >= 0) merged.splice(docIdx, 0, def);
                else merged.push(def);
              } else {
                merged.push(def);
              }
              seen.add(def.id);
            }
          }
          if (
            currentLocal.length !== merged.length ||
            JSON.stringify(currentLocal) !== JSON.stringify(merged)
          ) {
            return merged;
          }
          return currentLocal;
        });
      }

      // 6. Sync Craftsmen from Server
      if (serverData.craftsmen && Array.isArray(serverData.craftsmen) && serverData.craftsmen.length > 0) {
        setCraftsmenList((currentLocal) => {
          const currentIds = new Set(currentLocal.map((c) => c.id));
          const hasNew = serverData.craftsmen!.some((sc) => !currentIds.has(sc.id));
          if (hasNew || serverData.craftsmen!.length !== currentLocal.length) {
            localStorage.setItem("tw_craftsmen", JSON.stringify(serverData.craftsmen));
            return serverData.craftsmen!;
          }
          return currentLocal;
        });
      }

      // 7. Sync Driver Services from Server
      if (serverData.driverServices && Array.isArray(serverData.driverServices) && serverData.driverServices.length > 0) {
        setDriverServicesList((currentLocal) => {
          const currentIds = new Set(currentLocal.map((d) => d.id));
          const hasNew = serverData.driverServices!.some((sd) => !currentIds.has(sd.id));
          if (hasNew || serverData.driverServices!.length !== currentLocal.length) {
            localStorage.setItem("tw_driver_services", JSON.stringify(serverData.driverServices));
            return serverData.driverServices!;
          }
          return currentLocal;
        });
      }
    };

    performSync();
    const interval = setInterval(performSync, 5000);

    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        clearAllSystemNotifications().catch(() => {});
        performSync();
      }
    };
    window.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("focus", () => {
      clearAllSystemNotifications().catch(() => {});
      performSync();
    });

    return () => {
      isMounted = false;
      clearInterval(interval);
      window.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("focus", performSync);
    };
  }, [isAdminMode, isDriverMode, userRole, userProfile?.phone, userProfile?.name, currentStoreId, addToastNotification]);

  // Automatic inventory & stock reconciliation effect:
  // Detects any customer orders whose purchased products have not yet had their stock deducted,
  // deducts the exact purchased quantities (e.g. 5kg sugar from Abu Muhammad) from product stock,
  // increments soldCount, marks the order with stockDeducted: true, and persists to Firestore, localStorage, and server!
  const reconciledOrderIdsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    // Find un-deducted non-cancelled orders that are not sample initial orders
    const pendingDeductionOrders = allOrders.filter(
      (o) =>
        !o.stockDeducted &&
        o.status !== "cancelled" &&
        o.items &&
        o.items.length > 0 &&
        !initialOrders.some((init) => init.id === o.id) &&
        !reconciledOrderIdsRef.current.has(o.id)
    );

    if (pendingDeductionOrders.length === 0) return;

    // Mark as being reconciled
    pendingDeductionOrders.forEach((o) => reconciledOrderIdsRef.current.add(o.id));

    const qtyToDeductByProdId = new Map<string, number>();
    const qtyToDeductByNameAndStore = new Map<string, number>();

    for (const ord of pendingDeductionOrders) {
      for (const it of ord.items) {
        if (it.product) {
          const qty = Number(it.quantity) || 1;
          if (it.product.id) {
            qtyToDeductByProdId.set(it.product.id, (qtyToDeductByProdId.get(it.product.id) || 0) + qty);
          }
          if (it.product.name) {
            const key = `${ord.storeId || it.product.storeId}_${it.product.name.trim().toLowerCase()}`;
            qtyToDeductByNameAndStore.set(key, (qtyToDeductByNameAndStore.get(key) || 0) + qty);
          }
        }
      }
    }

    const updatedProducts: Product[] = [];
    const nextProducts = products.map((p) => {
      let deductQty = qtyToDeductByProdId.get(p.id);
      if (!deductQty && p.name) {
        const key = `${p.storeId}_${p.name.trim().toLowerCase()}`;
        deductQty = qtyToDeductByNameAndStore.get(key);
      }

      if (deductQty && deductQty > 0) {
        const currentStock = p.stock !== undefined ? p.stock : 50;
        const newStock = Math.max(0, currentStock - deductQty);
        const currentSold = p.soldCount || 0;
        const newSold = currentSold + deductQty;
        const isDepleted = newStock <= 0;

        const updated: Product = {
          ...p,
          stock: newStock,
          soldCount: newSold,
          inStock: !isDepleted,
          isAvailable: !isDepleted
        };
        updatedProducts.push(updated);
        return updated;
      }
      return p;
    });

    const reconciledIds = new Set(pendingDeductionOrders.map((o) => o.id));
    const nextOrders = allOrders.map((o) => {
      if (reconciledIds.has(o.id)) {
        return { ...o, stockDeducted: true };
      }
      return o;
    });

    if (updatedProducts.length > 0) {
      setProducts(nextProducts);
      try {
        localStorage.setItem("tw_products", JSON.stringify(nextProducts));
      } catch (err) {}
    }

    setAllOrders(nextOrders);
    try {
      localStorage.setItem("tw_orders_list", JSON.stringify(nextOrders));
    } catch (err) {}

    // Persist to Firestore & Server
    Promise.allSettled([
      ...updatedProducts.flatMap((prod) => [
        saveProductToFirestore(prod),
        updateProductOnServer(prod)
      ]),
      ...pendingDeductionOrders.map((ord) => {
        const updatedOrd = { ...ord, stockDeducted: true };
        return Promise.allSettled([
          saveOrderToFirestore(updatedOrd),
          saveOrderOnServer(updatedOrd)
        ]);
      })
    ]).catch((err) => console.warn("Error reconciling inventory with orders:", err));
  }, [allOrders, products]);

  const handleUpdateOrderStatus = async (
    orderId: string,
    status: any,
    extraFields: Partial<Order> = {}
  ) => {
    const isStoreAccepting = status === "accepted" || status === "preparing";
    const nowIso = new Date().toISOString();

    setAllOrders((prev) =>
      prev.map((o) => {
        if (o.id === orderId) {
          const updated = {
            ...o,
            status,
            ...(isStoreAccepting ? { storeAccepted: true, storeAcceptedAt: o.storeAcceptedAt || nowIso } : {})
          };
          if (activeOrder && activeOrder.id === orderId) {
            if (status === "delivered" || status === "cancelled") {
              setActiveOrder(null);
              localStorage.removeItem("tw_active_order");
              recordCustomerOrderId(orderId);
            } else {
              setActiveOrder(updated);
            }
          }
          const statusLabels: Record<string, string> = {
            accepted: "المتجر اعتمد الطلب وجارٍ التجهيز",
            preparing: "الطلب قيد التجهيز الآن بالمحل",
            picked_up: "الكابتن استلم الطلب وهو في الطريق إليك 🛵",
            delivered: "تم توصيل الطلب بنجاح ✅",
            cancelled: "تم إلغاء الطلب ❌"
          };
          playOrderAlertSound(isStoreAccepting ? "ringtone" : "chime");
          if (isStoreAccepting) {
            flashTabTitle(`✅ (المتجر اعتمد الطلب #${orderId} - اختر الكابتن!)`);
          }
          addToastNotification({
            order: updated,
            title: isStoreAccepting ? "✅ اعتمد المتجر الطلب! (يرجى اختيار الكابتن 🛵)" : "تحديث حالة الطلب 📦",
            message: isStoreAccepting 
              ? `متجر (${updated.storeName}) وافق على الطلب #${orderId} وبدأ التحضير. يرجى اختيار وتوجيه الكابتن الآن.`
              : `الطلب #${orderId}: ${statusLabels[status] || status}`,
            type: "status_change",
            targetRole: "all"
          });
          return updated;
        }
        return o;
      })
    );
    await Promise.allSettled([
      syncOrderStatusRealtime(orderId, status, {
        extraFields: {
          ...(isStoreAccepting ? { storeAccepted: true, storeAcceptedAt: nowIso } : {}),
          ...extraFields
        },
        updatedBy: (userRole || "admin") as any,
        updaterName: userProfile?.name
      }),
      updateOrderOnServer(orderId, {
        status,
        ...(isStoreAccepting ? { storeAccepted: true, storeAcceptedAt: nowIso } : {}),
        ...extraFields
      } as any)
    ]);

    // If order is cancelled, restore reserved stock and reduce soldCount
    if (status === "cancelled") {
      const targetOrder = allOrders.find((o) => o.id === orderId);
      if (targetOrder && targetOrder.status !== "cancelled" && targetOrder.items && targetOrder.items.length > 0) {
        const itemsMap = new Map<string, number>();
        const itemsByNameMap = new Map<string, number>();
        for (const item of targetOrder.items) {
          if (item.product) {
            const qty = Number(item.quantity) || 1;
            if (item.product.id) {
              itemsMap.set(item.product.id, (itemsMap.get(item.product.id) || 0) + qty);
            }
            if (item.product.name) {
              const key = `${targetOrder.storeId || item.product.storeId}_${item.product.name.trim().toLowerCase()}`;
              itemsByNameMap.set(key, (itemsByNameMap.get(key) || 0) + qty);
            }
          }
        }

        if (itemsMap.size > 0 || itemsByNameMap.size > 0) {
          const restoredProductsToSync: Product[] = [];
          const nextProducts = products.map((p) => {
            let qtyToRestore = itemsMap.get(p.id);
            if (!qtyToRestore && p.name) {
              const key = `${p.storeId}_${p.name.trim().toLowerCase()}`;
              qtyToRestore = itemsByNameMap.get(key);
            }
            if (qtyToRestore && qtyToRestore > 0) {
              const currentStock = p.stock !== undefined ? p.stock : 0;
              const newStock = currentStock + qtyToRestore;
              const currentSold = p.soldCount || 0;
              const newSold = Math.max(0, currentSold - qtyToRestore);

              const restoredProd: Product = {
                ...p,
                stock: newStock,
                soldCount: newSold,
                inStock: newStock > 0,
                isAvailable: newStock > 0
              };
              restoredProductsToSync.push(restoredProd);
              return restoredProd;
            }
            return p;
          });

          if (restoredProductsToSync.length > 0) {
            setProducts(nextProducts);
            setAllOrders((prev) =>
              prev.map((o) => (o.id === orderId ? { ...o, stockDeducted: false } : o))
            );
            try {
              localStorage.setItem("tw_products", JSON.stringify(nextProducts));
            } catch (err) {}

            Promise.allSettled([
              updateOrderStatusInFirestore(orderId, { status: "cancelled", stockDeducted: false } as any),
              updateOrderOnServer(orderId, { status: "cancelled", stockDeducted: false }),
              ...restoredProductsToSync.flatMap((prod) => [
                saveProductToFirestore(prod),
                updateProductOnServer(prod)
              ])
            ]).catch(() => {});
          }
        }
      }
    }

    // If order is delivered or completed, ensure stock was deducted
    if (status === "delivered") {
      const targetOrder = allOrders.find((o) => o.id === orderId);
      if (targetOrder && !targetOrder.stockDeducted && targetOrder.items && targetOrder.items.length > 0) {
        const itemsMap = new Map<string, number>();
        const itemsByNameMap = new Map<string, number>();
        for (const item of targetOrder.items) {
          if (item.product) {
            const qty = Number(item.quantity) || 1;
            if (item.product.id) {
              itemsMap.set(item.product.id, (itemsMap.get(item.product.id) || 0) + qty);
            }
            if (item.product.name) {
              const key = `${targetOrder.storeId || item.product.storeId}_${item.product.name.trim().toLowerCase()}`;
              itemsByNameMap.set(key, (itemsByNameMap.get(key) || 0) + qty);
            }
          }
        }

        if (itemsMap.size > 0 || itemsByNameMap.size > 0) {
          const deductedProductsToSync: Product[] = [];
          const nextProducts = products.map((p) => {
            let qtyToDeduct = itemsMap.get(p.id);
            if (!qtyToDeduct && p.name) {
              const key = `${p.storeId}_${p.name.trim().toLowerCase()}`;
              qtyToDeduct = itemsByNameMap.get(key);
            }
            if (qtyToDeduct && qtyToDeduct > 0) {
              const currentStock = p.stock !== undefined ? p.stock : 50;
              const newStock = Math.max(0, currentStock - qtyToDeduct);
              const currentSold = p.soldCount || 0;
              const newSold = currentSold + qtyToDeduct;
              const isDepleted = newStock <= 0;

              const updatedProd: Product = {
                ...p,
                stock: newStock,
                soldCount: newSold,
                inStock: !isDepleted,
                isAvailable: !isDepleted
              };
              deductedProductsToSync.push(updatedProd);
              return updatedProd;
            }
            return p;
          });

          if (deductedProductsToSync.length > 0) {
            setProducts(nextProducts);
            setAllOrders((prev) =>
              prev.map((o) => (o.id === orderId ? { ...o, stockDeducted: true } : o))
            );
            try {
              localStorage.setItem("tw_products", JSON.stringify(nextProducts));
            } catch (err) {}

            Promise.allSettled([
              updateOrderStatusInFirestore(orderId, { status: "delivered", stockDeducted: true } as any),
              updateOrderOnServer(orderId, { status: "delivered", stockDeducted: true }),
              ...deductedProductsToSync.flatMap((prod) => [
                saveProductToFirestore(prod),
                updateProductOnServer(prod)
              ])
            ]).catch(() => {});
          }
        }
      }
    }
  };

  const handleForwardOrderToStore = async (orderId: string) => {
    const orderToForward = allOrders.find((o) => o.id === orderId);
    if (!orderToForward) return;

    const nowIso = new Date().toISOString();
    const updatedOrder: Order = {
      ...orderToForward,
      forwardedToStore: true,
      forwardedToStoreAt: nowIso
    };

    setAllOrders((prev) =>
      prev.map((o) => (o.id === orderId ? updatedOrder : o))
    );
    if (activeOrder && activeOrder.id === orderId) {
      setActiveOrder(updatedOrder);
    }

    clearAllSystemNotifications().catch(() => {});

    // Save to Firestore & server
    await Promise.allSettled([
      updateOrderStatusInFirestore(orderId, { forwardedToStore: true, forwardedToStoreAt: nowIso } as any),
      updateOrderOnServer(orderId, { forwardedToStore: true, forwardedToStoreAt: nowIso } as any)
    ]);

    playOrderAlertSound("chime");
    addToastNotification({
      order: updatedOrder,
      title: "تم إرسال الطلب للمتجر بنجاح! 📤",
      message: `تم إحالة وتنبيه متجر (${updatedOrder.storeName}) بالطلب #${orderId}. سيتاح اختيار وتوجيه الكابتن فور اعتماد المتجر للطلب.`,
      type: "status_change",
      targetRole: "admin"
    });

    // Broadcast in real-time to the store owner
    broadcastOrderForwardedToStore(updatedOrder);
  };

  const handleAssignDriverToOrder = async (orderId: string, driver: DriverMember | null) => {
    const driverUpdates: Partial<Order> = {
      driverId: driver ? driver.id : undefined,
      driverName: driver ? driver.name : undefined,
      driverPhone: driver ? driver.phone : undefined,
      driverVehicle: driver ? (driver.vehicle || "دراجة نارية") : undefined,
      assignedAt: driver ? new Date().toISOString() : undefined,
      status: driver ? "accepted" : undefined
    };

    setAllOrders((prev) =>
      prev.map((o) => {
        if (o.id === orderId) {
          const updated: Order = {
            ...o,
            ...driverUpdates,
            status: o.status === "pending" && driver ? "accepted" : o.status
          };
          if (activeOrder && activeOrder.id === orderId) {
            setActiveOrder(updated);
          }
          if (driver) {
            playOrderAlertSound("chime");
            addToastNotification({
              order: updated,
              title: "تم توجيه وتعيين كابتن للطلب 🛵",
              message: `تم إسناد الطلب #${orderId} إلى الكابتن (${driver.name}) بنجاح`,
              type: "driver_assigned",
              targetRole: "all"
            });
            showSystemNotification(`تعيين كابتن للطلب #${orderId}`, {
              body: `الكابتن ${driver.name} سيتولى توصيل الطلب إلى الزبون.`
            });
          }
          return updated;
        }
        return o;
      })
    );
    await Promise.allSettled([
      updateOrderStatusInFirestore(orderId, driverUpdates),
      updateOrderOnServer(orderId, driverUpdates)
    ]);
  };

  useEffect(() => {
    if (userRole) {
      localStorage.setItem("tw_user_role", userRole);
    }
    if (userProfile) {
      localStorage.setItem("tw_customer_user", JSON.stringify(userProfile));
      localStorage.setItem("tw_user_profile", JSON.stringify(userProfile));
    }
  }, [userRole, userProfile]);

  // Handlers for Cart
  const handleAddToCart = (
    product: Product,
    selectedSize?: StoreSize,
    selectedAdditions: StoreAddition[] = [],
    itemNote?: string
  ) => {
    const cleanNote = (itemNote || "").trim() || undefined;

    // Check if emergency rush / freeze mode is active
    if (emergencyRush) {
      addToastNotification({
        title: "استقبال الطلبات مجمّد حالياً 🚨",
        message: "تم تجميد استقبال الطلبات مؤقتاً للسيطرة على ضغط العمل. لا يمكن إضافة أصناف جديدة للسلة حتى يتم فك التجميد.",
        type: "warning"
      });
      return;
    }

    // Check if target store is closed
    const targetStore = stores.find((s) => s.id === product.storeId);
    if (targetStore && targetStore.status === "closed") {
      addToastNotification({
        title: "المتجر مغلق حالياً 🔴",
        message: `عذراً، متجر "${targetStore.name}" مغلق حالياً من قِبل صاحبه ولا يستقبل طلبات جديدة حتى يعاد فتحه.`,
        type: "warning"
      });
      return;
    }

    // 1. Check if product is out of stock
    const isOutOfStock = product.isAvailable === false || product.inStock === false || (product.stock !== undefined && product.stock <= 0);
    if (isOutOfStock) {
      addToastNotification({
        title: "عذراً، نفذت الكمية ❌",
        message: `الصنف "${product.name}" غير متوفر حالياً في المخزون حتى يتم تجديده.`,
        type: "warning"
      });
      return;
    }

    // 2. Check if user already reached maximum available stock in cart
    const currentQtyInCart = cartItems
      .filter((item) => item.product.id === product.id)
      .reduce((sum, item) => sum + item.quantity, 0);

    if (product.stock !== undefined && currentQtyInCart >= product.stock) {
      addToastNotification({
        title: "وصلت للحد الأقصى المتوفر ⚠️",
        message: `المخزون المتوفر من "${product.name}" هو ${product.stock} ${product.unit || "قطعة"} فقط.`,
        type: "warning"
      });
      return;
    }

    if (cartItems.length > 0 && cartItems[0].product.storeId !== product.storeId) {
      const currentStore = stores.find((s) => s.id === cartItems[0].product.storeId);
      const targetStore = stores.find((s) => s.id === product.storeId) || ({ id: product.storeId, name: "متجر آخر" } as Store);
      setStoreConflictModal({
        pendingProduct: product,
        pendingSize: selectedSize,
        pendingAdditions: selectedAdditions,
        pendingItemNote: cleanNote,
        targetStore,
        currentStore
      });
      return;
    }

    setCartItems((prev) => {
      const existing = prev.find((item) => {
        if (item.product.id !== product.id) return false;
        const sameSize = (item.selectedSize?.name || "") === (selectedSize?.name || "");
        const itemAdditions = item.selectedAdditions?.map((a) => a.name).sort().join(",") || "";
        const targetAdditions = selectedAdditions.map((a) => a.name).sort().join(",") || "";
        const sameNote = (item.itemNote || "").trim() === (cleanNote || "");
        return sameSize && itemAdditions === targetAdditions && sameNote;
      });

      if (existing) {
        return prev.map((item) => {
          if (item === existing) {
            return { ...item, quantity: item.quantity + 1 };
          }
          return item;
        });
      }

      const pricing = getCartItemPricing(product, targetStore, selectedSize, selectedAdditions);
      return [
        ...prev,
        {
          product,
          quantity: 1,
          selectedSize,
          selectedAdditions,
          totalItemPrice: pricing.totalItemPrice,
          originalItemPrice: pricing.hasDiscount ? pricing.originalTotalItemPrice : undefined,
          appliedDiscountPercent: pricing.hasDiscount ? pricing.discountPercent : undefined,
          ...(cleanNote ? { itemNote: cleanNote } : {})
        }
      ];
    });
  };

  const handleRemoveFromCart = (
    product: Product,
    selectedSize?: StoreSize,
    selectedAdditions: StoreAddition[] = [],
    itemNote?: string
  ) => {
    const cleanNote = (itemNote || "").trim();
    setCartItems((prev) => {
      const matchesBase = (item: CartItem) => {
        if (item.product.id !== product.id) return false;
        const sameSize = (item.selectedSize?.name || "") === (selectedSize?.name || "");
        const itemAdditions = item.selectedAdditions?.map((a) => a.name).sort().join(",") || "";
        const targetAdditions = selectedAdditions.map((a) => a.name).sort().join(",") || "";
        return sameSize && itemAdditions === targetAdditions;
      };

      const existing =
        prev.find((item) => matchesBase(item) && (item.itemNote || "").trim() === cleanNote) ||
        prev.find(matchesBase);

      if (!existing) return prev;

      if (existing.quantity === 1) {
        return prev.filter((item) => item !== existing);
      } else {
        return prev.map((item) => (item === existing ? { ...item, quantity: item.quantity - 1 } : item));
      }
    });
  };

  const handleUpdateCartItemNote = (index: number, note: string) => {
    setCartItems((prev) =>
      prev.map((item, idx) => {
        if (idx !== index) return item;
        return { ...item, itemNote: note };
      })
    );
  };

  const handleConfirmStoreSwitch = () => {
    if (!storeConflictModal) return;
    const { pendingProduct, pendingSize, pendingAdditions, pendingItemNote, targetStore } = storeConflictModal;
    const fullTargetStore = stores.find((s) => s.id === pendingProduct.storeId) || targetStore;
    const pricing = getCartItemPricing(pendingProduct, fullTargetStore, pendingSize, pendingAdditions || []);
    setCartItems([
      {
        product: pendingProduct,
        quantity: 1,
        selectedSize: pendingSize,
        selectedAdditions: pendingAdditions,
        totalItemPrice: pricing.totalItemPrice,
        originalItemPrice: pricing.hasDiscount ? pricing.originalTotalItemPrice : undefined,
        appliedDiscountPercent: pricing.hasDiscount ? pricing.discountPercent : undefined,
        ...(pendingItemNote ? { itemNote: pendingItemNote } : {})
      }
    ]);
    addToastNotification({
      title: "تم بدء سلة جديدة 🛒",
      message: `تم تفريغ السلة وبدء طلب جديد لمتجر (${targetStore.name}).`,
      type: "success"
    });
    setStoreConflictModal(null);
  };

  const handleCancelStoreSwitch = () => {
    setStoreConflictModal(null);
  };

  const handleCheckout = async (orderData: any) => {
    if (emergencyRush) {
      addToastNotification({
        title: "عذراً، استقبال الطلبات مجمّد حالياً 🚨",
        message: "تم تجميد استقبال الطلبات مؤقتاً للسيطرة على ضغط العمل. لا يمكن إتمام الطلب في الوقت الحالي.",
        type: "warning"
      });
      return;
    }

    const store = stores.find((s) => s.id === orderData.storeId);
    if (store && store.status === "closed") {
      addToastNotification({
        title: "المتجر مغلق حالياً 🔴",
        message: `عذراً، متجر "${store.name}" مغلق حالياً من قِبل صاحبه ولا يستقبل طلبات جديدة.`,
        type: "warning"
      });
      return;
    }
    const subtotal = cartItems.reduce((sum, item) => sum + item.totalItemPrice * item.quantity, 0);
    const deliveryFee = orderData.deliveryFee !== undefined && orderData.deliveryFee !== null
      ? Number(orderData.deliveryFee)
      : (store && store.deliveryFee !== undefined && store.deliveryFee !== null ? Number(store.deliveryFee) : 0);
    const total = orderData.total !== undefined ? Number(orderData.total) : (subtotal + deliveryFee);
    const orderId = orderData.id || "tw-" + Math.floor(Math.random() * 90000 + 10000);
    // Generate secure 4-digit delivery verification code (OTP) for the customer to give to the captain upon delivery
    const deliveryOtp = orderData.deliveryOtp || String(Math.floor(1000 + Math.random() * 9000));

    const newOrder: Order = {
      id: orderId,
      createdAt: new Date().toISOString(),
      status: "pending",
      subtotal,
      deliveryFee,
      total,
      storeName: store ? store.name : "متجر القرية",
      stockDeducted: true,
      deliveryOtp,
      forwardedToStore: false,
      storeAccepted: false,
      ...orderData
    };

    setActiveOrder(newOrder);
    setAllOrders((prev) => [newOrder, ...prev.filter((o) => o.id !== newOrder.id)]);
    setCartItems([]);
    setIsViewingCart(false);

    // Synchronize sold quantities with displayed stock synchronously:
    // With every sale, decrease the displayed quantity and increase soldCount until out of stock
    const itemsMap = new Map<string, number>();
    const itemsByNameMap = new Map<string, number>();
    for (const item of newOrder.items || []) {
      if (item.product) {
        const qty = Number(item.quantity) || 1;
        if (item.product.id) {
          itemsMap.set(item.product.id, (itemsMap.get(item.product.id) || 0) + qty);
        }
        if (item.product.name) {
          const key = `${newOrder.storeId || item.product.storeId}_${item.product.name.trim().toLowerCase()}`;
          itemsByNameMap.set(key, (itemsByNameMap.get(key) || 0) + qty);
        }
      }
    }

    const updatedProductsToSync: Product[] = [];
    let nextProducts = products;
    if (itemsMap.size > 0 || itemsByNameMap.size > 0) {
      nextProducts = products.map((p) => {
        let qtySold = itemsMap.get(p.id);
        if (!qtySold && p.name) {
          const key = `${p.storeId}_${p.name.trim().toLowerCase()}`;
          qtySold = itemsByNameMap.get(key);
        }

        if (qtySold && qtySold > 0) {
          const currentStock = p.stock !== undefined ? p.stock : 50;
          const newStock = Math.max(0, currentStock - qtySold);
          const currentSold = p.soldCount || 0;
          const newSold = currentSold + qtySold;
          const isDepleted = newStock <= 0;

          const updatedProd: Product = {
            ...p,
            stock: newStock,
            soldCount: newSold,
            inStock: !isDepleted,
            isAvailable: !isDepleted
          };
          updatedProductsToSync.push(updatedProd);
          return updatedProd;
        }
        return p;
      });

      if (updatedProductsToSync.length > 0) {
        setProducts(nextProducts);
        try {
          localStorage.setItem("tw_products", JSON.stringify(nextProducts));
        } catch (err) {
          console.warn("Failed saving products to localStorage:", err);
        }
      }
    }

    // Record customer ownership and initialize persistent status tracker immediately
    recordCustomerOrderId(newOrder.id);
    if (typeof window !== "undefined") {
      localStorage.setItem("tw_last_submitted_order_id", newOrder.id);
      localStorage.setItem(`tw_customer_seen_status_${newOrder.id}`, "pending");
      if (newOrder.customerPhone) {
        localStorage.setItem("tw_customer_phone", newOrder.customerPhone);
        localStorage.setItem("tw_user_phone", newOrder.customerPhone);
      }
      if (newOrder.customerName) {
        localStorage.setItem("tw_user_name", newOrder.customerName);
      }
      localStorage.setItem("tw_active_order", JSON.stringify(newOrder));
    }

    // Register customer push subscription immediately for this order
    if (isPushSupported()) {
      const allMyOrderIds = Array.from(new Set([newOrder.id, ...getMyCustomerOrderIds()]));
      subscribeToPushNotifications({
        role: "customer",
        identifier: cleanPhone(newOrder.customerPhone) || cleanPhone(userProfile?.phone) || newOrder.id,
        customerPhone: newOrder.customerPhone || userProfile?.phone || "",
        name: newOrder.customerName || userProfile?.name || "",
        orderId: newOrder.id,
        orderIds: allMyOrderIds
      }).catch(() => {});
    }

    // Save order & updated products to Firebase Firestore & server storage for multi-device sync
    await Promise.allSettled([
      saveOrderToFirestore(newOrder),
      saveOrderOnServer(newOrder),
      ...updatedProductsToSync.flatMap((prod) => [
        saveProductToFirestore(prod),
        updateProductOnServer(prod)
      ])
    ]);

    // Soft confirmation chime for customer + broadcast for Administration
    playOrderAlertSound("chime");
    broadcastNewOrder(newOrder);

    addToastNotification({
      order: newOrder,
      title: "تم إرسال طلبكم بنجاح! 🛍️",
      message: `طلب رقم #${newOrder.id} وصل لإدارة المنصة، جاري تدقيقه وتوجيهه لمتجر (${newOrder.storeName}).`,
      type: "new_order"
    });
  };

  const handleCustomOrder = async (customData: any) => {
    if (emergencyRush) {
      addToastNotification({
        title: "عذراً، استقبال الطلبات مجمّد حالياً 🚨",
        message: "تم تجميد استقبال الطلبات مؤقتاً للسيطرة على ضغط العمل. لا يمكن إرسال طلب مخصص في الوقت الحالي.",
        type: "warning"
      });
      return;
    }

    if (customData.storeId) {
      const store = stores.find((s) => s.id === customData.storeId);
      if (store && store.status === "closed") {
        addToastNotification({
          title: "المتجر مغلق حالياً 🔴",
          message: `عذراً، متجر "${store.name}" مغلق حالياً من قِبل صاحبه ولا يستقبل طلبات خاصة حتى يعاد فتحه.`,
          type: "warning"
        });
        return;
      }
    }

    const orderId = "tw-" + Math.floor(Math.random() * 90000 + 10000);
    const deliveryOtp = customData.deliveryOtp || String(Math.floor(1000 + Math.random() * 9000));
    
    // Synthesize structured items so custom orders display full item details just like standard orders!
    const customItems = (customData.items && customData.items.length > 0)
      ? customData.items
      : [{
          product: {
            id: `custom_item_${Date.now()}`,
            name: customData.customOrderText ? `طلب خاص: ${customData.customOrderText.slice(0, 45)}${customData.customOrderText.length > 45 ? "..." : ""}` : "طلب خاص مخصص",
            nameAr: customData.customOrderText ? `طلب خاص: ${customData.customOrderText.slice(0, 45)}${customData.customOrderText.length > 45 ? "..." : ""}` : "طلب خاص مخصص",
            description: customData.customOrderText || "تفاصيل ومواصفات الطلب الخاص المرسل من الزبون للمتجر",
            price: customData.estimatedBudget || 0,
            imageUrl: customData.customOrderImage || "https://images.unsplash.com/photo-1544717305-2782549b5136?w=500&auto=format&fit=crop&q=60",
            category: "طلبات خاصة",
            storeId: customData.storeId || "custom_order"
          },
          quantity: 1,
          notes: customData.notes || customData.customOrderText || "طلب خاص"
        }];

    const estimatedBudget = customData.estimatedBudget !== undefined && customData.estimatedBudget !== null ? Number(customData.estimatedBudget) : 0;
    const deliveryFee = customData.deliveryFee !== undefined && customData.deliveryFee !== null ? Number(customData.deliveryFee) : 0;
    const calculatedTotal = customData.total !== undefined ? Number(customData.total) : (estimatedBudget + deliveryFee);

    const newOrder: Order = {
      id: orderId,
      status: "pending",
      createdAt: new Date().toISOString(),
      items: customItems,
      subtotal: estimatedBudget,
      deliveryFee: deliveryFee,
      total: calculatedTotal,
      storeId: customData.storeId || "custom_order",
      storeName: customData.storeName || "طلب خاص من المتجر",
      customerName: customData.customerName || userProfile?.name || "زبون المنصة",
      customerPhone: customData.customerPhone || userProfile?.phone || "09xxxxxxxx",
      addressLandmark: customData.addressLandmark || selectedLandmark,
      addressDetails: customData.addressDetails,
      deliveryOtp,
      notes: customData.notes || customData.customOrderText,
      customOrderText: customData.customOrderText,
      customOrderImage: customData.customOrderImage,
      estimatedBudget: estimatedBudget > 0 ? estimatedBudget : undefined,
      isCustomStoreOrder: true,
      forwardedToStore: false,
      storeAccepted: false,
      ...customData
    };

    setActiveOrder(newOrder);
    setAllOrders((prev) => [newOrder, ...prev.filter((o) => o.id !== newOrder.id)]);

    // Record customer ownership and initialize persistent status tracker immediately
    recordCustomerOrderId(newOrder.id);
    if (typeof window !== "undefined") {
      localStorage.setItem("tw_last_submitted_order_id", newOrder.id);
      localStorage.setItem(`tw_customer_seen_status_${newOrder.id}`, "pending");
      if (newOrder.customerPhone) {
        localStorage.setItem("tw_customer_phone", newOrder.customerPhone);
        localStorage.setItem("tw_user_phone", newOrder.customerPhone);
      }
      if (newOrder.customerName) {
        localStorage.setItem("tw_user_name", newOrder.customerName);
      }
      localStorage.setItem("tw_active_order", JSON.stringify(newOrder));
    }

    // Register customer push subscription immediately for this custom order
    if (isPushSupported()) {
      const allMyOrderIds = Array.from(new Set([newOrder.id, ...getMyCustomerOrderIds()]));
      subscribeToPushNotifications({
        role: "customer",
        identifier: cleanPhone(newOrder.customerPhone) || cleanPhone(userProfile?.phone) || newOrder.id,
        customerPhone: newOrder.customerPhone || userProfile?.phone || "",
        name: newOrder.customerName || userProfile?.name || "",
        orderId: newOrder.id,
        orderIds: allMyOrderIds
      }).catch(() => {});
    }

    // Save custom order to Firebase Firestore & server storage
    await Promise.allSettled([
      saveOrderToFirestore(newOrder),
      saveOrderOnServer(newOrder)
    ]);

    // Soft confirmation chime for customer + broadcast for Administration
    playOrderAlertSound("chime");
    broadcastNewOrder(newOrder);

    addToastNotification({
      order: newOrder,
      title: "تم إرسال الطلب المخصص بنجاح 📋",
      message: `طلب خاص #${newOrder.id} وصل لإدارة المنصة، جاري تدقيقه وتوجيهه للمتجر.`,
      type: "new_order"
    });
  };

  const handleAuthSuccess = (profile: UserProfile, role: "customer" | "store_owner" | "admin" | "driver") => {
    localStorage.setItem("tw_customer_user", JSON.stringify(profile));
    localStorage.setItem("tw_user_role", role);
    
    // Save last active role for the AuthModal tab selection
    if (role === "store_owner") {
      localStorage.setItem("tw_last_active_role", "store");
    } else if (role === "driver") {
      localStorage.setItem("tw_last_active_role", "driver");
    } else if (role === "admin") {
      localStorage.setItem("tw_last_active_role", "staff");
    } else {
      localStorage.setItem("tw_last_active_role", "customer");
    }

    try {
      sessionStorage.removeItem("tw_guest_browsing");
    } catch {}
    setIsGuestBrowsing(false);
    setUserProfile(profile);
    setUserRole(role);
    setShowAuthModal(false);
    if (role === "driver") {
      setIsDriverMode(true);
      setIsAdminMode(false);
      setSelectedStore(null);
      setIsViewingCart(false);
      localStorage.setItem("tw_viewing_driver", "true");
      localStorage.setItem("tw_viewing_admin", "false");
    } else if (role === "admin") {
      setIsAdminMode(true);
      setIsDriverMode(false);
      setSelectedStore(null);
      setIsViewingCart(false);
      localStorage.setItem("tw_viewing_admin", "true");
      localStorage.setItem("tw_viewing_driver", "false");
    } else if (role === "store_owner") {
      const cleanPhone = (p?: string) => (p || "").replace(/[^0-9]/g, "");
      const matchedStore = stores.find(s => 
        (profile.storeId && s.id === profile.storeId) ||
        (profile.phone && cleanPhone(s.ownerPhone) === cleanPhone(profile.phone)) ||
        (profile.phone && cleanPhone(s.contactPhone) === cleanPhone(profile.phone)) ||
        (profile.name && s.name.includes(profile.name))
      );
      const sId = profile.storeId || matchedStore?.id || "store_" + Date.now();
      setCurrentStoreId(sId);
      localStorage.setItem("tw_current_store_id", sId);
      setIsAdminMode(false);
      setIsDriverMode(false);
      setSelectedStore(null);
      setIsViewingCart(false);
    } else {
      setIsAdminMode(false);
      setIsDriverMode(false);
    }
  };

  const handleLogout = () => {
    // Preserve tw_last_active_role and tw_saved_* credentials for fast PIN-only subsequent login
    if (userRole === "store_owner") {
      localStorage.setItem("tw_last_active_role", "store");
    } else if (userRole === "driver") {
      localStorage.setItem("tw_last_active_role", "driver");
    } else if (userRole === "admin") {
      localStorage.setItem("tw_last_active_role", "staff");
    } else {
      localStorage.setItem("tw_last_active_role", "customer");
    }

    localStorage.removeItem("tw_customer_user");
    localStorage.removeItem("tw_user_role");
    localStorage.removeItem("tw_current_store_id");
    localStorage.removeItem("tw_viewing_admin");
    localStorage.removeItem("tw_viewing_driver");
    sessionStorage.removeItem("tw_store_browsing_customer");
    try {
      sessionStorage.removeItem("tw_guest_browsing");
    } catch {}
    setIsGuestBrowsing(false);
    setIsStoreOwnerBrowsingAsCustomer(false);
    setUserProfile(null);
    setUserRole("guest");
    setCurrentStoreId(null);
    setCartItems([]);
    setActiveOrder(null);
    setSelectedStore(null);
    setIsViewingCart(false);
    setIsAdminMode(false);
    setIsDriverMode(false);
    setShowAccountModal(false);
    setShowAuthModal(true);

    addToastNotification({
      title: "تم تسجيل الخروج بنجاح 👋",
      message: "تم حفظ بياناتك بنجاح والرجوع إلى شاشة الدخول الرئيسية.",
      type: "info"
    });
  };

  const handleEnterGuestMode = () => {
    try {
      sessionStorage.setItem("tw_guest_browsing", "true");
    } catch {}
    setIsGuestBrowsing(true);
    setAuthModalPreset(null);
    setShowAuthModal(false);
  };

  const handleReturnToLogin = () => {
    try {
      sessionStorage.removeItem("tw_guest_browsing");
    } catch {}
    setIsGuestBrowsing(false);
    setSelectedStore(null);
    setIsViewingCart(false);
    setActiveOrder(null);
    setIsAdminMode(false);
    setIsDriverMode(false);
    setShowCustomerArchiveModal(false);
    setShowAccountModal(false);
    setAuthModalPreset(null);
    setShowAuthModal(true);
  };

  const handleDeleteAccount = async () => {
    const currentRole = userRole;
    const profile = userProfile;
    const cleanP = (p?: string) => (p || "").replace(/[^0-9]/g, "");
    const userPhone = cleanP(profile?.phone);

    // 1. =====================================================================
    // ROLE: CUSTOMER (حساب الزبون)
    // =====================================================================
    if (currentRole === "customer" || (!currentRole || currentRole === "guest")) {
      // A. Remove customer from registered customers list
      try {
        const rawC = localStorage.getItem("tw_registered_customers");
        if (rawC) {
          const list = JSON.parse(rawC);
          const filtered = list.filter((c: any) => {
            const cPhone = cleanP(c.phone);
            return (userPhone ? cPhone !== userPhone : true) && c.id !== profile?.id && c.name !== profile?.name;
          });
          localStorage.setItem("tw_registered_customers", JSON.stringify(filtered));
        }
      } catch {}

      // Add to deleted customer phones to prevent resurrection
      if (userPhone) {
        try {
          const rawDel = localStorage.getItem("tw_deleted_customer_phones") || "[]";
          const delList = JSON.parse(rawDel);
          if (!delList.includes(userPhone)) {
            delList.push(userPhone);
            localStorage.setItem("tw_deleted_customer_phones", JSON.stringify(delList));
          }
        } catch {}
      }

      // B. Cancel and unlink any active orders placed by this customer
      const myOrderIds = getMyCustomerOrderIds();
      const updatedOrdersToSync: Order[] = [];
      setAllOrders((prev) =>
        prev.map((o) => {
          const oPhone = cleanP(o.customerPhone);
          const isMyOrder = (userPhone && oPhone === userPhone) || myOrderIds.includes(o.id) || (activeOrder && activeOrder.id === o.id);
          if (isMyOrder && o.status !== "delivered" && o.status !== "cancelled") {
            const cancelled: Order = {
              ...o,
              status: "cancelled",
              cancellationReason: "تم إلغاء الطلب بسبب حذف حساب الزبون"
            };
            updatedOrdersToSync.push(cancelled);
            return cancelled;
          }
          return o;
        })
      );

      // C. Clear customer active sessions and storage
      setCartItems([]);
      setActiveOrder(null);
      localStorage.removeItem("tw_cart_items");
      localStorage.removeItem("tw_active_order");
      localStorage.removeItem("tw_last_submitted_order_id");
      localStorage.removeItem("tw_my_order_ids");
      localStorage.removeItem("tw_saved_customer_name");
      localStorage.removeItem("tw_saved_customer_phone");
      localStorage.removeItem("tw_saved_customer_pin");
      localStorage.removeItem("tw_saved_customer_address");
      localStorage.removeItem("tw_remembered_name");
      localStorage.removeItem("tw_remembered_phone");
      localStorage.removeItem("tw_customer_user");
      localStorage.removeItem("tw_user_profile");
      localStorage.removeItem("tw_user_role");
      localStorage.removeItem("tw_last_active_role");

      // D. Cloud & Server cleanup
      await Promise.allSettled([
        userPhone ? deleteCustomerFromFirestore(userPhone) : Promise.resolve(true),
        userPhone ? deleteCustomerOnServer(userPhone) : Promise.resolve(true),
        ...updatedOrdersToSync.flatMap((ord) => [
          updateOrderStatusInFirestore(ord.id, { status: "cancelled", cancellationReason: "تم إلغاء الطلب بسبب حذف حساب الزبون" } as any),
          updateOrderOnServer(ord.id, { status: "cancelled", cancellationReason: "تم إلغاء الطلب بسبب حذف حساب الزبون" } as any)
        ])
      ]);

      try {
        sessionStorage.removeItem("tw_guest_browsing");
      } catch {}
      setIsGuestBrowsing(false);
      setUserProfile(null);
      setUserRole("guest");
      setShowAccountModal(false);
      setShowAuthModal(true);

      addToastNotification({
        title: "تم حذف حسابك بنجاح ✅",
        message: "تم حذف حساب الزبون وتفريغ السلة وإلغاء الطلبات النشطة ومزامنة البيانات في المنصة.",
        type: "success"
      });
      return;
    }

    // 2. =====================================================================
    // ROLE: STORE OWNER (حساب صاحب المتجر)
    // =====================================================================
    if (currentRole === "store_owner") {
      const targetStore = stores.find(
        (s) =>
          (currentStoreId && s.id === currentStoreId) ||
          (profile?.storeId && s.id === profile.storeId) ||
          (userPhone && (cleanP(s.ownerPhone) === userPhone || cleanP(s.contactPhone) === userPhone)) ||
          (profile?.name && s.name.includes(profile.name))
      );
      const storeIdToDelete = targetStore?.id || currentStoreId || profile?.storeId;

      if (storeIdToDelete) {
        // A. Add to deleted store IDs
        let deletedStoreIds: string[] = [];
        try {
          deletedStoreIds = JSON.parse(localStorage.getItem("tw_deleted_store_ids") || "[]");
          if (!deletedStoreIds.includes(storeIdToDelete)) {
            deletedStoreIds.push(storeIdToDelete);
            localStorage.setItem("tw_deleted_store_ids", JSON.stringify(deletedStoreIds));
          }
        } catch {}

        // B. Remove store from state & localStorage
        setStores((prev) => {
          const next = prev.filter((s) => s.id !== storeIdToDelete);
          localStorage.setItem("tw_stores", JSON.stringify(next));
          return next;
        });

        // C. Remove all products belonging to this store
        const productsToDelete = products.filter((p) => p.storeId === storeIdToDelete);
        let deletedProdIds: string[] = [];
        try {
          deletedProdIds = JSON.parse(localStorage.getItem("tw_deleted_product_ids") || "[]");
          productsToDelete.forEach((p) => {
            if (!deletedProdIds.includes(p.id)) deletedProdIds.push(p.id);
          });
          localStorage.setItem("tw_deleted_product_ids", JSON.stringify(deletedProdIds));
        } catch {}

        setProducts((prev) => {
          const next = prev.filter((p) => p.storeId !== storeIdToDelete);
          localStorage.setItem("tw_products", JSON.stringify(next));
          return next;
        });

        // D. Cancel any pending or preparing orders for this store
        const storeOrdersToCancel: Order[] = [];
        setAllOrders((prev) =>
          prev.map((o) => {
            if (o.storeId === storeIdToDelete && o.status !== "delivered" && o.status !== "cancelled") {
              const cancelled: Order = {
                ...o,
                status: "cancelled",
                cancellationReason: "تم إغلاق وحذف المتجر من المنصة"
              };
              storeOrdersToCancel.push(cancelled);
              return cancelled;
            }
            return o;
          })
        );

        // E. Cloud & Server cleanup for store & products
        await Promise.allSettled([
          deleteStoreFromFirestore(storeIdToDelete),
          deleteStoreOnServer(storeIdToDelete),
          ...productsToDelete.flatMap((p) => [
            deleteProductFromFirestore(p.id),
            deleteProductOnServer(p.id)
          ]),
          ...storeOrdersToCancel.flatMap((ord) => [
            updateOrderStatusInFirestore(ord.id, { status: "cancelled", cancellationReason: "تم إغلاق وحذف المتجر من المنصة" } as any),
            updateOrderOnServer(ord.id, { status: "cancelled", cancellationReason: "تم إغلاق وحذف المتجر من المنصة" } as any)
          ])
        ]);
      }

      // F. Clear store owner credentials
      localStorage.removeItem("tw_saved_store_phone");
      localStorage.removeItem("tw_saved_store_name");
      localStorage.removeItem("tw_saved_store_id");
      localStorage.removeItem("tw_saved_store_pin");
      localStorage.removeItem("tw_current_store_id");
      localStorage.removeItem("tw_user_profile");
      localStorage.removeItem("tw_customer_user");
      localStorage.removeItem("tw_user_role");
      localStorage.removeItem("tw_last_active_role");
      sessionStorage.removeItem("tw_store_browsing_customer");

      setCurrentStoreId(null);
      setIsStoreOwnerBrowsingAsCustomer(false);
      try {
        sessionStorage.removeItem("tw_guest_browsing");
      } catch {}
      setIsGuestBrowsing(false);
      setUserProfile(null);
      setUserRole("guest");
      setShowAccountModal(false);
      setShowAuthModal(true);

      addToastNotification({
        title: "تم حذف حساب المتجر بنجاح 🏪❌",
        message: `تم حذف المتجر (${targetStore?.name || "المتجر"}) وكافة الأصناف التابعة له وإلغاء الطلبات المعلقة ومزامنة الحذف عبر المنصة.`,
        type: "success"
      });
      return;
    }

    // 3. =====================================================================
    // ROLE: DRIVER (حساب كابتن التوصيل)
    // =====================================================================
    if (currentRole === "driver") {
      const targetDriver = driversList.find(
        (d) =>
          (userPhone && cleanP(d.phone) === userPhone) ||
          (profile?.name && (d.name === profile.name || d.name.includes(profile.name) || profile.name.includes(d.name))) ||
          (profile?.id && d.id === profile.id)
      );
      const driverIdToDelete = targetDriver?.id;
      const driverPhoneToDelete = targetDriver?.phone || profile?.phone;

      if (driverIdToDelete) {
        // A. Add to deleted driver IDs
        let deletedDriverIds: string[] = [];
        try {
          deletedDriverIds = JSON.parse(localStorage.getItem("tw_deleted_driver_ids") || "[]");
          if (!deletedDriverIds.includes(driverIdToDelete)) {
            deletedDriverIds.push(driverIdToDelete);
            localStorage.setItem("tw_deleted_driver_ids", JSON.stringify(deletedDriverIds));
          }
        } catch {}

        // B. Remove from driversList state & localStorage
        setDriversList((prev) => {
          const next = prev.filter((d) => d.id !== driverIdToDelete && cleanP(d.phone) !== cleanP(driverPhoneToDelete));
          localStorage.setItem("tw_drivers_list", JSON.stringify(next));
          localStorage.setItem("tw_drivers", JSON.stringify(next));
          return next;
        });

        // C. Unassign any orders assigned to this driver so other drivers/admin can assign them
        const unassignedOrdersToSync: Order[] = [];
        setAllOrders((prev) =>
          prev.map((o) => {
            const ordDriverPhone = cleanP(o.driverPhone);
            const isAssignedToThis =
              (driverPhoneToDelete && ordDriverPhone === cleanP(driverPhoneToDelete)) ||
              (driverIdToDelete && o.driverId === driverIdToDelete) ||
              (targetDriver?.name && o.driverName === targetDriver.name);

            if (isAssignedToThis && o.status !== "delivered" && o.status !== "cancelled") {
              const unassigned: Order = {
                ...o,
                driverId: undefined,
                driverName: undefined,
                driverPhone: undefined,
                driverVehicle: undefined,
                assignedAt: undefined,
                status: o.status === "picked_up" ? "preparing" : o.status
              };
              unassignedOrdersToSync.push(unassigned);
              return unassigned;
            }
            return o;
          })
        );

        // D. Cloud & Server cleanup for driver
        await Promise.allSettled([
          deleteDriverFromFirestore(driverIdToDelete),
          deleteDriverOnServer(driverIdToDelete),
          ...unassignedOrdersToSync.flatMap((ord) => [
            updateOrderStatusInFirestore(ord.id, {
              driverId: null,
              driverName: null,
              driverPhone: null,
              driverVehicle: null,
              assignedAt: null,
              status: ord.status
            } as any),
            updateOrderOnServer(ord.id, {
              driverId: undefined,
              driverName: undefined,
              driverPhone: undefined,
              driverVehicle: undefined,
              assignedAt: undefined,
              status: ord.status
            } as any)
          ])
        ]);
      }

      // E. Clear driver credentials
      localStorage.removeItem("tw_saved_driver_user");
      localStorage.removeItem("tw_saved_driver_name");
      localStorage.removeItem("tw_saved_driver_phone");
      localStorage.removeItem("tw_saved_driver_pin");
      localStorage.removeItem("tw_viewing_driver");
      localStorage.removeItem("tw_user_profile");
      localStorage.removeItem("tw_customer_user");
      localStorage.removeItem("tw_user_role");
      localStorage.removeItem("tw_last_active_role");

      setIsDriverMode(false);
      try {
        sessionStorage.removeItem("tw_guest_browsing");
      } catch {}
      setIsGuestBrowsing(false);
      setUserProfile(null);
      setUserRole("guest");
      setShowAccountModal(false);
      setShowAuthModal(true);

      addToastNotification({
        title: "تم حذف حساب الكابتن بنجاح 🛵❌",
        message: `تم حذف حساب الكابتن (${targetDriver?.name || "الكابتن"}) وإلغاء تخصيص المهام بنجاح ومزامنة أسطول التوصيل.`,
        type: "success"
      });
      return;
    }

    // 4. Admin Protection
    if (currentRole === "admin") {
      addToastNotification({
        title: "حساب الإدارة محمي 🛡️",
        message: "حساب المدير العام والإدارة المركزية محمي ومحصن ولا يمكن حذفه تلقائياً للحفاظ على استقرار تشغيل المنصة.",
        type: "warning"
      });
      return;
    }
  };

  const handleCleanSlateData = async (options: { target: "all" | "orders_only" | "restore_defaults" | "zero_transactions" }) => {
    if (options.target === "restore_defaults") {
      localStorage.removeItem("tw_clean_slate_active");
      localStorage.removeItem("tw_stores");
      localStorage.removeItem("tw_products");
      localStorage.removeItem("tw_orders");
      setStores(initialStores);
      setProducts(initialProducts);
      setAllOrders(initialOrders);
      await Promise.allSettled([
        restoreDefaultsOnServer(),
        reseedFirestoreDemoData()
      ]);
      addToastNotification({
        order: {
          id: "tw-reset",
          storeId: "",
          storeName: "توصيل القرية",
          items: [],
          subtotal: 0,
          deliveryFee: 0,
          total: 0,
          status: "pending",
          createdAt: new Date().toISOString(),
          customerName: "",
          customerPhone: "",
          addressLandmark: ""
        },
        title: "تمت استعادة البيانات التوضيحية الافتراضية بنجاح 🔄",
        message: "تمت استعادة قائمة المتاجر والمنتجات والطلبات التوضيحية للتجربة.",
        type: "info"
      });
    } else if (options.target === "zero_transactions" || options.target === "orders_only") {
      setAllOrders([]);
      localStorage.setItem("tw_orders", JSON.stringify([]));
      localStorage.setItem("tw_orders_list", JSON.stringify([]));
      localStorage.setItem("tw_all_orders", JSON.stringify([]));
      setDriversList((prev) =>
        prev.map((d) => ({
          ...d,
          totalDeliveries: 0,
          earnings: 0
        }))
      );
      await Promise.allSettled([
        cleanSlateOnServer(options.target),
        cleanSlateFirestore(options.target)
      ]);
      addToastNotification({
        order: {
          id: "tw-reset",
          storeId: "",
          storeName: "توصيل القرية",
          items: [],
          subtotal: 0,
          deliveryFee: 0,
          total: 0,
          status: "pending",
          createdAt: new Date().toISOString(),
          customerName: "",
          customerPhone: "",
          addressLandmark: ""
        },
        title: options.target === "zero_transactions" ? "تم تصفير الأنشطة والعمليات والإحصائيات 0️⃣✨" : "تم تفريغ وتصفير سجل الطلبات التجريبية 📦✨",
        message: options.target === "zero_transactions"
          ? "تم تصفير جميع الطلبات والمعاملات وإحصائيات الكباتن بنجاح مع بقاء المحلات والمنتجات والحسابات كاملة."
          : "تم مسح جميع الطلبات التجريبية مع بقاء المتاجر والمنتجات والإعدادات كاملة.",
        type: "info"
      });
    } else {
      // target === "all" (Clean Slate)
      localStorage.setItem("tw_clean_slate_active", "true");
      setStores([]);
      setProducts([]);
      setAllOrders([]);
      localStorage.setItem("tw_stores", JSON.stringify([]));
      localStorage.setItem("tw_products", JSON.stringify([]));
      localStorage.setItem("tw_orders", JSON.stringify([]));
      localStorage.setItem("tw_orders_list", JSON.stringify([]));
      localStorage.setItem("tw_all_orders", JSON.stringify([]));
      await Promise.allSettled([
        cleanSlateOnServer("all"),
        cleanSlateFirestore("all")
      ]);
      addToastNotification({
        order: {
          id: "tw-reset",
          storeId: "",
          storeName: "توصيل القرية",
          items: [],
          subtotal: 0,
          deliveryFee: 0,
          total: 0,
          status: "pending",
          createdAt: new Date().toISOString(),
          customerName: "",
          customerPhone: "",
          addressLandmark: ""
        },
        title: "تم تصفير الأمثلة والبدء على نظافة 🧹✨",
        message: "أصبح التطبيق الآن جاهزاً على نظافة مع الحفاظ التام على كامل إعدادات وحسابات البرنامج.",
        type: "info"
      });
    }
  };

  const handleShareWhatsApp = (type: "regular" | "business") => {
    const liveAppUrl = getAppUrl();
    const templates = getShareTemplates("توصيل", liveAppUrl);
    openWhatsApp({
      message: templates.headerQuickShare,
      type
    });
  };

  const handleCopyLink = () => {
    const liveAppUrl = getAppUrl();
    navigator.clipboard.writeText(liveAppUrl);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2500);
  };

  // Filtered Stores
  const visibleStores = stores.filter((store) => {
    if (!store || store.isApproved === false || store.isHidden === true) return false;
    // Fleet delivery captains are internal platform staff and should never appear in driver services
    if (store.id.startsWith("service_driver_") || store.id === "service_hamza_oweir") return false;
    const matchesCategory =
      selectedCategory === "all" ||
      store.category === selectedCategory ||
      (selectedCategory === "clothes" && (store.category === "cat_mtuj2s13ho2" || store.category === "ألبسة وملابس وأزياء" || store.category?.includes("cloth")));
    const storeText = `${store.name || ""} ${store.description || ""} ${store.featuredProduct || ""}`;
    const matchesSearch = matchesArabicSearch(storeText, searchQuery);
    return matchesCategory && matchesSearch;
  });

  const offerProducts = products.filter((p) => {
    const productStore = stores.find((s) => s.id === p.storeId);
    const hasStoreDiscount = getStoreDiscountPercent(productStore) > 0;
    return (
      (p.isOffer || hasStoreDiscount) &&
      !p.isHidden &&
      p.isApproved !== false &&
      p.approvalStatus !== "pending" &&
      p.approvalStatus !== "rejected"
    );
  });

  // Group active offers by store so customers order from a single store per delivery
  const storesWithOffers = useMemo(() => {
    const map = new Map<string, Product[]>();
    offerProducts.forEach((p) => {
      const list = map.get(p.storeId) || [];
      list.push(p);
      map.set(p.storeId, list);
    });

    return stores
      .filter((s) => map.has(s.id))
      .map((s) => ({
        store: s,
        offers: map.get(s.id) || []
      }));
  }, [stores, offerProducts]);
  const totalCartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  // First-time install / logged-out visitor: show full-screen Login Page with top "تصفح كزائر" button
  if (userRole === "guest" && !userProfile && !isGuestBrowsing) {
    return (
      <>
        <OfflineBanner />
        <AuthModal
          onRegister={(profile, role) => {
            setAuthModalPreset(null);
            handleAuthSuccess(profile, role);
          }}
          stores={stores}
          onAddStore={handleAddNewStore}
          categories={categories}
          initialAuthMode={authModalPreset?.mode}
          initialRegisterType={authModalPreset?.registerType}
          initialStoreCategory={authModalPreset?.storeCategory}
          activeOrder={activeOrder}
          onTrackOrder={() => {
            if (activeOrder) {
              handleEnterGuestMode();
            }
          }}
          onClose={handleEnterGuestMode}
          driversList={driversList}
          onOpenManagerSecretModal={() => setShowManagerSecretModal(true)}
        />
        <ManagerSecretAuthModal
          isOpen={showManagerSecretModal}
          onClose={() => setShowManagerSecretModal(false)}
          onSuccess={(managerData) => {
            try {
              sessionStorage.removeItem("tw_guest_browsing");
            } catch {}
            setIsGuestBrowsing(false);
            setShowManagerSecretModal(false);
            setUserProfile({
              name: managerData.name,
              phone: managerData.phone,
              pin: managerData.pin,
              role: "manager",
              staffId: managerData.staffId,
              permissions: managerData.permissions,
            });
            setUserRole("admin");
            setIsAdminMode(true);
            setIsDriverMode(false);
            setCurrentStoreId(null);
            localStorage.setItem("tw_user_role", "admin");
            localStorage.setItem("tw_user_name", managerData.name);
            localStorage.setItem("tw_user_phone", managerData.phone);
            localStorage.setItem("tw_active_staff_id", managerData.staffId);
            localStorage.setItem("tw_staff_role", "manager");
            localStorage.setItem("tw_viewing_admin", "true");
            localStorage.setItem("tw_viewing_driver", "false");

            addToastNotification({
              title: "مرحباً بالمدير العام 🛡️",
              message: `تم تسجيل الدخول بنجاح بحساب (${managerData.name}) - كامل صلاحيات الإدارة متاحة.`,
              type: "success",
            });
          }}
        />
      </>
    );
  }

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-slate-50 text-slate-800 flex flex-col items-center font-sans selection:bg-orange-500 selection:text-slate-950 pb-12" dir="rtl">
      {/* Offline Connectivity Status Banner */}
      <OfflineBanner />

      {/* Unified Sticky Top Header Container */}
      <div className="w-full sticky top-0 z-50 shadow-xs">
        {/* Seamless Customer Shopping Mode for Store Owners Banner */}
        {userRole === "store_owner" && isStoreOwnerBrowsingAsCustomer && (
          <div className="bg-slate-900 text-white px-3 sm:px-6 py-2 flex items-center justify-between gap-2 border-b border-orange-500/40">
            <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
              <span className="relative flex h-2 w-2 sm:h-2.5 sm:w-2.5 shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 sm:h-2.5 sm:w-2.5 bg-emerald-500"></span>
              </span>
              <span className="text-[11px] sm:text-sm font-bold text-slate-100 truncate">
                <span className="hidden xs:inline">🛍️ تتصفح كزبون (متجرك / مهنتك نشطة بالخلفية)</span>
                <span className="xs:hidden">🛍️ وضع الزبون</span>
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setSelectedStore(null);
                setIsViewingCart(false);
                handleToggleStoreOwnerCustomerBrowsing(false);
                addToastNotification({
                  title: "مرحباً بك مجدداً 🏪",
                  message: "تمت العودة إلى لوحة إدارة متجرك بنجاح",
                  type: "success"
                });
              }}
              className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 active:scale-95 text-slate-950 font-black text-xs px-2.5 sm:px-3.5 py-1.5 rounded-xl transition-all shadow-sm flex items-center gap-1.5 cursor-pointer shrink-0 border border-orange-300"
            >
              <StoreIcon className="w-3.5 h-3.5" />
              <span className="hidden xs:inline">العودة لإدارة متجري 🏪</span>
              <span className="xs:hidden">متجري 🏪</span>
            </button>
          </div>
        )}

        {/* Driver / Captain Customer Shopping Mode Floating Banner */}
        {userRole === "driver" && !isDriverMode && (
          <div className="bg-slate-900 text-white px-3 sm:px-6 py-2 flex items-center justify-between gap-2 border-b border-blue-500/40">
            <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
              <span className="relative flex h-2 w-2 sm:h-2.5 sm:w-2.5 shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 sm:h-2.5 sm:w-2.5 bg-blue-500"></span>
              </span>
              <span className="text-[11px] sm:text-sm font-bold text-slate-100 truncate">
                <span className="hidden xs:inline">🛍️ تتصفح كزبون (حساب الكابتن متاح لاستلام الطلبات)</span>
                <span className="xs:hidden">🛍️ وضع الزبون</span>
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setSelectedStore(null);
                setIsViewingCart(false);
                setIsDriverMode(true);
                localStorage.setItem("tw_viewing_driver", "true");
                addToastNotification({
                  title: "مرحباً بك مجدداً 🚴",
                  message: "تمت العودة إلى لوحة مهام الكابتن",
                  type: "success"
                });
              }}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 active:scale-95 text-white font-black text-xs px-2.5 sm:px-3.5 py-1.5 rounded-xl transition-all shadow-sm flex items-center gap-1.5 cursor-pointer shrink-0 border border-blue-400"
            >
              <Bike className="w-3.5 h-3.5" />
              <span className="hidden xs:inline">العودة للوحة الكابتن 🚴</span>
              <span className="xs:hidden">الكابتن 🚴</span>
            </button>
          </div>
        )}

        {/* Admin / Staff Customer Shopping Mode Floating Banner */}
        {userRole === "admin" && !isAdminMode && (
          <div className="bg-slate-900 text-white px-3 sm:px-6 py-2 flex items-center justify-between gap-2 border-b border-purple-500/50">
            <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
              <span className="relative flex h-2 w-2 sm:h-2.5 sm:w-2.5 shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 sm:h-2.5 sm:w-2.5 bg-purple-500"></span>
              </span>
              <span className="text-[11px] sm:text-sm font-bold text-slate-100 truncate">
                <span className="hidden xs:inline">🛍️ تتصفح كزبون (حساب: {activeStaffMemberInfo?.name || "الإدارة"} نشط)</span>
                <span className="xs:hidden">🛍️ وضع الزبون</span>
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setSelectedStore(null);
                setIsViewingCart(false);
                setIsAdminMode(true);
                localStorage.setItem("tw_viewing_admin", "true");
                addToastNotification({
                  title: "مرحباً بك مجدداً 🛡️",
                  message: `تمت العودة إلى لوحة مهامك الإدارية (${activeStaffMemberInfo?.name || "الإدارة"})`,
                  type: "success"
                });
              }}
              className="bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-600 hover:from-purple-500 hover:to-indigo-500 active:scale-95 text-white font-black text-xs px-2.5 sm:px-3.5 py-1.5 rounded-xl transition-all shadow-md flex items-center gap-1.5 cursor-pointer shrink-0 border border-purple-400"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-amber-300" />
              <span className="hidden xs:inline">العودة لمهامي 🛡️</span>
              <span className="xs:hidden">مهامي 🛡️</span>
            </button>
          </div>
        )}

        {/* Prominent App Update Banner */}
        {hasNewUpdate && (
          <div className="bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 text-white px-3 sm:px-6 py-2.5 text-xs font-black flex flex-wrap items-center justify-between gap-2 shadow-md select-none sticky top-0 z-50">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-white animate-spin-slow shrink-0" />
              <span>
                يتوفر إصدار جديد يتضمن كود تسليم واستلام الطلبية 🔑 وإلغاء التنبيهات المكررة
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleApplyUpdate}
                className="bg-white text-orange-950 hover:bg-orange-50 font-black px-3.5 py-1.5 rounded-xl text-xs shadow-xs cursor-pointer transition-all active:scale-95 flex items-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5 text-orange-600" />
                <span>تحديث وتطبيق فوري 🔄</span>
              </button>
            </div>
          </div>
        )}

        {/* Top Application Header */}
        <header className="w-full bg-white/95 backdrop-blur-md border-b border-slate-200/80 py-2 sm:py-3 px-2.5 sm:px-6 select-none">
        <div className="max-w-7xl mx-auto w-full flex items-center justify-between gap-1.5 sm:gap-4">
          {/* Logo & Branding - 4 Rapid clicks opens Secret Manager Gate */}
          <div
            onClick={handleHeaderBikeClick}
            className="flex items-center gap-1.5 sm:gap-2.5 cursor-pointer shrink-0 select-none"
            title="توصيل القرية"
          >
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-slate-900 text-orange-500 flex items-center justify-center shadow-md border border-slate-800 shrink-0">
              <Bike className="w-4.5 h-4.5 sm:w-5.5 sm:h-5.5 animate-bounce-slow" />
            </div>
            <div>
              <h1 className="font-extrabold text-slate-900 text-xs sm:text-xl tracking-tight leading-none">
                توصيل
              </h1>
              <p className="text-[9px] text-slate-400 font-bold leading-none mt-1 hidden xs:block">
                توصيل المتاجر والقرية
              </p>
            </div>
          </div>

          {/* Header Action Buttons */}
          <div className="flex items-center justify-end gap-1 sm:gap-2 shrink-0">
            {/* In-App Direct Refresh Button: Single Click = Quick Smart Data Sync, Dropdown = Advanced Options */}
            <div className="relative flex items-center">
              <button
                type="button"
                onClick={handleInAppRefresh}
                onContextMenu={(e) => {
                  e.preventDefault();
                  setShowInAppRefreshModal(true);
                }}
                disabled={isAppRefreshing}
                className={`py-1.5 px-2 sm:px-2.5 rounded-xl border transition-all cursor-pointer flex items-center gap-1 text-xs font-black shadow-xs active:scale-95 shrink-0 select-none ${
                  isAppRefreshing 
                    ? "bg-orange-50 border-orange-300 text-orange-900" 
                    : "border-slate-200/90 bg-white hover:bg-orange-50/70 hover:border-orange-300 text-slate-800"
                }`}
                title="ريفرش وتحديث مباشر للتطبيق والبيانات من الداخل"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 text-orange-600 shrink-0 ${
                    isAppRefreshing ? "animate-spin" : ""
                  }`}
                />
                <span className="hidden xs:inline">
                  {isAppRefreshing ? "جاري التحديث..." : "تحديث 🔄"}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setShowInAppRefreshModal(true)}
                className="py-1 px-1 text-slate-400 hover:text-orange-600 transition-colors hidden sm:flex items-center justify-center cursor-pointer"
                title="خيارات الريفرش والتحديث المتقدمة"
              >
                <span className="text-[10px] font-black">▾</span>
              </button>
            </div>

            {/* Independent Standalone Mode Button & Indicator (Opens independent of Chrome) */}
            {!isStandalone ? (
              <button
                type="button"
                onClick={() => setShowInstallModal(true)}
                className="py-1.5 px-2 sm:px-2.5 rounded-xl border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 transition-all cursor-pointer flex items-center gap-1 text-xs font-black shadow-xs active:scale-95 shrink-0 select-none"
                title="فتح وتثبيت التطبيق كنافذة مستقلة بدون قوقل كروم"
              >
                <Download className="w-3.5 h-3.5 text-emerald-600 animate-bounce shrink-0" />
                <span className="hidden sm:inline">تطبيق مستقل 📲</span>
                <span className="sm:hidden">تثبيت 📲</span>
              </button>
            ) : (
              <div
                className="py-1 px-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-[10px] font-black hidden lg:flex items-center gap-1 shadow-2xs select-none"
                title="التطبيق يعمل كنافذة مستقلة دون متصفح كروم"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                <span>مستقل ⚡</span>
              </div>
            )}

            {/* Real-time Offline Mode Indicator Badge */}
            {!isOnline && (
              <button
                type="button"
                onClick={() => {
                  addToastNotification({
                    title: "وضع عدم الاتصال بالإنترنت 📡",
                    message: "أنت تتصفح التطبيق في وضع الأوفلاين. جميع المتاجر، السلة، والطلبات تعمل محلياً وبشكل فوري دون انقطاع.",
                    type: "warning"
                  });
                }}
                className="py-1.5 px-2 sm:px-3 rounded-xl border border-amber-400/60 bg-amber-500/20 hover:bg-amber-500/30 text-amber-900 transition-all cursor-pointer flex items-center gap-1 text-xs font-black shadow-xs active:scale-95 shrink-0 select-none animate-pulse"
                title="أنت في وضع عدم الاتصال - التطبيق يعمل محلياً"
              >
                <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
                <WifiOff className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span className="hidden sm:inline">أوفلاين</span>
              </button>
            )}

            {/* App Update Notification Icon & Button */}
            {hasNewUpdate && (
              <button
                type="button"
                onClick={() => setShowUpdateModal(true)}
                className="py-1.5 px-2 sm:px-3 rounded-xl border border-amber-300 bg-gradient-to-r from-amber-100/95 via-orange-100/90 to-amber-50 hover:from-amber-200 hover:to-orange-200 text-amber-950 transition-all cursor-pointer flex items-center gap-1.5 text-xs font-black shadow-xs active:scale-95 animate-pulse shrink-0"
                title="يوجد تحديث وميزات جديدة للتطبيق - اضغط للتحديث"
              >
                <div className="relative flex items-center justify-center">
                  <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-orange-600 animate-spin-slow shrink-0" />
                  <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-orange-600 ring-2 ring-white animate-ping" />
                </div>
                <span className="hidden sm:inline text-orange-950 font-black">تحديث جديد 🚀</span>
              </button>
            )}

            {/* Sound Notification quick toggle & settings button */}
            <button
              type="button"
              onClick={() => setShowSoundModal(true)}
              className={`p-1.5 sm:py-2 sm:px-2.5 rounded-xl border transition-all cursor-pointer flex items-center justify-center gap-1.5 text-xs font-black shadow-xs active:scale-95 shrink-0 ${
                userRole !== "customer" && userRole !== "guest" ? "hidden sm:flex" : "flex"
              } ${
                soundEnabled
                  ? "border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-800"
                  : "border-slate-200 bg-slate-100 hover:bg-slate-200 text-slate-500"
              }`}
              title="إعدادات وتخصيص رنين وتنبيهات الطلبات"
            >
              {soundEnabled ? (
                <Volume2 className="w-4 h-4 text-emerald-600 animate-pulse" />
              ) : (
                <VolumeX className="w-4 h-4 text-slate-400" />
              )}
              <span className="hidden md:inline">
                {soundEnabled ? "صوت التنبيه مفعّل" : "الصوت مكتوم"}
              </span>
            </button>

            {activeOrder && (
              <button
                type="button"
                onClick={() => {
                  setSelectedStore(null);
                  setIsViewingCart(false);
                  setIsAdminMode(false);
                }}
                className="bg-orange-500 text-white hover:bg-orange-600 font-extrabold text-xs py-1.5 px-2 sm:py-2 sm:px-3.5 rounded-xl shadow-xs hover:shadow transition-all flex items-center gap-1 cursor-pointer animate-pulse shrink-0"
                title="متابعة وتتبع طلبك الحالي"
              >
                <span className="w-2 h-2 rounded-full bg-white animate-ping inline-block shrink-0" />
                <span className="hidden xs:inline">تتبع طلبك</span>
                <span className="xs:hidden">طلبك</span>
              </button>
            )}

            {/* User Login & Account Switch Button in Header */}
            {!userProfile || userRole === "guest" ? (
              <button
                type="button"
                onClick={handleReturnToLogin}
                className="py-1.5 px-2.5 sm:py-2 sm:px-4 rounded-xl border border-orange-400/80 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white transition-all cursor-pointer flex items-center justify-center gap-1.5 text-xs font-black shadow-md shadow-orange-500/20 active:scale-95 whitespace-nowrap shrink-0"
                title="العودة إلى صفحة تسجيل الدخول الرئيسية"
              >
                <LogIn className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white shrink-0" />
                <span>تسجيل الدخول</span>
              </button>
            ) : (
              <div className="flex items-center gap-1 sm:gap-2 shrink-0">
                {/* 1. Store Owner & Craftsmen: Store/Owner Name Badge + "تصفح كزبون 🛍️" Button */}
                {userRole === "store_owner" && (
                  <>
                    <div 
                      className="py-1.5 px-2 sm:px-3 rounded-xl border border-slate-200/90 bg-slate-100 text-slate-800 text-xs font-black flex items-center gap-1 shadow-xs whitespace-nowrap select-none shrink-0"
                      title={`صاحب المتجر: ${userProfile?.name || ""}`}
                    >
                      <StoreIcon className="w-3.5 h-3.5 text-orange-600 shrink-0" />
                      <span className="truncate max-w-[70px] xs:max-w-[110px] sm:max-w-[170px]">
                        {userProfile?.name || stores.find((s) => s.id === currentStoreId || (userProfile?.phone && s.ownerPhone === userProfile.phone))?.name || "المتجر"}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        if (!isStoreOwnerBrowsingAsCustomer) {
                          handleToggleStoreOwnerCustomerBrowsing(true);
                          addToastNotification({
                            title: "وضع التصفح كزبون 🛍️",
                            message: "أنت الآن تتصفح وتتسوق كزبون. يمكنك الطلب والتجول بحرية، ومتجرك ما زال نشطاً في الخلفية.",
                            type: "success"
                          });
                        } else {
                          setSelectedStore(null);
                          setIsViewingCart(false);
                          handleToggleStoreOwnerCustomerBrowsing(false);
                        }
                      }}
                      className={`py-1.5 px-2 sm:px-3 rounded-xl border font-black text-xs transition-all cursor-pointer flex items-center justify-center gap-1 shadow-md active:scale-95 whitespace-nowrap shrink-0 animate-fade-in ${
                        isStoreOwnerBrowsingAsCustomer
                          ? "border-emerald-500/60 bg-gradient-to-r from-emerald-800 via-emerald-700 to-emerald-800 hover:from-emerald-700 text-white shadow-emerald-950/25"
                          : "border-orange-400 bg-gradient-to-r from-orange-600 via-amber-600 to-orange-500 hover:from-orange-500 hover:to-amber-500 text-white shadow-orange-950/30 ring-2 ring-orange-400/30"
                      }`}
                      title={
                        isStoreOwnerBrowsingAsCustomer
                          ? "العودة إلى لوحة إدارة متجري / مهنتي"
                          : "الانتقال الفوري لتصفح المنصة والتسوق كزبون"
                      }
                    >
                      {isStoreOwnerBrowsingAsCustomer ? (
                        <>
                          <StoreIcon className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                          <span className="hidden xs:inline">إدارة متجري 🏪</span>
                          <span className="xs:hidden">متجري 🏪</span>
                        </>
                      ) : (
                        <>
                          <ShoppingBag className="w-3.5 h-3.5 text-amber-200 shrink-0" />
                          <span className="hidden xs:inline">تصفح كزبون 🛍️</span>
                          <span className="xs:hidden">زبون 🛍️</span>
                        </>
                      )}
                    </button>
                  </>
                )}

                {/* 2. Driver / Captain: Captain Name Badge + "تصفح كزبون 🛍️" Button */}
                {userRole === "driver" && (
                  <>
                    <div 
                      className="py-1.5 px-2 sm:px-3 rounded-xl border border-slate-200/90 bg-slate-100 text-slate-800 text-xs font-black flex items-center gap-1 shadow-xs whitespace-nowrap select-none shrink-0"
                      title={`الكابتن: ${userProfile?.name || ""}`}
                    >
                      <Bike className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span className="truncate max-w-[70px] xs:max-w-[110px] sm:max-w-[170px]">
                        {userProfile?.name || "الكابتن"}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        if (isDriverMode) {
                          setIsDriverMode(false);
                          localStorage.setItem("tw_viewing_driver", "false");
                          addToastNotification({
                            title: "وضع التصفح كزبون 🛍️",
                            message: "أنت الآن تتصفح المنصة كزبون ويمكنك الطلب من المتاجر. حساب الكابتن يبقى متاحاً.",
                            type: "success"
                          });
                        } else {
                          setSelectedStore(null);
                          setIsViewingCart(false);
                          setIsDriverMode(true);
                          setIsAdminMode(false);
                          localStorage.setItem("tw_viewing_driver", "true");
                          localStorage.setItem("tw_viewing_admin", "false");
                        }
                      }}
                      className={`py-1.5 px-2 sm:px-3 rounded-xl border font-black text-xs transition-all cursor-pointer flex items-center justify-center gap-1 shadow-md active:scale-95 whitespace-nowrap shrink-0 animate-fade-in ${
                        isDriverMode
                          ? "border-orange-400 bg-gradient-to-r from-orange-600 via-amber-600 to-orange-500 hover:from-orange-500 hover:to-amber-500 text-white shadow-orange-950/30 ring-2 ring-orange-400/30"
                          : "border-blue-600 bg-blue-700 hover:bg-blue-600 text-white shadow-blue-950/25"
                      }`}
                      title={
                        isDriverMode
                          ? "الانتقال الفوري لتصفح المنصة كزبون"
                          : "العودة المباشرة إلى لوحة الكابتن"
                      }
                    >
                      {isDriverMode ? (
                        <>
                          <ShoppingBag className="w-3.5 h-3.5 text-amber-200 shrink-0" />
                          <span className="hidden xs:inline">تصفح كزبون 🛍️</span>
                          <span className="xs:hidden">زبون 🛍️</span>
                        </>
                      ) : (
                        <>
                          <Bike className="w-3.5 h-3.5 text-blue-300 shrink-0" />
                          <span className="hidden sm:inline">لوحة الكابتن 🚴</span>
                          <span className="sm:hidden">الكابتن 🚴</span>
                        </>
                      )}
                    </button>
                  </>
                )}

                {/* 3. Admin / Staff: Staff Name Badge + "تصفح كزبون 🛍️" Button */}
                {userRole === "admin" && (
                  <>
                    <div 
                      className="py-1.5 px-2 sm:px-3 rounded-xl border border-slate-200/90 bg-slate-100 text-slate-800 text-xs font-black flex items-center gap-1 shadow-xs whitespace-nowrap select-none shrink-0"
                      title={`الإدارة: ${userProfile?.name || ""}`}
                    >
                      <ShieldCheck className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                      <span className="truncate max-w-[70px] xs:max-w-[110px] sm:max-w-[170px]">
                        {userProfile?.name || "الإدارة"}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        if (isAdminMode) {
                          setSelectedStore(null);
                          setIsViewingCart(false);
                          setIsAdminMode(false);
                          localStorage.setItem("tw_viewing_admin", "false");
                          addToastNotification({
                            title: "وضع التصفح كزبون 🛍️",
                            message: "أنت الآن تتصفح المنصة كزبون عادي لتجربة تجربة المستخدم والطلب.",
                            type: "success"
                          });
                        } else {
                          setSelectedStore(null);
                          setIsViewingCart(false);
                          setIsAdminMode(true);
                          setIsDriverMode(false);
                          localStorage.setItem("tw_viewing_admin", "true");
                          localStorage.setItem("tw_viewing_driver", "false");
                        }
                      }}
                      className={`py-1.5 px-2 sm:px-3 rounded-xl border font-black text-xs transition-all cursor-pointer flex items-center justify-center gap-1 shadow-md active:scale-95 whitespace-nowrap shrink-0 animate-fade-in ${
                        isAdminMode
                          ? "border-orange-400 bg-gradient-to-r from-orange-600 via-amber-600 to-orange-500 hover:from-orange-500 hover:to-amber-500 text-white shadow-orange-950/30 ring-2 ring-orange-400/30"
                          : "border-slate-700 bg-slate-900 hover:bg-slate-800 text-white shadow-slate-950/25"
                      }`}
                      title={
                        isAdminMode
                          ? "الانتقال المباشر لتصفح المنصة كزبون"
                          : "العودة المباشرة إلى لوحة الإدارة"
                      }
                    >
                      {isAdminMode ? (
                        <>
                          <ShoppingBag className="w-3.5 h-3.5 text-amber-200 shrink-0" />
                          <span className="hidden xs:inline">تصفح كزبون 🛍️</span>
                          <span className="xs:hidden">زبون 🛍️</span>
                        </>
                      ) : (
                        <>
                          <ShieldCheck className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                          <span className="hidden sm:inline">لوحة الإدارة 🛡️</span>
                          <span className="sm:hidden">الإدارة 🛡️</span>
                        </>
                      )}
                    </button>
                  </>
                )}

                {/* 4. Customer: Customer Name Badge */}
                {userRole === "customer" && (
                  <div 
                    className="py-1.5 px-2 sm:px-3 rounded-xl border border-slate-200/90 bg-slate-100 text-slate-800 text-xs font-black flex items-center gap-1 shadow-xs whitespace-nowrap select-none shrink-0"
                    title={`الزبون: ${userProfile?.name || ""}`}
                  >
                    <User className="w-3.5 h-3.5 text-orange-600 shrink-0" />
                    <span className="truncate max-w-[85px] xs:max-w-[120px] sm:max-w-[180px]">
                      {userProfile?.name || "الزبون"}
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* Back to Home Button - Only shown when viewing an individual store or viewing the cart */}
            {(selectedStore || isViewingCart) && (
              <button
                type="button"
                onClick={() => {
                  setSelectedStore(null);
                  setIsViewingCart(false);
                  setActiveOrder(null);
                }}
                className="py-1.5 px-2 sm:py-2 sm:px-3.5 rounded-xl border border-orange-200 bg-orange-50 hover:bg-orange-100 text-orange-600 transition-all cursor-pointer flex items-center gap-1 font-black text-xs shadow-xs animate-fade-in shrink-0"
                title="الرجوع للقائمة الرئيسية"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-orange-600" />
                <span className="hidden xs:inline">الرئيسية / عودة</span>
                <span className="xs:hidden">عودة</span>
              </button>
            )}
          </div>
        </div>
      </header>
      </div>

      {/* Main Container with Mobile Pull-To-Refresh */}
      <PullToRefresh onRefresh={handleInAppRefresh}>
        <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 pb-28 flex-1 w-full relative min-h-[500px]">
        {/* Router Views with Smooth Transition */}
        <AnimatePresence mode="wait">
          {userRole === "store_owner" && !isStoreOwnerBrowsingAsCustomer ? (
            <motion.div
              key={`store_owner_${currentStoreId || userProfile?.storeId || "owner"}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
            >
              <ErrorBoundary fallbackTitle="تنبيه في لوحة تحكم المتجر 🛠️">
                <React.Suspense fallback={<div className="flex items-center justify-center min-h-[300px] text-slate-500 font-bold">جاري تحميل لوحة المتجر...</div>}>
                  <StoreOwnerPortal
                    storeId={
                      currentStoreId ||
                      userProfile?.storeId ||
                      (userProfile?.phone
                        ? stores.find((s) => {
                            const uPhone = (userProfile.phone || "").replace(/[^0-9]/g, "");
                            return (
                              (s.ownerPhone && s.ownerPhone.replace(/[^0-9]/g, "") === uPhone) ||
                              (s.contactPhone && s.contactPhone.replace(/[^0-9]/g, "") === uPhone) ||
                              (userProfile.name && s.name.includes(userProfile.name))
                            );
                          })?.id
                        : null) ||
                      stores[0]?.id ||
                      "store_owner"
                    }
                    stores={stores}
                    products={products}
                    orders={allOrders}
                    categories={categories}
                    userProfile={userProfile!}
                    broadcasts={storeBroadcasts}
                    onUpdateStore={handleUpdateStore}
                    onAddProduct={handleAddNewProduct}
                    onUpdateProduct={handleUpdateProduct}
                    onDeleteProduct={handleDeleteProduct}
                    onUpdateOrderStatus={handleUpdateOrderStatus}
                    onAcknowledgeBroadcast={handleAcknowledgeBroadcast}
                    onLogout={handleLogout}
                    onDeleteAccount={handleDeleteAccount}
                    onBackToCustomerView={() => {
                      handleToggleStoreOwnerCustomerBrowsing(true);
                    }}
                    currency="ل.س"
                  />
                </React.Suspense>
              </ErrorBoundary>
            </motion.div>
          ) : isAdminMode && userRole === "admin" ? (
            <motion.div
              key="admin_dashboard"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
            >
              <React.Suspense fallback={<div className="flex items-center justify-center min-h-[300px] text-slate-500 font-bold">جاري تحميل لوحة الإدارة...</div>}>
                <Dashboard
                  userRole="admin"
                  userProfile={userProfile!}
                  stores={stores}
                  products={products}
                  orders={allOrders}
                  categories={categories}
                  mapNodes={mapNodes}
                  broadcasts={storeBroadcasts}
                  driversList={driversList}
                  onAddDriver={handleAddNewDriver}
                  onUpdateDriver={handleUpdateDriver}
                  onDeleteDriver={handleDeleteDriver}
                  driverServicesList={driverServicesList}
                  onAddDriverService={handleAddDriverService}
                  onUpdateDriverService={handleUpdateDriverService}
                  onDeleteDriverService={handleDeleteDriverService}
                  onAddStore={handleAddNewStore}
                  onUpdateStore={handleUpdateStore}
                  onDeleteStore={handleDeleteStore}
                  onAddProduct={handleAddNewProduct}
                  onUpdateProduct={handleUpdateProduct}
                  onDeleteProduct={handleDeleteProduct}
                  onAddCategory={handleAddNewCategory}
                  onUpdateCategory={handleUpdateCategory}
                  onDeleteCategory={handleDeleteCategory}
                  onReorderCategories={handleReorderCategories}
                  onAddMapNode={(node) => setMapNodes((prev) => [...prev, node])}
                  onUpdateMapNode={(node) => setMapNodes((prev) => prev.map((n) => (n.id === node.id ? node : n)))}
                  onDeleteMapNode={(nodeId) => setMapNodes((prev) => prev.filter((n) => n.id !== nodeId))}
                  onUpdateOrderStatus={handleUpdateOrderStatus}
                  onAssignDriver={handleAssignDriverToOrder}
                  onForwardOrderToStore={handleForwardOrderToStore}
                  onSendBroadcast={handleSendBroadcast}
                  onDeleteBroadcast={handleDeleteBroadcast}
                  onResendBroadcast={handleResendBroadcast}
                  onCleanSlateData={handleCleanSlateData}
                  onLogout={handleLogout}
                  isEmergencyRush={emergencyRush}
                  onToggleEmergencyRush={handleToggleEmergencyRush}
                  onBackToCustomerView={() => {
                    setSelectedStore(null);
                    setIsViewingCart(false);
                    setIsAdminMode(false);
                    localStorage.setItem("tw_viewing_admin", "false");
                    addToastNotification({
                      title: "وضع التصفح كزبون 🛍️",
                      message: "أنت الآن تتصفح وتتسوق كزبون. يمكنك العودة إلى لوحة الإدارة في أي وقت عبر البنر العلوي.",
                      type: "success"
                    });
                  }}
                />
              </React.Suspense>
            </motion.div>
          ) : (userRole === "driver" && isDriverMode) || (userRole === "admin" && isDriverMode) ? (
            <motion.div
              key="driver_dashboard"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
            >
              <React.Suspense fallback={<div className="flex items-center justify-center min-h-[300px] text-slate-500 font-bold">جاري تحميل لوحة الكابتن...</div>}>
                <DriverPortal
                  userProfile={userProfile!}
                  orders={allOrders}
                  stores={stores}
                  driversList={driversList}
                  onUpdateOrderStatus={handleUpdateOrderStatus}
                  onAssignDriver={handleAssignDriverToOrder}
                  onLogout={handleLogout}
                  onDeleteAccount={handleDeleteAccount}
                  onBackToCustomerView={() => {
                    setSelectedStore(null);
                    setIsViewingCart(false);
                    setIsDriverMode(false);
                    localStorage.setItem("tw_viewing_driver", "false");
                    addToastNotification({
                      title: "وضع التصفح كزبون 🛍️",
                      message: "أنت الآن تتصفح المنصة كزبون ويمكنك الطلب من المتاجر. حساب الكابتن يبقى متاحاً في الخلفية.",
                      type: "success"
                    });
                  }}
                  currency="ل.س"
                />
              </React.Suspense>
            </motion.div>
          ) : activeOrder ? (
            <motion.div
              key={`order_tracker_${activeOrder.id}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
            >
              <OrderTracker
                order={activeOrder}
                onBack={() => setActiveOrder(null)}
                mapNodes={mapNodes}
                stores={stores}
                onCancelOrder={(orderId) => handleUpdateOrderStatus(orderId, "cancelled")}
                onOpenArchive={() => {
                  setActiveOrder(null);
                  localStorage.removeItem("tw_active_order");
                  setShowCustomerArchiveModal(true);
                }}
              />
            </motion.div>
          ) : isViewingCart ? (
            <motion.div
              key="cart_checkout"
              className="w-full"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
            >
              <CartCheckout
                cartItems={cartItems}
                onAddToCart={handleAddToCart}
                onRemoveFromCart={handleRemoveFromCart}
                onUpdateItemNote={handleUpdateCartItemNote}
                onClearCart={() => setCartItems([])}
                onCheckout={handleCheckout}
                onBackToShopping={() => setIsViewingCart(false)}
                selectedLandmark={selectedLandmark}
                onSelectLandmark={setSelectedLandmark}
                customerUser={userProfile}
                mapNodes={mapNodes}
                stores={stores}
                coupons={coupons}
                isEmergencyRush={emergencyRush}
              />
            </motion.div>
          ) : selectedStore ? (
            <motion.div
              key={`store_details_${selectedStore.id}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
            >
              <ErrorBoundary 
                fallbackTitle={`تنبيه في عرض تفاصيل (${selectedStore.name || "المتجر"}) 🛠️`}
                onReset={() => setSelectedStore(null)}
              >
                <StoreDetails
                  store={stores.find((st) => st.id === selectedStore.id) || selectedStore}
                  onBack={() => {
                    setSelectedStore(null);
                    setStoreInitialOnlyOffers(false);
                  }}
                  cartItems={cartItems}
                  onAddToCart={handleAddToCart}
                  onRemoveFromCart={handleRemoveFromCart}
                  onViewCart={() => setIsViewingCart(true)}
                  products={products}
                  onSubmitCustomOrder={handleCustomOrder}
                  customerUser={userProfile}
                  landmarks={mapNodes.map((n) => n.arabicName || n.name)}
                  currentLandmark={selectedLandmark}
                  reviews={reviews}
                  onAddReview={handleAddReview}
                  isEmergencyRush={emergencyRush}
                  userOrders={allOrders.filter((o) => {
                    if (!userProfile) return false;
                    return o.customerPhone === userProfile.phone || o.customerName === userProfile.name;
                  })}
                  initialOnlyOffers={storeInitialOnlyOffers}
                />
              </ErrorBoundary>
            </motion.div>
          ) : (
            /* ========================================================================= */
            /* THE COMPLETE MAIN HOME VIEW (الواجهة الأولى / الرئيسية للتطبيق)             */
            /* ========================================================================= */
            <motion.div
              key="main_home_view"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="space-y-8"
            >
              {/* 1. Emergency High Rush Alert Banner (Conditional) */}
            {emergencyRush && (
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
                    <p className="text-xs text-red-100 mt-0.5">
                      نعمل بكامل طاقتنا لتجهيز وتوصيل الطلبات الحالية. سنعاود فتح واستقبال الطلبات قريباً!
                    </p>
                  </div>
                </div>
                <span className="bg-white/20 text-white text-[11px] font-black px-3 py-1.5 rounded-xl shrink-0 whitespace-nowrap">
                  وضع الضغط
                </span>
              </div>
            )}

            {/* 2. Main Hero Banner Card - Vibrant, Radiant & Ultra Legible */}
            <div className="bg-gradient-to-r from-orange-600 via-amber-600 to-orange-500 text-white rounded-3xl p-4 sm:p-5 border-2 border-orange-400/80 shadow-xl relative overflow-hidden select-none -mt-3">
              <div
                className="absolute inset-0 bg-cover bg-center opacity-15 mix-blend-overlay pointer-events-none"
                style={{
                  backgroundImage:
                    "url('https://images.unsplash.com/photo-1578916171728-46686eac8d58?w=800')"
                }}
              />
              <div className="absolute -top-10 -right-10 w-44 h-44 bg-white/15 rounded-full blur-2xl pointer-events-none" />
              <div className="absolute -bottom-10 -left-10 w-44 h-44 bg-amber-400/20 rounded-full blur-2xl pointer-events-none" />

              <div className="relative flex items-center justify-between gap-3 text-right" dir="rtl">
                <div className="space-y-1 min-w-0">
                  <div className="inline-flex items-center gap-1.5 bg-black/20 text-amber-200 border border-white/20 px-2.5 py-0.5 rounded-full font-black text-[10px] sm:text-xs shadow-xs">
                    <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-spin-slow shrink-0" />
                    <span className="!text-amber-100">توصيل المحافظة وكافة القرى المجاورة ⚡</span>
                  </div>
                  <h2 className="text-base sm:text-xl font-black tracking-tight leading-snug !text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]">
                    اكتب أو اطلب ما تحتاجه وسنصلك فوراً! 🛍️🚀
                  </h2>
                  <p className="!text-amber-50 text-xs sm:text-sm font-bold leading-relaxed drop-shadow-xs">
                    مأكولات، تموينات، صيدليات، خضار فريش بأسرع كباتن وتوصيل مباشر لباب منزلك.
                  </p>
                </div>

                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-white/25 border-2 border-white/40 flex items-center justify-center shrink-0 text-white shadow-lg backdrop-blur-xs">
                  <ShoppingBag className="w-6 h-6 sm:w-7 sm:h-7 text-white drop-shadow-sm" />
                </div>
              </div>
            </div>

            {/* 3. Scrolling News Ticker for Store Owner Announcements */}
            <StoreNewsTicker
              stores={stores}
              onSelectStore={(store) => {
                setSelectedStore(store);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              onOpenOffers={() => {
                setSelectedCategory("offers");
              }}
            />

            {/* 4. Categories Selector */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-right">
                <h3 className="text-sm sm:text-lg font-extrabold text-slate-900">
                  تصنيفات ومجالات التسوق
                </h3>
                <span className="text-[10px] text-slate-400 font-bold block sm:hidden">
                  اسحب لليسار 🫲
                </span>
              </div>

              <div className="flex overflow-x-auto pb-3 gap-2.5 select-none scrollbar-none snap-x snap-mandatory -mx-4 px-4 sm:mx-0 sm:px-0 sm:grid sm:grid-cols-3 lg:grid-cols-6 sm:pb-0">
                {/* All Stores Tab */}
                <button
                  type="button"
                  onClick={() => setSelectedCategory("all")}
                  className={`snap-center shrink-0 p-2.5 sm:p-4 rounded-xl sm:rounded-2xl border text-right transition-all flex items-center gap-2 sm:gap-3 cursor-pointer min-w-[115px] sm:min-w-0 ${
                    selectedCategory === "all"
                      ? "border-slate-900 bg-slate-900 text-white shadow-md"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <div
                    className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg sm:rounded-xl flex items-center justify-center ${
                      selectedCategory === "all" ? "bg-orange-500 text-slate-950" : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    <StoreIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </div>
                  <span className="text-xs sm:text-sm font-extrabold whitespace-nowrap">
                    جميع المحلات
                  </span>
                </button>

                {/* Categories List (Including Offers according to sorted order) */}
                {categories.filter((cat) => !cat.isHidden).map((cat) => {
                  const isOffers = cat.id === "offers";
                  const isSelected = selectedCategory === cat.id;

                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`snap-center shrink-0 p-2.5 sm:p-4 rounded-xl sm:rounded-2xl border text-right transition-all flex items-center gap-2 sm:gap-3 cursor-pointer min-w-[115px] sm:min-w-0 ${
                        isSelected
                          ? isOffers
                            ? "border-red-600 bg-red-600 text-white shadow-md"
                            : "border-slate-900 bg-slate-900 text-white shadow-md"
                          : isOffers
                          ? "border-red-200 bg-red-50/70 text-red-800 hover:bg-red-100/80"
                          : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      <div
                        className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg sm:rounded-xl flex items-center justify-center ${
                          isSelected
                            ? isOffers
                              ? "bg-white text-red-600"
                              : "bg-orange-500 text-slate-950"
                            : isOffers
                            ? "bg-red-100 text-red-600"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        <CategoryIcon name={cat.icon} className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                      </div>
                      <div className="flex items-center gap-1 min-w-0">
                        <span className="text-xs sm:text-sm font-extrabold whitespace-nowrap">
                          {cat.label}
                        </span>
                        {isOffers && !isSelected && (
                          <span className="text-[10px] hidden xs:inline text-red-500">🔥</span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 6. Dynamic Content: Offers View OR Stores View */}
            {selectedCategory === "offers" ? (
              <div className="space-y-6 text-right">
                {/* Header Banner for Village Offers */}
                <div className="bg-gradient-to-r from-red-600 via-orange-600 to-amber-600 text-white rounded-3xl p-5 sm:p-7 shadow-lg border border-red-500/30 relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-64 h-64 bg-white/10 rounded-full blur-2xl -ml-20 -mt-20 pointer-events-none" />
                  <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                      <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-2xl shadow-inner shrink-0">
                        🔥
                      </div>
                      <div>
                        <h3 className="text-base sm:text-xl font-black">
                          دليل عروض وتخفيضات متاجر القرية 🏷️
                        </h3>
                        <p className="text-xs text-orange-100 font-medium mt-1 leading-relaxed max-w-xl">
                          لكل متجر عروضه الخاصة، اختر متجرك المفضل واطلب منه مباشرة لتصلك كافة مشترياتك في طلب واحد مريح وسريع عبر كابتن التوصيل دون تشتيت.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-start sm:self-center shrink-0">
                      <span className="bg-white/20 backdrop-blur-md text-white px-3.5 py-1.5 rounded-xl text-xs font-black border border-white/20 shadow-xs">
                        {storesWithOffers.length} متاجر لديها عروض نشطة
                      </span>
                    </div>
                  </div>
                </div>

                {/* Sub-Tabs: Stores with Offers (Primary) vs All Discounted Items */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200/80 pb-3">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setOffersTab("stores")}
                      className={`flex items-center gap-1.5 px-4 py-2.5 rounded-2xl font-black text-xs sm:text-sm transition-all cursor-pointer ${
                        offersTab === "stores"
                          ? "bg-slate-900 text-white shadow-sm"
                          : "bg-white text-slate-700 hover:bg-slate-100 border border-slate-200"
                      }`}
                    >
                      <StoreIcon className="w-4 h-4" />
                      <span>المتاجر صاحبة العروض ({storesWithOffers.length})</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setOffersTab("items")}
                      className={`flex items-center gap-1.5 px-4 py-2.5 rounded-2xl font-black text-xs sm:text-sm transition-all cursor-pointer ${
                        offersTab === "items"
                          ? "bg-slate-900 text-white shadow-sm"
                          : "bg-white text-slate-700 hover:bg-slate-100 border border-slate-200"
                      }`}
                    >
                      <Tag className="w-4 h-4" />
                      <span>جميع الأصناف المخفضة ({offerProducts.length})</span>
                    </button>
                  </div>

                  <p className="text-xs text-slate-500 font-bold">
                    {offersTab === "stores"
                      ? "💡 اختر المتجر لتصفح عروضه وقائمته والطلب في توصيلة واحدة"
                      : "💡 تصفح سريع لكافة المنتجات المخفضة"}
                  </p>
                </div>

                {/* TAB 1: Stores With Offers View (User's Recommended Flow) */}
                {offersTab === "stores" ? (
                  storesWithOffers.length === 0 ? (
                    <div className="bg-white rounded-3xl p-10 text-center border border-slate-200/80 space-y-3">
                      <p className="text-4xl">🛍️</p>
                      <h4 className="font-extrabold text-slate-800 text-base">لا توجد عروض نشطة حالياً في المتاجر</h4>
                      <p className="text-slate-500 text-xs max-w-md mx-auto">
                        يتم تحديث العروض والتخفيضات بشكل دوري من قبل أصحاب المحلات. تابع شريط الأخبار الترويجي لمعرفة كل جديد!
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                      {storesWithOffers.map(({ store, offers }) => {
                        const categoryObj = categories.find((c) => c.id === store.category);
                        return (
                          <div
                            key={store.id}
                            className="bg-white rounded-3xl border border-orange-200/80 hover:border-orange-400/90 shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col justify-between overflow-hidden text-right group"
                          >
                            <div>
                              {/* Store Banner & Cover */}
                              <div className="h-36 sm:h-44 bg-slate-100 relative overflow-hidden">
                                <img
                                  src={store.image}
                                  alt={store.name}
                                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                  referrerPolicy="no-referrer"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent pointer-events-none" />

                                <div className="absolute top-3 right-3 flex items-center gap-1.5">
                                  <span className="bg-red-600 text-white font-black text-[10px] sm:text-xs px-2.5 py-1 rounded-full shadow flex items-center gap-1 animate-pulse">
                                    <Flame className="w-3.5 h-3.5 fill-white" />
                                    <span>{offers.length} عروض متوفرة 🔥</span>
                                  </span>
                                </div>

                                <div className="absolute top-3 left-3 bg-slate-900/85 backdrop-blur-md text-white font-extrabold text-[10px] py-1 px-2.5 rounded-full flex items-center gap-1 shadow">
                                  <Star className="w-3 h-3 text-orange-400 fill-current" />
                                  <span>{store.rating !== undefined && store.rating !== null ? (store.rating === 0 ? "جديد" : store.rating) : "جديد"}</span>
                                </div>

                                <div className="absolute bottom-3 right-3 left-3 text-white">
                                  <span className="text-[10px] font-bold text-orange-300 bg-black/40 backdrop-blur-xs px-2 py-0.5 rounded-md inline-block mb-1">
                                    {categoryObj?.label || store.category}
                                  </span>
                                  <h4 className="font-black text-base sm:text-lg leading-tight truncate drop-shadow">
                                    {store.name}
                                  </h4>
                                </div>
                              </div>

                              {/* Offers Preview inside this store */}
                              <div className="p-4 space-y-3">
                                <div className="flex items-center justify-between text-xs text-slate-500 font-bold border-b border-slate-100 pb-2">
                                  <span className="text-slate-800 font-black flex items-center gap-1">
                                    <span>أبرز عروض ({store.name}):</span>
                                  </span>
                                  <span className="text-[10px] text-orange-600 bg-orange-50 px-2 py-0.5 rounded-full font-bold">
                                    توصيل من متجر واحد 🛵
                                  </span>
                                </div>

                                <div className="space-y-2">
                                  {offers.slice(0, 3).map((offer) => {
                                    const pricing = getEffectiveProductPricing(offer, store);

                                    return (
                                      <div
                                        key={offer.id}
                                        className="bg-gradient-to-l from-orange-50/70 via-amber-50/40 to-white border border-orange-100/90 rounded-2xl p-2 sm:p-2.5 flex items-center justify-between gap-3 text-right"
                                      >
                                        <div className="flex items-center gap-2.5 min-w-0">
                                          <img
                                            src={offer.image}
                                            alt={offer.name}
                                            className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl object-cover shrink-0 border border-orange-200/60"
                                            referrerPolicy="no-referrer"
                                          />
                                          <div className="min-w-0">
                                            <div className="flex items-center gap-1.5 flex-wrap">
                                              <span className="font-black text-xs sm:text-sm text-slate-950 break-words">
                                                {offer.name}
                                              </span>
                                              {offer.offerLabel && (
                                                <span className="bg-red-500 text-white text-[8px] font-black px-1.5 py-0.5 rounded-sm shrink-0">
                                                  {offer.offerLabel}
                                                </span>
                                              )}
                                            </div>
                                            <div className="flex items-baseline gap-1.5 mt-0.5 flex-wrap">
                                              <span className={`text-xs sm:text-sm font-black ${pricing.hasDiscount ? "text-red-600" : "text-slate-950"}`}>
                                                {pricing.finalPrice.toLocaleString()} <span className="text-[9px] font-black">ل.س</span>
                                              </span>
                                              {pricing.hasDiscount && pricing.originalPrice && (
                                                <span className="text-[10px] text-slate-400 font-bold line-through">
                                                  {pricing.originalPrice.toLocaleString()} ل.س
                                                </span>
                                              )}
                                            </div>
                                          </div>
                                        </div>

                                        {pricing.hasDiscount && (
                                          <span className="bg-red-100 text-red-700 border border-red-200 text-[10px] font-black px-2 py-0.5 rounded-xl shrink-0">
                                            خصم {pricing.discountPercent}% 🔥
                                          </span>
                                        )}
                                      </div>
                                    );
                                  })}

                                  {offers.length > 3 && (
                                    <p className="text-[11px] text-slate-500 text-center font-bold pt-1">
                                      + {offers.length - 3} عروض وتخفيضات إضافية داخل قائمة المتجر
                                    </p>
                                  )}
                                </div>
                              </div>
                            </div>

                            {/* Store Footer Action */}
                            <div className="p-4 pt-0">
                              <div className="flex items-center justify-between text-xs text-slate-500 border-t border-slate-100 pt-2.5 mb-3">
                                <div className="flex items-center gap-1">
                                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                                  <span>{store.deliveryTime || "20-35 دقيقة"}</span>
                                </div>
                                <div className="flex items-center gap-1 font-bold text-slate-700">
                                  <Bike className="w-3.5 h-3.5 text-orange-500" />
                                  <span className={store.deliveryFee === 0 ? "text-emerald-600 font-black" : ""}>
                                    {store.deliveryFee === 0 || store.deliveryFee === undefined ? "توصيل مجاني" : `${store.deliveryFee.toLocaleString()} ل.س`}
                                  </span>
                                </div>
                              </div>

                              <button
                                type="button"
                                onClick={() => {
                                  setStoreInitialOnlyOffers(true);
                                  setSelectedStore(store);
                                }}
                                className="w-full bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 active:scale-98 text-white font-black text-xs sm:text-sm py-2.5 sm:py-3 px-4 rounded-2xl shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
                              >
                                <ShoppingBag className="w-4 h-4" />
                                <span>تصفح عروض ({store.name}) والطلب 🛍️</span>
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )
                ) : (
                  /* TAB 2: All Items List View */
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {offerProducts.map((offer) => {
                      const storeOfProduct = stores.find((s) => s.id === offer.storeId);
                      const inCart = cartItems.find((ci) => ci.product.id === offer.id);
                      const qty = inCart ? inCart.quantity : 0;
                      const isOutOfStock = offer.isAvailable === false || offer.inStock === false || (offer.stock !== undefined && offer.stock <= 0);
                      const isMaxStock = offer.stock !== undefined && qty >= offer.stock;
                      const offerPricing = getEffectiveProductPricing(offer, storeOfProduct);

                      return (
                        <div
                          key={offer.id}
                          className={`bg-white rounded-3xl p-4 border shadow-xs flex gap-4 relative overflow-hidden hover:shadow-md transition-all text-right ${
                            isOutOfStock ? "border-slate-200 bg-slate-50/70 opacity-80" : "border-slate-200"
                          }`}
                        >
                          <div className="absolute top-3 left-3 flex flex-col gap-1 items-end z-10">
                            {isOutOfStock ? (
                              <span className="bg-red-600 text-white font-extrabold text-[10px] px-2.5 py-1 rounded-full shadow-xs">
                                نفذت الكمية ❌
                              </span>
                            ) : (
                              <div className="bg-red-600 text-white font-extrabold text-[10px] px-2.5 py-1 rounded-full flex items-center gap-1 shadow-sm">
                                <Flame className="w-3 h-3 fill-white" />
                                <span>{offerPricing.badgeLabel || offer.offerLabel || "تخفيض خاص"}</span>
                              </div>
                            )}
                          </div>

                          <div className="w-24 h-24 rounded-2xl overflow-hidden bg-slate-50 shrink-0 border border-slate-100 relative">
                            <img
                              src={offer.image}
                              alt={offer.name}
                              className={`w-full h-full object-cover ${isOutOfStock ? "grayscale-[60%]" : ""}`}
                              referrerPolicy="no-referrer"
                            />
                            {offer.stock !== undefined && (
                              <span className={`absolute bottom-1 right-1 text-[9px] font-black px-1.5 py-0.5 rounded-md ${
                                isOutOfStock 
                                  ? "bg-red-600 text-white" 
                                  : offer.stock <= 5 
                                  ? "bg-amber-500 text-white animate-pulse" 
                                  : "bg-slate-900/80 text-white backdrop-blur-xs"
                              }`}>
                                {isOutOfStock ? "نفذ" : `باقي ${offer.stock}`}
                              </span>
                            )}
                          </div>

                          <div className="flex-1 flex flex-col justify-between py-1">
                            <div>
                              <div className="flex items-center justify-between gap-1 mb-0.5">
                                {storeOfProduct && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setStoreInitialOnlyOffers(true);
                                      setSelectedStore(storeOfProduct);
                                    }}
                                    className="text-[10px] text-orange-600 hover:text-orange-700 font-extrabold flex items-center gap-1 cursor-pointer"
                                  >
                                    <StoreIcon className="w-3 h-3" />
                                    <span>متوفر في: {storeOfProduct.name}</span>
                                  </button>
                                )}
                                {offer.soldCount && offer.soldCount > 0 ? (
                                  <span className="text-[9px] font-bold text-orange-600 bg-orange-50 px-1.5 py-0.5 rounded-sm">
                                    🔥 بِيع {offer.soldCount}
                                  </span>
                                ) : null}
                              </div>
                              <h4 className="font-black text-slate-950 text-sm sm:text-base leading-snug break-words">
                                {offer.name}
                              </h4>
                              {offer.description && (
                                <p className="text-slate-900 font-bold text-xs leading-relaxed mt-1 break-words">
                                  {offer.description}
                                </p>
                              )}
                            </div>

                            <div className="flex items-center justify-between mt-2.5 gap-2">
                              <div className="min-w-0">
                                {offerPricing.hasDiscount && offerPricing.originalPrice && (
                                  <div className="flex items-center gap-1 flex-wrap mb-0.5">
                                    <span className="text-[10px] text-slate-500 font-black">قبل:</span>
                                    <span className="text-slate-400 line-through text-xs font-bold">
                                      {offerPricing.originalPrice.toLocaleString()} ل.س
                                    </span>
                                    {offerPricing.discountPercent > 0 && (
                                      <span className="text-[9px] font-black text-red-700 bg-red-50 border border-red-200 px-1.5 py-0.2 rounded">
                                        -{offerPricing.discountPercent}%
                                      </span>
                                    )}
                                  </div>
                                )}
                                <div className="flex items-baseline gap-1 flex-wrap">
                                  {offerPricing.hasDiscount && offerPricing.originalPrice && (
                                    <span className="text-[10px] font-black text-red-600">بعد:</span>
                                  )}
                                  <span className={`font-black text-base ${offerPricing.hasDiscount ? "text-red-600" : "text-black"}`}>
                                    {offerPricing.finalPrice.toLocaleString()} <span className="text-[10px] font-black">ل.س</span>
                                  </span>
                                </div>
                                {offer.unit && (
                                  <span className="inline-flex items-center text-[10px] font-black text-slate-700 bg-slate-100 border border-slate-200/80 px-2 py-0.5 rounded-full mt-1">
                                    لكل {offer.unit}
                                  </span>
                                )}
                              </div>

                              {storeOfProduct?.status === "closed" ? (
                                <span className="bg-rose-50 text-rose-600 border border-rose-200 font-bold text-xs py-1.5 px-3 rounded-xl cursor-not-allowed">
                                  المتجر مغلق 🔒
                                </span>
                              ) : isOutOfStock ? (
                                <span className="bg-slate-100 text-slate-400 border border-slate-200 font-bold text-xs py-1.5 px-3 rounded-xl cursor-not-allowed">
                                  غير متوفر
                                </span>
                              ) : qty === 0 ? (
                                <button
                                  type="button"
                                  onClick={() => handleAddToCart(offer)}
                                  className="bg-slate-900 text-white hover:bg-orange-500 hover:text-slate-950 font-bold text-xs py-2 px-3.5 rounded-xl transition-all shadow-xs cursor-pointer whitespace-nowrap"
                                >
                                  إضافة للسلة
                                </button>
                              ) : (
                                <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl px-1.5 py-1 shadow-xs select-none">
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveFromCart(offer)}
                                    className="w-6 h-6 flex items-center justify-center rounded-lg bg-white border border-slate-200 text-slate-700 font-bold text-xs cursor-pointer"
                                  >
                                    -
                                  </button>
                                  <span className="w-6 text-center text-xs font-extrabold text-slate-800">
                                    {qty}
                                  </span>
                                  <button
                                    type="button"
                                    disabled={isMaxStock}
                                    onClick={() => handleAddToCart(offer)}
                                    className={`w-6 h-6 flex items-center justify-center rounded-lg font-bold text-xs ${
                                      isMaxStock
                                        ? "bg-slate-200 text-slate-400 cursor-not-allowed"
                                        : "bg-slate-900 text-white cursor-pointer"
                                    }`}
                                    title={isMaxStock ? "وصلت للحد الأقصى المتوفر بالمخزون" : "زيادة الكمية"}
                                  >
                                    +
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : selectedCategory === "doctors" ? (
              <div className="space-y-5">
                {/* Header Section for Doctors Directory */}
                <div className="bg-gradient-to-r from-teal-900 via-cyan-950 to-slate-900 text-white rounded-3xl p-5 sm:p-6 border border-teal-500/30 shadow-xl relative overflow-hidden text-right">
                  <div className="absolute top-0 left-0 w-64 h-64 bg-teal-400/10 rounded-full blur-2xl -ml-20 -mt-20 pointer-events-none" />
                  <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-teal-500/20 border border-teal-400/30 flex items-center justify-center text-teal-300 shadow-inner">
                        <Stethoscope className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="text-base sm:text-xl font-black">
                          دليل الأطباء والعيادات والاستشارات الطبية 🩺
                        </h3>
                        <p className="text-xs text-teal-200/90 font-medium mt-0.5">
                          بطاقات تعريفية مباشرة للتواصل، حجز موعد واستشارة الطبيب (بدون أصناف وبدون طلبات)
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Search Bar for Doctors */}
                <div className="relative">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="ابحث باسم الطبيب، الاختصاص الطبي، العيادة..."
                    className="w-full bg-white border border-slate-200 focus:border-teal-500 rounded-2xl py-3 pr-11 pl-4 text-xs sm:text-sm outline-none text-slate-800 transition-all shadow-xs text-right"
                  />
                  <Search className="w-4.5 h-4.5 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
                </div>

                {/* Doctor Cards Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {doctorsList
                    .filter((doc) => {
                      const searchableDocText = `${doc.name} ${doc.specialty} ${doc.clinicAddress || ""} ${doc.workingHours || ""} ${doc.notes || ""} ${doc.phone} دكتور طبيب عيادة`;
                      return matchesArabicSearch(searchableDocText, searchQuery);
                    })
                    .map((doc) => (
                      <div
                        key={doc.id}
                        className="bg-white rounded-3xl p-5 border border-slate-200/90 hover:border-teal-400/60 shadow-xs hover:shadow-md transition-all space-y-4 text-right flex flex-col justify-between"
                      >
                        <div className="space-y-3">
                          <div className="flex items-start gap-3 border-b border-slate-100 pb-3">
                            <div className="w-12 h-12 rounded-2xl bg-teal-50 border border-teal-100 text-teal-600 flex items-center justify-center text-2xl shrink-0">
                              🩺
                            </div>
                            <div className="min-w-0 flex-1">
                              <h4 className="font-black text-slate-900 text-base leading-snug">
                                {doc.name}
                              </h4>
                              <div className="mt-1">
                                <span className="inline-flex items-center px-3 py-1 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-xs font-black">
                                  {doc.specialty}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="space-y-2 text-xs text-slate-600 bg-slate-50/80 p-3 rounded-2xl border border-slate-100">
                            {doc.clinicAddress && (
                              <div className="flex items-center gap-2">
                                <MapPin className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                                <span className="font-bold text-slate-700 truncate">{doc.clinicAddress}</span>
                              </div>
                            )}
                            {doc.workingHours && (
                              <div className="flex items-center gap-2">
                                <Clock className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                                <span className="font-bold text-slate-700">{doc.workingHours}</span>
                              </div>
                            )}
                            {doc.notes && (
                              <div className="flex items-start gap-2 pt-1 border-t border-slate-200/60 text-[11px] text-slate-500 font-medium">
                                <span>💡 {doc.notes}</span>
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="pt-2 border-t border-slate-100">
                          <ContactActions
                            phone={doc.phone}
                            name={doc.name}
                            defaultMessage={`مرحباً ${doc.name}، أود الاستفسار وحجز موعد استشارة طبية (${doc.specialty}).`}
                            variant="full"
                          />
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            ) : (selectedCategory === "crafts" || selectedCategory === "craftsmen") ? (
              <div className="space-y-5">
                {/* Header Section for Craftsmen Directory */}
                <div className="bg-gradient-to-r from-amber-700 via-orange-850 to-slate-900 text-white rounded-3xl p-5 sm:p-6 border border-orange-500/30 shadow-xl relative overflow-hidden text-right">
                  <div className="absolute top-0 left-0 w-64 h-64 bg-amber-400/10 rounded-full blur-2xl -ml-20 -mt-20 pointer-events-none" />
                  <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-400/30 flex items-center justify-center text-amber-300 shadow-inner">
                        <Wrench className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="text-base sm:text-xl font-black">
                          دليل الحرفيين وأصحاب المهن والصيانة 🛠️
                        </h3>
                        <p className="text-xs text-amber-200/90 font-medium mt-0.5">
                          بطاقات تعريفية مباشرة للتواصل، السباكة، الكهرباء، النجارة، والحدادة وغيرها
                        </p>
                      </div>
                    </div>
                    <div className="self-start sm:self-center bg-white/10 backdrop-blur-md px-3.5 py-1.5 rounded-xl border border-white/20 text-xs font-black">
                      {craftsmenList.length} مهني معتمد
                    </div>
                  </div>
                </div>

                {/* Search & Craft Filter Chips */}
                <div className="space-y-2.5">
                  <div className="relative">
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="ابحث باسم الحرفي، المهنة (حداد، سباك، كهربائي)، أو المنطقة..."
                      className="w-full bg-white border border-slate-200 focus:border-orange-500 rounded-2xl py-3 pr-11 pl-4 text-xs sm:text-sm outline-none text-slate-800 transition-all shadow-xs text-right"
                    />
                    <Search className="w-4.5 h-4.5 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
                  </div>

                  {/* Craft Filter Chips */}
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs no-scrollbar">
                    <button
                      type="button"
                      onClick={() => setSelectedCraftFilter("all")}
                      className={`py-1.5 px-3 rounded-xl font-black whitespace-nowrap transition-all cursor-pointer ${
                        selectedCraftFilter === "all"
                          ? "bg-orange-600 text-white shadow-xs"
                          : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-100"
                      }`}
                    >
                      كافة المهن ({craftsmenList.length})
                    </button>
                    {Array.from(new Set(craftsmenList.map((c) => c.craft.trim()).filter(Boolean))).map((cr) => (
                      <button
                        key={cr}
                        type="button"
                        onClick={() => setSelectedCraftFilter(cr)}
                        className={`py-1.5 px-3 rounded-xl font-black whitespace-nowrap transition-all cursor-pointer ${
                          selectedCraftFilter === cr
                            ? "bg-orange-600 text-white shadow-xs"
                            : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-100"
                        }`}
                      >
                        {cr}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Craftsmen Cards Grid */}
                {(() => {
                  const filteredCraftsmen = craftsmenList.filter((craftsman) => {
                    const searchableCraftText = `${craftsman.name} ${craftsman.craft} ${craftsman.neighborhood || ""} ${craftsman.description || ""} ${craftsman.phone} مهني حرفي`;
                    const matchesSearch = matchesArabicSearch(searchableCraftText, searchQuery);
                    const matchesCraft = selectedCraftFilter === "all" || craftsman.craft.trim() === selectedCraftFilter;
                    return matchesSearch && matchesCraft;
                  });

                  if (filteredCraftsmen.length === 0) {
                    return (
                      <div className="bg-white rounded-3xl p-8 sm:p-12 text-center border border-slate-100 shadow-xs space-y-3">
                        <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 mx-auto flex items-center justify-center shadow-xs">
                          <Wrench className="w-6 h-6" />
                        </div>
                        <p className="text-slate-800 font-extrabold text-sm sm:text-base">
                          لم نجد أي حرفي مطابق للبحث
                        </p>
                        <p className="text-slate-400 text-xs">
                          جرب كتابة اسم المهنة مثل "حداد" أو اختيار تصنيف آخر من الأزرار بالأعلى
                        </p>
                        {searchQuery && (
                          <button
                            type="button"
                            onClick={() => {
                              setSearchQuery("");
                              setSelectedCraftFilter("all");
                            }}
                            className="mt-2 text-xs font-black text-orange-600 bg-orange-50 border border-orange-200 px-4 py-2 rounded-xl"
                          >
                            عرض كافة الحرفيين
                          </button>
                        )}
                      </div>
                    );
                  }

                  return (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {filteredCraftsmen.map((craftsman) => {
                        const isAvailable = craftsman.availability !== "offline" && craftsman.availability !== "busy";
                        return (
                          <div
                            key={craftsman.id}
                            className="bg-white rounded-3xl p-5 border border-slate-200/90 hover:border-orange-300 shadow-xs hover:shadow-md transition-all space-y-4 text-right flex flex-col justify-between"
                          >
                            <div className="space-y-3">
                              <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
                                <div className="flex items-center gap-3 min-w-0">
                                  <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center text-2xl shrink-0">
                                    {craftsman.craft.includes("حداد") ? "🔨" : craftsman.craft.includes("كهرب") ? "⚡" : craftsman.craft.includes("سباك") ? "🔧" : craftsman.craft.includes("نجار") ? "🪚" : "🛠️"}
                                  </div>
                                  <div className="min-w-0">
                                    <h4 className="font-black text-slate-900 text-base leading-snug">
                                      {craftsman.name}
                                    </h4>
                                    <div className="mt-1">
                                      <span className="inline-flex items-center px-3 py-1 rounded-full bg-orange-50 border border-orange-200 text-orange-800 text-xs font-black">
                                        {craftsman.craft}
                                      </span>
                                    </div>
                                  </div>
                                </div>

                                <span
                                  className={`text-[10px] font-black px-2.5 py-1 rounded-full shrink-0 border ${
                                    isAvailable
                                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                      : "bg-slate-100 text-slate-500 border-slate-200"
                                  }`}
                                >
                                  {isAvailable ? "🟢 متاح للعمل" : "🟡 غير متاح"}
                                </span>
                              </div>

                              {craftsman.description && (
                                <p className="text-xs text-slate-600 leading-relaxed bg-slate-50/70 p-3 rounded-2xl border border-slate-100">
                                  {craftsman.description}
                                </p>
                              )}

                              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 pt-1">
                                {craftsman.neighborhood && (
                                  <div className="flex items-center gap-1.5">
                                    <MapPin className="w-3.5 h-3.5 text-orange-600 shrink-0" />
                                    <span className="font-bold text-slate-700">{craftsman.neighborhood}</span>
                                  </div>
                                )}

                                <div className="flex items-center gap-1 bg-amber-50 text-amber-800 px-2.5 py-1 rounded-xl border border-amber-200 font-bold">
                                  <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                                  <span>
                                    {craftsman.rating !== undefined && craftsman.rating !== null
                                      ? craftsman.rating === 0
                                        ? "جديد"
                                        : craftsman.rating
                                      : "جديد"}
                                  </span>
                                </div>
                              </div>
                            </div>

                            <div className="pt-2 border-t border-slate-100">
                              <ContactActions
                                phone={craftsman.phone}
                                name={craftsman.name}
                                defaultMessage={`مرحباً ${craftsman.name} (${craftsman.craft})، أود الاستفسار عن خدمة مهنية.`}
                                variant="full"
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                })()}
              </div>
            ) : (selectedCategory === "drivers" || selectedCategory === "driver_services" || selectedCategory === "taxi") ? (
              <div className="space-y-5">
                {/* Header Section for Drivers Directory */}
                <div className="bg-gradient-to-r from-blue-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-5 sm:p-6 border border-blue-500/30 shadow-xl relative overflow-hidden text-right">
                  <div className="absolute top-0 left-0 w-64 h-64 bg-blue-400/10 rounded-full blur-2xl -ml-20 -mt-20 pointer-events-none" />
                  <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-blue-500/20 border border-blue-400/30 flex items-center justify-center text-blue-300 shadow-inner">
                        <Car className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="text-base sm:text-xl font-black">
                          دليل وبطاقات خدمات السائقين والتكاسي 🚗
                        </h3>
                        <p className="text-xs text-blue-200/90 font-medium mt-0.5">
                          بطاقات تعريفية مباشرة للتواصل مع سائقي التكاسي، سيارات نقل البضائع والمشاوير الخاصة
                        </p>
                      </div>
                    </div>
                    <div className="self-start sm:self-center bg-white/10 backdrop-blur-md px-3.5 py-1.5 rounded-xl border border-white/20 text-xs font-black">
                      {driverServicesList.length + stores.filter(s => s.category === "drivers" || s.isService).length} سائق معتمد
                    </div>
                  </div>
                </div>

                {/* Search & Vehicle Filter Chips */}
                <div className="space-y-2.5">
                  <div className="relative">
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="ابحث باسم السائق، نوع المركبة (تكسي، سوزوكي، سرفيس)، خط السير..."
                      className="w-full bg-white border border-slate-200 focus:border-blue-500 rounded-2xl py-3 pr-11 pl-4 text-xs sm:text-sm outline-none text-slate-800 transition-all shadow-xs text-right"
                    />
                    <Search className="w-4.5 h-4.5 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
                  </div>

                  {/* Vehicle Filter Chips */}
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs no-scrollbar">
                    <button
                      type="button"
                      onClick={() => setSelectedDriverVehicleFilter("all")}
                      className={`py-1.5 px-3 rounded-xl font-black whitespace-nowrap transition-all cursor-pointer ${
                        selectedDriverVehicleFilter === "all"
                          ? "bg-blue-600 text-white shadow-xs"
                          : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-100"
                      }`}
                    >
                      كافة السائقين ({driverServicesList.length + stores.filter(s => s.category === "drivers" || s.isService).length})
                    </button>
                    {Array.from(new Set(driverServicesList.map((d) => d.vehicle.trim()).filter(Boolean))).map((veh) => (
                      <button
                        key={veh}
                        type="button"
                        onClick={() => setSelectedDriverVehicleFilter(veh)}
                        className={`py-1.5 px-3 rounded-xl font-black whitespace-nowrap transition-all cursor-pointer ${
                          selectedDriverVehicleFilter === veh
                            ? "bg-blue-600 text-white shadow-xs"
                            : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-100"
                        }`}
                      >
                        {veh}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Drivers Cards Grid */}
                {(() => {
                  // Merge dedicated driverServicesList + any stores marked as drivers/services
                  const storeDriversAsServices: DriverService[] = stores
                    .filter((s) => s.category === "drivers" || s.isService)
                    .map((s) => ({
                      id: "store_drv_" + s.id,
                      name: s.name,
                      vehicle: s.description || "خدمة نقل وسائق خاص",
                      phone: s.contactPhone || s.ownerPhone || "0951854257",
                      serviceArea: s.deliveryTime || "داخل البلدة والمحافظات",
                      workingHours: s.workingHours || "متاح للطلب على مدار اليوم",
                      notes: s.featuredProduct || s.description || "سائق معتمد موثق بالمنصة",
                      availability: s.status === "closed" ? "offline" : "available",
                      rating: s.rating || 5.0,
                      avatar: s.image
                    }));

                  const allDriversCombined = [...driverServicesList, ...storeDriversAsServices];

                  const filteredDrivers = allDriversCombined.filter((driver) => {
                    const searchableDriverText = `${driver.name} ${driver.vehicle} ${driver.phone} ${driver.serviceArea || ""} ${driver.workingHours || ""} ${driver.notes || ""} سائق تكسي كابتن نقل مشوار`;
                    const matchesSearch = matchesArabicSearch(searchableDriverText, searchQuery);
                    const matchesVeh = selectedDriverVehicleFilter === "all" || driver.vehicle.trim() === selectedDriverVehicleFilter;
                    return matchesSearch && matchesVeh;
                  });

                  if (filteredDrivers.length === 0) {
                    return (
                      <div className="bg-white rounded-3xl p-8 sm:p-12 text-center border border-slate-100 shadow-xs space-y-3">
                        <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 mx-auto flex items-center justify-center shadow-xs">
                          <Car className="w-6 h-6" />
                        </div>
                        <p className="text-slate-800 font-extrabold text-sm sm:text-base">
                          لم نجد أي سائق أو خدمة نقل مطابقة للبحث
                        </p>
                        <p className="text-slate-400 text-xs">
                          جرب كتابة كلمة أخرى مثل "تكسي" أو "سوزوكي" أو اختيار تصنيف آخر
                        </p>
                        {searchQuery && (
                          <button
                            type="button"
                            onClick={() => {
                              setSearchQuery("");
                              setSelectedDriverVehicleFilter("all");
                            }}
                            className="mt-2 text-xs font-black text-blue-600 bg-blue-50 border border-blue-200 px-4 py-2 rounded-xl"
                          >
                            عرض كافة السائقين
                          </button>
                        )}
                      </div>
                    );
                  }

                  return (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {filteredDrivers.map((driver) => (
                        <DriverIDCard key={driver.id} driver={driver} />
                      ))}
                    </div>
                  );
                })()}
              </div>
            ) : (
              <div className="space-y-5">
                {/* Search and Header Section */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3.5 text-right">
                  <div className="flex items-center gap-2 select-none">
                    <StoreIcon className="w-5.5 h-5.5 text-slate-800" />
                    <h3 className="text-lg font-extrabold text-slate-800">
                      {searchQuery.trim() ? "نتائج البحث الشامل" : "المتاجر والمحلات والخدمات بالمنطقة"}
                    </h3>
                  </div>

                  <div className="relative w-full sm:max-w-md">
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="ابحث عن طبيب (مثل: اسنان)، حرفي، سائق، متجر، أو صنف..."
                      className="w-full bg-white border border-slate-200 focus:border-slate-900 rounded-xl py-2.5 pr-10 pl-9 text-xs sm:text-sm outline-none text-slate-800 transition-all shadow-xs"
                    />
                    <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery("")}
                        className="absolute left-2.5 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center text-xs cursor-pointer font-bold"
                        title="مسح البحث"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                </div>

                {/* 1. Matching Doctors & Clinics Preview */}
                {searchQuery.trim() && (() => {
                  const matchingDoctors = doctorsList.filter((doc) => {
                    const text = `${doc.name} ${doc.specialty} ${doc.clinicAddress || ""} ${doc.workingHours || ""} ${doc.notes || ""} ${doc.phone} دكتور طبيب عيادة`;
                    return matchesArabicSearch(text, searchQuery);
                  });
                  if (matchingDoctors.length === 0) return null;
                  return (
                    <div className="bg-teal-50/90 border border-teal-300 rounded-3xl p-4 sm:p-5 space-y-3 text-right animate-fade-in shadow-xs">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-xl bg-teal-600 text-white flex items-center justify-center text-sm shadow-xs font-black">
                            🩺
                          </div>
                          <div>
                            <h4 className="font-black text-slate-900 text-xs sm:text-sm">
                              الأطباء والعيادات الطبية والاستشارات ({matchingDoctors.length})
                            </h4>
                            <p className="text-[10px] text-teal-800 font-medium">
                              حجز موعد واستشارة طبية مباشرة عبر الاتصال أو الواتساب
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedCategory("doctors");
                          }}
                          className="text-xs font-black text-teal-900 bg-white border border-teal-300 hover:bg-teal-100 px-3 py-1.5 rounded-xl transition-colors cursor-pointer shrink-0"
                        >
                          عرض قسم الأطباء ⬅️
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {matchingDoctors.map((doc) => (
                          <div key={doc.id} className="bg-white rounded-2xl p-3.5 border border-teal-200/90 shadow-xs flex flex-col justify-between gap-3 text-right">
                            <div className="space-y-1.5">
                              <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-2">
                                <div className="min-w-0">
                                  <h5 className="font-black text-slate-900 text-xs sm:text-sm truncate">{doc.name}</h5>
                                  <span className="inline-block mt-0.5 px-2 py-0.5 rounded-md bg-teal-50 border border-teal-200 text-teal-800 text-[10px] font-black">
                                    {doc.specialty}
                                  </span>
                                </div>
                                <span className="text-xl">🩺</span>
                              </div>

                              <div className="space-y-1 text-[11px] text-slate-600 pt-0.5">
                                {doc.clinicAddress && (
                                  <div className="flex items-center gap-1.5">
                                    <MapPin className="w-3 h-3 text-teal-600 shrink-0" />
                                    <span className="truncate font-medium">{doc.clinicAddress}</span>
                                  </div>
                                )}
                                {doc.workingHours && (
                                  <div className="flex items-center gap-1.5 text-amber-700">
                                    <Clock className="w-3 h-3 shrink-0" />
                                    <span className="font-medium">{doc.workingHours}</span>
                                  </div>
                                )}
                                {doc.notes && (
                                  <p className="text-[10px] text-slate-500 line-clamp-1">💡 {doc.notes}</p>
                                )}
                              </div>
                            </div>

                            <div className="pt-2 border-t border-slate-100">
                              <ContactActions
                                phone={doc.phone}
                                name={doc.name}
                                defaultMessage={`مرحباً ${doc.name}، أود الاستفسار وحجز موعد استشارة طبية (${doc.specialty}).`}
                                variant="full"
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })()}

                {/* 2. Matching Craftsmen Preview */}
                {searchQuery.trim() && (() => {
                  const matchingCraftsmen = craftsmenList.filter((c) => {
                    const text = `${c.name} ${c.craft} ${c.neighborhood || ""} ${c.description || ""} ${c.phone} مهني حرفي`;
                    return matchesArabicSearch(text, searchQuery);
                  });
                  if (matchingCraftsmen.length === 0) return null;
                  return (
                    <div className="bg-amber-50/90 border border-amber-300 rounded-3xl p-4 sm:p-5 space-y-3 text-right animate-fade-in shadow-xs">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-xl bg-orange-500 text-white flex items-center justify-center text-sm shadow-xs font-black">
                            🛠️
                          </div>
                          <div>
                            <h4 className="font-black text-slate-900 text-xs sm:text-sm">
                              أصحاب المهن والحرفيون والصيانة ({matchingCraftsmen.length})
                            </h4>
                            <p className="text-[10px] text-amber-800 font-medium">
                              تواصل مباشر وفوري عبر الاتصال أو الواتساب
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedCategory("crafts");
                          }}
                          className="text-xs font-black text-amber-900 bg-white border border-amber-300 hover:bg-amber-100 px-3 py-1.5 rounded-xl transition-colors cursor-pointer shrink-0"
                        >
                          عرض قسم المهن ⬅️
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {matchingCraftsmen.slice(0, 4).map((craftsman) => {
                          const isAvailable = craftsman.availability !== "offline" && craftsman.availability !== "busy";
                          return (
                            <div key={craftsman.id} className="bg-white rounded-2xl p-3.5 border border-amber-200/90 shadow-xs flex flex-col justify-between gap-3 text-right">
                              <div className="space-y-1.5">
                                <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-2">
                                  <div className="min-w-0">
                                    <h5 className="font-black text-slate-900 text-xs sm:text-sm truncate">{craftsman.name}</h5>
                                    <span className="inline-block mt-0.5 px-2 py-0.5 rounded-md bg-orange-50 border border-orange-200 text-orange-800 text-[10px] font-black">
                                      {craftsman.craft}
                                    </span>
                                  </div>
                                  <span className={`text-[9px] font-black px-2 py-0.5 rounded-full border ${
                                    isAvailable ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-slate-100 text-slate-500 border-slate-200"
                                  }`}>
                                    {isAvailable ? "🟢 متاح" : "🟡 غير متاح"}
                                  </span>
                                </div>

                                <div className="space-y-1 text-[11px] text-slate-600 pt-0.5">
                                  {craftsman.neighborhood && (
                                    <div className="flex items-center gap-1.5">
                                      <MapPin className="w-3 h-3 text-orange-600 shrink-0" />
                                      <span className="font-medium">{craftsman.neighborhood}</span>
                                    </div>
                                  )}
                                  {craftsman.description && (
                                    <p className="text-[10px] text-slate-500 line-clamp-1 leading-relaxed">
                                      {craftsman.description}
                                    </p>
                                  )}
                                </div>
                              </div>

                              <div className="pt-2 border-t border-slate-100">
                                <ContactActions
                                  phone={craftsman.phone}
                                  name={craftsman.name}
                                  defaultMessage={`مرحباً ${craftsman.name} (${craftsman.craft})، أود الاستفسار عن خدمة مهنية.`}
                                  variant="full"
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })()}

                {/* 3. Matching Drivers & Ride Services Preview */}
                {searchQuery.trim() && (() => {
                  const matchingPublicServices = driverServicesList.filter((d) => {
                    const text = `${d.name} ${d.vehicle} ${d.phone} ${d.serviceArea || ""} ${d.workingHours || ""} ${d.notes || ""} سائق كابتن تكسي توصيل ركاب مشوار سيارة نقل`;
                    return matchesArabicSearch(text, searchQuery);
                  }).map(d => ({
                    id: d.id,
                    name: d.name,
                    service: d.vehicle || "سائق وتوصيل ركاب",
                    phone: d.phone,
                    rating: d.rating || 5.0
                  }));

                  const matchingFleet = driversList.filter((d) => {
                    const text = `${d.name} ${d.vehicle || ""} ${d.phone || ""} سائق كابتن تكسي توصيل ركاب مشوار سيارة دراجة نقل`;
                    return matchesArabicSearch(text, searchQuery);
                  }).map(d => ({
                    id: d.id,
                    name: d.name,
                    service: d.vehicle || "سائق وتوصيل ركاب",
                    phone: d.phone,
                    rating: d.rating || 5.0
                  }));

                  const matchingStoreServices = stores.filter((s) => (s.category === "drivers" || s.isService) && (
                    matchesArabicSearch(`${s.name} ${s.description || ""} ${s.featuredProduct || ""} ${s.contactPhone || ""} تكسي سيارة توصيل`, searchQuery)
                  )).map(s => ({
                    id: s.id,
                    name: s.name,
                    service: s.featuredProduct || s.description || "خدمة نقل وتوصيل ركاب",
                    phone: s.contactPhone || s.ownerPhone || "",
                    rating: s.rating || 5.0
                  }));

                  const allMatchingDrivers = [...matchingPublicServices, ...matchingFleet, ...matchingStoreServices];
                  if (allMatchingDrivers.length === 0) return null;

                  return (
                    <div className="bg-blue-50/90 border border-blue-300 rounded-3xl p-4 sm:p-5 space-y-3 text-right animate-fade-in shadow-xs">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center text-sm shadow-xs font-black">
                            🚗
                          </div>
                          <div>
                            <h4 className="font-black text-slate-900 text-xs sm:text-sm">
                              خدمات التوصيل والسائقين والنقل ({allMatchingDrivers.length})
                            </h4>
                            <p className="text-[10px] text-blue-800 font-medium">
                              تكسي، سيارات خاصة، ومشاوير سريعة
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedCategory("drivers");
                          }}
                          className="text-xs font-black text-blue-900 bg-white border border-blue-300 hover:bg-blue-100 px-3 py-1.5 rounded-xl transition-colors cursor-pointer shrink-0"
                        >
                          عرض قسم النقل ⬅️
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {allMatchingDrivers.slice(0, 4).map((item) => (
                          <div key={item.id} className="bg-white rounded-2xl p-3.5 border border-blue-200/90 shadow-xs flex flex-col justify-between gap-3 text-right">
                            <div className="space-y-1.5">
                              <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-2">
                                <div className="min-w-0">
                                  <h5 className="font-black text-slate-900 text-xs sm:text-sm truncate">{item.name}</h5>
                                  <span className="inline-block mt-0.5 px-2 py-0.5 rounded-md bg-blue-50 border border-blue-200 text-blue-800 text-[10px] font-black">
                                    {item.service}
                                  </span>
                                </div>
                                <span className="text-xl">🚕</span>
                              </div>
                            </div>

                            <div className="pt-2 border-t border-slate-100">
                              <ContactActions
                                phone={item.phone}
                                name={item.name}
                                defaultMessage={`مرحباً ${item.name}، أود الاستفسار عن خدمة التوصيل / المشوار.`}
                                variant="full"
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })()}

                {/* 4. Matching Products in Stores Preview */}
                {searchQuery.trim() && (() => {
                  const matchingProducts = products.filter((p) => {
                    if (p.isHidden || p.isApproved === false || p.approvalStatus === "pending" || p.approvalStatus === "rejected") return false;
                    const text = `${p.name} ${p.description || ""} ${p.category || ""}`;
                    return matchesArabicSearch(text, searchQuery);
                  });
                  if (matchingProducts.length === 0) return null;

                  return (
                    <div className="bg-slate-50 border border-slate-200 rounded-3xl p-4 sm:p-5 space-y-3 text-right animate-fade-in shadow-xs">
                      <div className="flex items-center gap-2">
                        <ShoppingBag className="w-4 h-4 text-orange-600" />
                        <h4 className="font-black text-slate-900 text-xs sm:text-sm">
                          المنتجات والأصناف المطابقة بالمنطقة ({matchingProducts.length})
                        </h4>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                        {matchingProducts.slice(0, 6).map((product) => {
                          const store = stores.find((s) => s.id === product.storeId);
                          return (
                            <div key={product.id} className="bg-white rounded-2xl p-3 border border-slate-200 shadow-xs flex items-center gap-3">
                              <img
                                src={product.image || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=120"}
                                alt={product.name}
                                className="w-12 h-12 rounded-xl object-cover shrink-0 border border-slate-100"
                              />
                              <div className="min-w-0 flex-1">
                                <div className="font-black text-slate-900 text-xs truncate">{product.name}</div>
                                {store && (
                                  <div className="text-[10px] text-slate-500 truncate">{store.name}</div>
                                )}
                                <div className="text-orange-600 font-black text-xs mt-0.5">{product.price} ل.س</div>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleAddToCart(product)}
                                className="px-2.5 py-1.5 bg-slate-900 hover:bg-orange-500 hover:text-slate-950 text-white rounded-xl text-[11px] font-black transition-colors cursor-pointer shrink-0"
                              >
                                أضف
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })()}

                {/* Unified Search Engine & Stores Results */}
                {(() => {
                  const hasMatchingStores = visibleStores.length > 0;
                  const hasMatchingDoctors = searchQuery.trim()
                    ? doctorsList.some((doc) => {
                        const text = `${doc.name} ${doc.specialty} ${doc.clinicAddress || ""} ${doc.workingHours || ""} ${doc.notes || ""} ${doc.phone} دكتور طبيب عيادة`;
                        return matchesArabicSearch(text, searchQuery);
                      })
                    : false;
                  const hasMatchingCraftsmen = searchQuery.trim()
                    ? craftsmenList.some((c) => {
                        const text = `${c.name} ${c.craft} ${c.neighborhood || ""} ${c.description || ""} ${c.phone} مهني حرفي`;
                        return matchesArabicSearch(text, searchQuery);
                      })
                    : false;
                  const hasMatchingDrivers = searchQuery.trim()
                    ? driverServicesList.some((d) => {
                        const text = `${d.name} ${d.vehicle} ${d.phone} ${d.serviceArea || ""} ${d.workingHours || ""} ${d.notes || ""} سائق كابتن تكسي توصيل ركاب مشوار سيارة نقل`;
                        return matchesArabicSearch(text, searchQuery);
                      }) || driversList.some((d) => {
                        const text = `${d.name} ${d.vehicle || ""} ${d.phone || ""} سائق كابتن تكسي توصيل ركاب مشوار سيارة دراجة نقل`;
                        return matchesArabicSearch(text, searchQuery);
                      }) || stores.some((s) => (s.category === "drivers" || s.isService) && matchesArabicSearch(`${s.name} ${s.description || ""} ${s.featuredProduct || ""} ${s.contactPhone || ""}`, searchQuery))
                    : false;
                  const hasMatchingProducts = searchQuery.trim()
                    ? products.some((p) => {
                        if (p.isHidden || p.isApproved === false || p.approvalStatus === "pending" || p.approvalStatus === "rejected") return false;
                        return matchesArabicSearch(`${p.name} ${p.description || ""} ${p.category || ""}`, searchQuery);
                      })
                    : false;

                  const hasAnyResults = hasMatchingStores || hasMatchingDoctors || hasMatchingCraftsmen || hasMatchingDrivers || hasMatchingProducts;

                  if (!hasAnyResults) {
                    const isFuelSelected = selectedCategory === "fuel";
                    return (
                      <div className="bg-white rounded-3xl p-8 sm:p-12 text-center border border-slate-100 shadow-xs space-y-3">
                        <div className={`w-12 h-12 rounded-2xl mx-auto flex items-center justify-center shadow-xs ${
                          isFuelSelected ? "bg-amber-50 text-amber-600" : "bg-orange-50 text-orange-500"
                        }`}>
                          {isFuelSelected ? <Fuel className="w-6 h-6" /> : <StoreIcon className="w-6 h-6" />}
                        </div>
                        <p className="text-slate-800 font-extrabold text-sm sm:text-base">
                          {selectedCategory !== "all"
                            ? `لا توجد نتائج مسجلة حالياً في قسم "${categories.find(c => c.id === selectedCategory)?.label || ''}"`
                            : "عذراً، لم نجد أي متجر أو خدمة أو طبيب مطابق للبحث!"}
                        </p>
                        <p className="text-slate-400 text-xs max-w-md mx-auto">
                          {isFuelSelected
                            ? "قسم المحروقات والغاز مفعل ومتاح في المنصة. إذا كنت صاحب مركز توزيع غاز أو محروقات يمكنك تسجيل متجرك الآن ليظهر للزبائن."
                            : selectedCategory !== "all"
                            ? "القسم مفعل ومتاح في المنصة. يمكنك تسجيل الخدمات والمتاجر فيه وتفعيلها لتظهر هنا للزبائن."
                            : "جرب البحث باسم الطبيب (مثل: اسنان، اطفال)، أو المهنة (مثل: حداد، سباك)، أو اسم المتجر أو المنتج."}
                        </p>
                        <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                          {isFuelSelected && (
                            <button
                              type="button"
                              onClick={() => {
                                setAuthModalPreset({
                                  mode: "register",
                                  registerType: "store",
                                  storeCategory: "fuel"
                                });
                                setShowAuthModal(true);
                              }}
                              className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-black transition-all cursor-pointer shadow-xs flex items-center gap-1.5"
                            >
                              <Fuel className="w-3.5 h-3.5" />
                              <span>سجّل متجر / مركز محروقات وغاز الآن ⛽</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedCategory("all");
                              setSearchQuery("");
                            }}
                            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-black transition-all cursor-pointer shadow-xs"
                          >
                            عرض كافة الخدمات والمحلات المتاحة
                          </button>
                        </div>
                      </div>
                    );
                  }

                  if (hasMatchingStores) {
                    return (
                      <div className="space-y-3">
                        {selectedCategory === "fuel" && (
                          <div className="bg-gradient-to-r from-amber-500/15 via-orange-500/10 to-amber-500/5 border border-amber-300/80 rounded-2xl p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-right">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-xs">
                                <Fuel className="w-5 h-5" />
                              </div>
                              <div>
                                <h4 className="font-black text-slate-900 text-xs sm:text-sm">
                                  قسم المحروقات والغاز ⛽
                                </h4>
                                <p className="text-[11px] text-slate-600 font-medium">
                                  مراكز توصيل أسطوانات الغاز المنزلي، المازوت، البنزين والكاز
                                </p>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                setAuthModalPreset({
                                  mode: "register",
                                  registerType: "store",
                                  storeCategory: "fuel"
                                });
                                setShowAuthModal(true);
                              }}
                              className="px-3.5 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-black transition-all cursor-pointer shrink-0 flex items-center justify-center gap-1.5 shadow-xs"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              <span>تسجيل مركز محروقات وغاز</span>
                            </button>
                          </div>
                        )}
                        {searchQuery.trim() && (
                          <div className="flex items-center gap-2 text-slate-800 font-extrabold text-xs sm:text-sm">
                            <StoreIcon className="w-4 h-4 text-orange-600" />
                            <span>المتاجر والمحلات المطابقة ({visibleStores.length})</span>
                          </div>
                        )}
                        <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
                          {visibleStores.map((store) => {
                            const categoryObj = categories.find((c) => c.id === store.category);
                            const storeDiscountPct = getStoreDiscountPercent(store);
                            return (
                              <div
                                key={store.id}
                                onClick={() => setSelectedStore(store)}
                                className={`bg-white rounded-2xl sm:rounded-3xl border border-slate-200/80 overflow-hidden shadow-xs hover:shadow-xl hover:border-orange-500/25 transition-all duration-300 cursor-pointer flex flex-col group h-full text-right ${
                                  store.status === "closed" ? "opacity-90" : ""
                                }`}
                              >
                                <div className="h-28 xs:h-36 sm:h-44 bg-slate-100 relative overflow-hidden">
                                  <img
                                    src={store.image}
                                    alt={store.name}
                                    className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ${
                                      store.status === "closed" ? "grayscale-[0.3]" : ""
                                    }`}
                                    referrerPolicy="no-referrer"
                                  />
                                  <div className="absolute top-2 right-2 sm:top-3 sm:right-3 bg-slate-900/85 backdrop-blur-md text-white font-extrabold text-[8px] sm:text-[10px] py-0.5 px-1.5 sm:py-1 sm:px-2.5 rounded-full flex items-center gap-1 shadow">
                                    <Star className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-orange-400 fill-current" />
                                    <span>{store.rating !== undefined && store.rating !== null ? (store.rating === 0 ? "0 (جديد)" : store.rating) : "0 (جديد)"}</span>
                                  </div>
                                  {store.status === "closed" ? (
                                    <div className="absolute top-2 left-2 sm:top-3 sm:left-3 bg-rose-600/95 backdrop-blur-md text-white font-black text-[8px] sm:text-[10px] py-0.5 px-2 rounded-full flex items-center gap-1 shadow">
                                      <span>مغلق 🔴</span>
                                    </div>
                                  ) : storeDiscountPct > 0 ? (
                                    <div className="absolute top-2 left-2 sm:top-3 sm:left-3 bg-red-600 text-white font-black text-[8px] sm:text-[10px] py-0.5 px-2 rounded-full flex items-center gap-1 shadow">
                                      <span>خصم {storeDiscountPct}%</span>
                                    </div>
                                  ) : null}
                                </div>

                                <div className="p-3 sm:p-5 flex-1 flex flex-col justify-between space-y-2 sm:space-y-4">
                                  <div className="space-y-1 sm:space-y-1.5 min-w-0">
                                    <div className="flex items-center gap-1.5 flex-wrap">
                                      <span className="text-[8px] sm:text-[10px] font-extrabold text-orange-600 bg-orange-500/10 py-0.5 px-1.5 sm:py-1 sm:px-2.5 rounded-full inline-block">
                                        {categoryObj?.label || store.category}
                                      </span>
                                      {storeDiscountPct > 0 && store.status !== "closed" && (
                                        <span className="text-[8px] sm:text-[10px] font-black text-red-700 bg-red-50 border border-red-200 py-0.5 px-2 rounded-full inline-block">
                                          خصم {storeDiscountPct}%
                                        </span>
                                      )}
                                      {store.status === "closed" && (
                                        <span className="text-[8px] sm:text-[10px] font-black text-rose-700 bg-rose-50 border border-rose-200 py-0.5 px-2 rounded-full inline-block">
                                          مغلق مؤقتاً
                                        </span>
                                      )}
                                    </div>
                                    <h4 className="font-extrabold text-slate-800 text-xs sm:text-base group-hover:text-orange-600 transition-colors truncate">
                                      {store.name}
                                    </h4>
                                    {store.featuredProduct && (
                                      <p className="text-slate-400 text-[9px] sm:text-xs font-medium truncate">
                                        سلعة مميزة: <b className="text-slate-500">{store.featuredProduct}</b>
                                      </p>
                                    )}
                                    {store.workingHours && (
                                      <p className="text-slate-400 text-[9px] sm:text-xs font-medium flex items-center gap-1 mt-0.5 truncate">
                                        <MapPin className="w-3 h-3 text-orange-500 shrink-0" />
                                        <span className="truncate">
                                          الدوام: <b className="text-slate-600 font-bold">{store.workingHours}</b>
                                        </span>
                                      </p>
                                    )}
                                  </div>

                                  <div className="border-t border-slate-100 pt-2 sm:pt-3 flex flex-col xs:flex-row xs:items-center justify-between text-[8px] sm:text-xs text-slate-500 gap-1">
                                    <div className="flex items-center gap-1 shrink-0">
                                      <Clock className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-slate-400" />
                                      <span>{store.deliveryTime}</span>
                                    </div>
                                    <div className="flex items-center gap-0.5 sm:gap-1 font-bold text-slate-700 truncate">
                                      <Bike className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-orange-500 shrink-0" />
                                      <span className={`truncate ${store.deliveryFee === 0 ? "text-emerald-600 font-black" : ""}`}>
                                        {store.isService ? "خدمة فورية" : (store.deliveryFee === 0 || store.deliveryFee === undefined ? "توصيل مجاني" : `${store.deliveryFee.toLocaleString()} ل.س`)}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  }

                  return null;
                })()}
              </div>
            )}

              {/* 7. Village Map Landmark Guidance Footer Card */}
              <div className="bg-slate-900/5 border border-slate-200/60 rounded-3xl p-6 flex flex-col sm:flex-row items-center justify-between gap-5 select-none text-right">
                <div className="space-y-1.5 flex-1">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-emerald-600 animate-pulse" />
                    <h4 className="font-extrabold text-slate-800 text-sm sm:text-base">
                      استكشف القرية وخارطتها
                    </h4>
                  </div>
                  <p className="text-slate-400 text-xs leading-relaxed">
                    تضم قريتنا العديد من المعالم والمدارس والمساجد والمستوصفات الطبية. قمنا بتسجيل كافة المعالم الرئيسية لتسهيل وصف العنوان للمندوب بمجرد اختيار معلم على الخريطة!
                  </p>
                </div>

                <div className="bg-white px-4 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-600 font-extrabold flex items-center gap-1 shrink-0">
                  <MapPin className="w-4 h-4 text-emerald-500 animate-bounce" />
                  <span>شاهد خريطة التوصيل عند تحديد السلة</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
      </PullToRefresh>

      {/* Store Conflict Switch Modal */}
      <AnimatePresence>
        {storeConflictModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs text-right" dir="rtl">
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 10 }}
              className="bg-white rounded-3xl p-6 max-w-sm sm:max-w-md w-full shadow-2xl border border-slate-200 space-y-4 my-auto"
            >
              <div className="w-12 h-12 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center text-2xl mx-auto shadow-inner">
                🏬
              </div>

              <div className="text-center space-y-1.5">
                <h4 className="font-black text-slate-900 text-base sm:text-lg">
                  بدء طلب من متجر جديد؟
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  تحتوي سلتك الحالية على أصناف من متجر <span className="font-black text-slate-900">({storeConflictModal.currentStore?.name || "متجر آخر"})</span>.
                  <br />
                  حفاظاً على سرعة التوصيل وعدم إرهاق كابتن التوصيل بين أكثر من متجر، يكون كل طلب مخصصاً لمتجر واحد فقط.
                </p>
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3 text-xs text-amber-900 font-bold text-center leading-relaxed">
                هل تود تفريغ السلة الحالية والبدء بطلب جديد من <span className="text-orange-600 font-black">({storeConflictModal.targetStore.name})</span>؟
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={handleConfirmStoreSwitch}
                  className="flex-1 bg-orange-600 hover:bg-orange-700 active:scale-95 text-white font-black text-xs py-3 px-3 rounded-2xl shadow-xs transition-all cursor-pointer text-center"
                >
                  نعم، ابدأ سلة جديدة 🛒
                </button>
                <button
                  type="button"
                  onClick={handleCancelStoreSwitch}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs py-3 px-3 rounded-2xl transition-all cursor-pointer text-center"
                >
                  إلغاء والاحتفاظ بالسلة
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Admin PIN Gate Modal with Smooth Animation */}
      <AnimatePresence>
        {showAdminPinModal && (
          <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto pt-6 sm:pt-4 pb-48 sm:pb-6" dir="rtl">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.2 }}
              className="bg-white w-full max-w-sm rounded-3xl shadow-xl border border-slate-100 overflow-hidden my-auto"
            >
              <div className="p-6 text-center space-y-4">
                <div className="mx-auto w-12 h-12 bg-orange-50 rounded-2xl flex items-center justify-center border border-orange-100 text-orange-500">
                  <Lock className="w-6 h-6 animate-bounce" />
                </div>

                <div className="space-y-1">
                  <h3 className="font-extrabold text-base text-slate-800">
                    منطقة الإدارة الآمنة
                  </h3>
                  <p className="text-slate-400 text-xs font-semibold leading-relaxed">
                    الرجاء إدخال الرمز السري للمدير للمتابعة والتحكم في المتاجر والمنتجات.
                  </p>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (adminPinInput === ADMIN_SECRET_PIN) {
                      setIsAdminMode(true);
                      setShowAdminPinModal(false);
                      setAdminPinInput("");
                      setAdminPinError("");
                    } else {
                      setAdminPinError("الرمز السري غير صحيح! الرجاء المحاولة مرة أخرى.");
                      setAdminPinInput("");
                    }
                  }}
                  className="space-y-3"
                >
                  <div className="relative">
                    <input
                      type="password"
                      autoFocus
                      required
                      maxLength={4}
                      value={adminPinInput}
                      onChange={(e) => {
                        setAdminPinError("");
                        const cleaned = e.target.value.replace(/[^0-9]/g, "");
                        setAdminPinInput(cleaned);
                      }}
                      placeholder="••••"
                      className="w-full bg-slate-50 border border-slate-200 focus:border-orange-500 rounded-2xl py-3 px-4 text-center text-xl font-black tracking-[0.5em] outline-none text-slate-800 placeholder-slate-300"
                    />
                  </div>

                  {adminPinError && (
                    <p className="text-[10px] text-red-500 font-extrabold animate-fade-in">
                      {adminPinError}
                    </p>
                  )}

                  <div className="bg-orange-50/60 border border-orange-100/50 rounded-xl p-2.5 text-[10px] text-orange-800 font-semibold leading-relaxed">
                    💡 الرمز السري الافتراضي للنظام للتجربة هو:{" "}
                    <strong className="text-orange-900 font-extrabold">1234</strong>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setShowAdminPinModal(false);
                        setAdminPinInput("");
                        setAdminPinError("");
                      }}
                      className="w-full py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-xs font-extrabold transition-all cursor-pointer"
                    >
                      إلغاء
                    </button>

                    <button
                      type="submit"
                      className="w-full py-2.5 px-4 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-xs font-extrabold shadow-xs shadow-orange-500/15 flex items-center justify-center gap-1.5 cursor-pointer transition-all"
                    >
                      <Lock className="w-3.5 h-3.5" />
                      <span>دخول آمن</span>
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Standalone Elegant PWA Installation Modal on Entry & Manual Trigger */}
      <InstallPromptModal 
        isOpenManual={showInstallModal}
        onClose={() => setShowInstallModal(false)}
      />

      {/* In-App Direct Refresh & Data Sync Modal */}
      <InAppRefreshModal
        isOpen={showInAppRefreshModal}
        onClose={() => setShowInAppRefreshModal(false)}
        onQuickRefresh={handleInAppRefresh}
        onFullReload={handleFullReload}
        onClearCacheReload={handleClearCacheReload}
        onOpenStandaloneGuide={() => setShowInstallModal(true)}
        isStandalone={isStandalone}
      />

      {/* Customer Orders Archive Modal */}
      {showCustomerArchiveModal && (
        <CustomerOrdersArchiveModal
          isOpen={showCustomerArchiveModal}
          orders={allOrders}
          customerPhone={userProfile?.phone}
          customerName={userProfile?.name}
          reviews={reviews}
          onAddReview={handleAddReview}
          onClose={() => setShowCustomerArchiveModal(false)}
          onSelectOrderToTrack={(order) => {
            setActiveOrder(order);
            setShowCustomerArchiveModal(false);
            setSelectedStore(null);
            setIsViewingCart(false);
            setIsAdminMode(false);
            setIsDriverMode(false);
          }}
          onReorder={(items) => {
            if (items && items.length > 0) {
              setCartItems(items);
              setShowCustomerArchiveModal(false);
              setIsViewingCart(true);
              setSelectedStore(null);
            }
          }}
        />
      )}

      {/* Customer Doctors Directory Modal */}
      {showDoctorsModal && (
        <DoctorsDirectoryModal
          isOpen={showDoctorsModal}
          onClose={() => setShowDoctorsModal(false)}
          doctors={doctorsList}
        />
      )}

      {/* Customer Craftsmen Directory Modal */}
      {showCraftsmenModal && (
        <CraftsmenDirectoryModal
          isOpen={showCraftsmenModal}
          onClose={() => setShowCraftsmenModal(false)}
          craftsmen={craftsmenList}
        />
      )}

      {/* Customer Driver Services Directory Modal */}
      {showDriverServicesModal && (
        <DriverServicesDirectoryModal
          isOpen={showDriverServicesModal}
          onClose={() => setShowDriverServicesModal(false)}
          driverServices={driverServicesList}
        />
      )}

      {/* Auth Modal Overlay when opened from Header */}
      {showAuthModal && (
        <AuthModal
          onRegister={(profile, role) => {
            setAuthModalPreset(null);
            handleAuthSuccess(profile, role);
          }}
          stores={stores}
          onAddStore={handleAddNewStore}
          categories={categories}
          initialAuthMode={authModalPreset?.mode}
          initialRegisterType={authModalPreset?.registerType}
          initialStoreCategory={authModalPreset?.storeCategory}
          activeOrder={activeOrder}
          onTrackOrder={() => {
            setAuthModalPreset(null);
            setShowAuthModal(false);
          }}
          onClose={() => {
            setAuthModalPreset(null);
            setShowAuthModal(false);
          }}
          driversList={driversList}
          onOpenManagerSecretModal={() => {
            setAuthModalPreset(null);
            setShowAuthModal(false);
            setShowManagerSecretModal(true);
          }}
        />
      )}

      {/* Secret Master Manager Dedicated Security Modal (Activated by 4 clicks on Bike Icon) */}
      <ManagerSecretAuthModal
        isOpen={showManagerSecretModal}
        onClose={() => setShowManagerSecretModal(false)}
        onSuccess={(managerData) => {
          setShowManagerSecretModal(false);
          try {
            sessionStorage.removeItem("tw_guest_browsing");
          } catch {}
          setIsGuestBrowsing(false);
          setUserProfile({
            name: managerData.name,
            phone: managerData.phone,
            pin: managerData.pin,
            role: "manager",
            staffId: managerData.staffId,
            permissions: managerData.permissions,
          });
          setUserRole("admin");
          setIsAdminMode(true);
          setIsDriverMode(false);
          setCurrentStoreId(null);
          localStorage.setItem("tw_user_role", "admin");
          localStorage.setItem("tw_user_name", managerData.name);
          localStorage.setItem("tw_user_phone", managerData.phone);
          localStorage.setItem("tw_active_staff_id", managerData.staffId);
          localStorage.setItem("tw_staff_role", "manager");
          localStorage.setItem("tw_viewing_admin", "true");
          localStorage.setItem("tw_viewing_driver", "false");

          addToastNotification({
            title: "مرحباً بالمدير العام 🛡️",
            message: `تم تسجيل الدخول بنجاح بحساب (${managerData.name}) - كامل صلاحيات الإدارة متاحة.`,
            type: "success",
          });
        }}
      />

      {/* Sound Settings & Notification Modal */}
      {showSoundModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs" dir="rtl">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            className="bg-white w-full max-w-md rounded-3xl shadow-2xl border border-slate-100 overflow-hidden text-right"
          >
            <div className="bg-gradient-to-r from-slate-900 to-slate-800 p-5 text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-orange-500/20 text-orange-400 flex items-center justify-center border border-orange-500/30">
                  <Volume2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-sm sm:text-base text-white">
                    إعدادات رنين وتنبيهات الطلبات
                  </h3>
                  <p className="text-slate-400 text-xs mt-0.5">
                    تنبيهات فورية للمدير والمتاجر والكباتن
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowSoundModal(false)}
                className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center text-sm font-black cursor-pointer transition-all"
              >
                ✕
              </button>
            </div>

            <div className="p-5 space-y-4">
              {/* Sound Toggle */}
              <div className="flex items-center justify-between p-3.5 bg-slate-50 border border-slate-200/80 rounded-2xl">
                <div className="flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${soundEnabled ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-500"}`}>
                    {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
                  </div>
                  <div>
                    <h4 className="text-xs font-black text-slate-900">تشغيل الصوت عند الطلبات الجديدة</h4>
                    <p className="text-[11px] text-slate-500">رنين فوري عند وصول طلب جديد</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleToggleSound}
                  className={`w-12 h-6.5 flex items-center rounded-full p-1 cursor-pointer transition-colors duration-200 ease-in-out ${
                    soundEnabled ? "bg-emerald-500 justify-end" : "bg-slate-300 justify-start"
                  }`}
                >
                  <motion.div
                    layout
                    className="bg-white w-4.5 h-4.5 rounded-full shadow-md"
                  />
                </button>
              </div>

              {/* Sound Type Selection */}
              <div className="space-y-2">
                <label className="text-xs font-black text-slate-700 block">
                  اختر نغمة الرنين المناسبة:
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: "ringtone", name: "رنين متجر كلاسيكي", icon: "🔔" },
                    { id: "chime", name: "نغمة هادئة (Chime)", icon: "✨" },
                    { id: "cashier", name: "جرس كاشير ومبيعات", icon: "💰" },
                    { id: "urgent", name: "تنبيه سريع ومكرر", icon: "🚨" },
                  ].map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => handleSelectSoundType(s.id as SoundType)}
                      className={`p-3 rounded-2xl border text-right transition-all cursor-pointer flex items-center justify-between text-xs font-black ${
                        soundChoice === s.id
                          ? "bg-orange-50 border-orange-400 text-orange-950 shadow-xs"
                          : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <span>{s.icon}</span>
                        <span>{s.name}</span>
                      </span>
                      {soundChoice === s.id && <CheckCircle2 className="w-4 h-4 text-orange-500 shrink-0" />}
                    </button>
                  ))}
                </div>
              </div>

              {/* Test Audio Button */}
              <button
                type="button"
                onClick={() => playOrderAlertSound(soundChoice)}
                className="w-full py-2.5 px-4 bg-orange-100 hover:bg-orange-200 text-orange-900 border border-orange-300/60 rounded-2xl text-xs font-black transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95"
              >
                <Volume2 className="w-4 h-4" />
                <span>تجربة صوت الرنين الآن 🔊</span>
              </button>

              {/* Browser Notification Permission */}
              <div className="p-3.5 bg-blue-50/70 border border-blue-200/80 rounded-2xl space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Bell className="w-4 h-4 text-blue-600" />
                    <h4 className="text-xs font-black text-blue-900">إشعارات النظام وأيقونة شريط التنبيهات</h4>
                  </div>
                  <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                    hasNotifPermission ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"
                  }`}>
                    {hasNotifPermission ? "مفعّلة ✅" : "غير مفعّلة"}
                  </span>
                </div>
                <p className="text-[11px] text-blue-800 leading-relaxed font-semibold">
                  تظهر أيقونة تطبيق (توصيل 🛵) أعلى شاشة الهاتف في شريط الإشعارات فور وصول أو تحديث أي طلب، مصحوبة بصوت رنين واهتزاز (تماماً كالواتساب).
                </p>
                {!hasNotifPermission ? (
                  <button
                    type="button"
                    onClick={handleRequestNotifPermission}
                    className="w-full py-2 px-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-black transition-all cursor-pointer shadow-xs active:scale-95 flex items-center justify-center gap-1.5"
                  >
                    <Bell className="w-3.5 h-3.5" />
                    <span>تفعيل الإشعارات وظهور الأيقونة الآن 🔔</span>
                  </button>
                ) : (
                  <div className="flex flex-col sm:flex-row gap-2">
                    <button
                      type="button"
                      onClick={() => triggerTestNotification()}
                      className="flex-1 py-2 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black transition-all cursor-pointer shadow-xs active:scale-95 flex items-center justify-center gap-1.5"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>اختبار الأيقونة والصوت 🛵</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const targetRole = isAdminMode || userRole === "admin" ? "admin" : (currentStoreId ? "store" : (isDriverMode ? "driver" : "customer"));
                        const targetIdent = currentStoreId || localStorage.getItem("tw_driver_phone") || localStorage.getItem("tw_user_phone") || "";
                        sendTestPushNotification(targetRole, targetIdent);
                        addToastNotification({
                          order: { id: "test", storeId: "", storeName: "توصيل القرية", items: [], subtotal: 0, deliveryFee: 0, total: 0, status: "pending", createdAt: new Date().toISOString(), customerName: "", customerPhone: "", addressLandmark: "" },
                          title: "تم إرسال إشعار الخلفية 🚀",
                          message: "يمكنك قفل شاشة الهاتف الآن لملاحظة وصول الإشعار مع النغمة وظهور الأيقونة أعلى الشاشة.",
                          type: "info"
                        });
                      }}
                      className="flex-1 py-2 px-3 bg-slate-900 hover:bg-slate-800 text-amber-300 border border-amber-500/40 rounded-xl text-xs font-black transition-all cursor-pointer shadow-xs active:scale-95 flex items-center justify-center gap-1.5"
                      title="تجربة وصول الإشعار والرنين عند قفل الهاتف"
                    >
                      <Smartphone className="w-3.5 h-3.5 text-amber-400" />
                      <span>اختبار قفل الشاشة 📱</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Persistent Background note */}
              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200 text-[11px] text-slate-600 font-semibold leading-relaxed">
                💡 <strong>استمرارية التنبيه:</strong> تم ضبط التطبيق بحيث يحافظ على استقبال الطلبات وتشغيل التنبيهات في الخلفية مع منع الإغلاق المفاجئ عند الضغط على زر الرجوع.
              </div>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end">
              <button
                type="button"
                onClick={() => setShowSoundModal(false)}
                className="py-2.5 px-6 bg-slate-900 hover:bg-slate-800 text-white font-black text-xs rounded-xl shadow-xs transition-all cursor-pointer"
              >
                حفظ وإغلاق
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* App Update Modal (نافذة ميزات وتطبيق التحديث - تختفي الأيقونة بعد التحديث) */}
      {showUpdateModal && (
        <AppUpdateModal
          update={currentAppUpdate}
          onClose={() => setShowUpdateModal(false)}
          onApplyUpdate={handleApplyUpdate}
        />
      )}

      {/* Global Custom Store Order Modal (من الصفحة الرئيسية) */}
      <CustomStoreOrderModal
        isOpen={showHomeCustomOrderModal}
        onClose={() => setShowHomeCustomOrderModal(false)}
        stores={stores}
        userProfile={userProfile}
        landmarks={mapNodes.map((n) => n.arabicName || n.name)}
        currentLandmark={selectedLandmark}
        isEmergencyRush={emergencyRush}
        onSubmit={handleCustomOrder}
      />

      {/* Floating Toast Notification Stack */}
      <ToastNotification
        toasts={toasts}
        onDismiss={handleDismissToast}
        onDismissAll={handleDismissAllToasts}
        onViewOrder={handleViewToastOrder}
        currentRole={userRole}
      />

      {/* Universal Bottom Navigation for Customer & Guest View */}
      {((userRole === "customer" || userRole === "guest") ||
        (userRole === "store_owner" && isStoreOwnerBrowsingAsCustomer) ||
        (userRole === "driver" && !isDriverMode) ||
        (userRole === "admin" && !isAdminMode)) && (
        <BottomNavigation
          userRole="customer"
          activeTab={
            isViewingCart
              ? "cart"
              : showCustomerArchiveModal
              ? "archive"
              : activeOrder
              ? "orders"
              : "home"
          }
          onNavigateHome={() => {
            setSelectedStore(null);
            setIsViewingCart(false);
            setActiveOrder(null);
            setShowCustomerArchiveModal(false);
          }}
          onOpenOrdersArchive={() => {
            if (userRole === "guest" || !userProfile) {
              handleReturnToLogin();
            } else {
              setShowCustomerArchiveModal(true);
            }
          }}
          onOpenCart={() => {
            setSelectedStore(null);
            setIsViewingCart(true);
            setActiveOrder(null);
            setShowCustomerArchiveModal(false);
          }}
          onSelectRoleTab={(tab) => {
            if (tab === "home") {
              setSelectedStore(null);
              setIsViewingCart(false);
              setActiveOrder(null);
              setShowCustomerArchiveModal(false);
            } else if (tab === "orders" || tab === "archive") {
              clearAllSystemNotifications().catch(() => {});
              if (userRole === "guest" || !userProfile) {
                handleReturnToLogin();
              } else {
                setShowCustomerArchiveModal(true);
              }
            } else if (tab === "cart") {
              setSelectedStore(null);
              setIsViewingCart(true);
              setActiveOrder(null);
              setShowCustomerArchiveModal(false);
            }
          }}
          onOpenAccount={() => {
            if (userRole === "guest" || !userProfile) {
              handleReturnToLogin();
            } else {
              setShowAccountModal(true);
            }
          }}
          activeOrdersCount={
            allOrders.filter((o) => {
              if (o.status === "delivered" || o.status === "cancelled") return false;
              if (activeOrder && activeOrder.id === o.id) return true;
              if (userProfile?.phone && o.customerPhone && cleanPhone(o.customerPhone) === cleanPhone(userProfile.phone)) return true;
              return false;
            }).length
          }
          cartCount={cartItems.reduce((sum, item) => sum + item.quantity, 0)}
          userName={userProfile?.name}
          userAvatar={userProfile?.avatar}
        />
      )}

      {/* Global Account Settings Modal */}
      {showAccountModal && (
        <AccountSettingsModal
          isOpen={showAccountModal}
          onClose={() => setShowAccountModal(false)}
          userRole={userRole}
          userProfile={userProfile}
          currentStaff={(() => {
            if (userRole !== "admin") return undefined;
            const activeStaffId = localStorage.getItem("tw_active_staff_id") || userProfile?.staffId;
            let list = initialStaff;
            try {
              const raw = localStorage.getItem("tw_staff_members");
              if (raw) list = JSON.parse(raw);
            } catch {}
            if (activeStaffId) {
              const found = list.find((s: any) => s.id === activeStaffId);
              if (found) return found;
            }
            if (userProfile?.name) {
              const foundByName = list.find((s: any) => s.name === userProfile.name || s.pin === userProfile.pin);
              if (foundByName) return foundByName;
            }
            return list.find((s: any) => s.role === "manager") || list[0];
          })()}
          currentStore={stores.find(
            (s) => s.id === currentStoreId || (userProfile?.phone && s.ownerPhone === userProfile.phone)
          )}
          currentDriver={driversList.find(
            (d) =>
              (userProfile?.phone && d.phone === userProfile.phone) ||
              (userProfile?.name && d.name === userProfile.name)
          )}
          onUpdateProfile={handleUpdateUserProfile}
          onLogout={handleLogout}
          onDeleteAccount={handleDeleteAccount}
          onGoToAdmin={() => {
            setSelectedStore(null);
            setIsViewingCart(false);
            setIsAdminMode(true);
            setIsDriverMode(false);
            localStorage.setItem("tw_viewing_admin", "true");
            localStorage.setItem("tw_viewing_driver", "false");
          }}
          onGoToStore={() => {
            setSelectedStore(null);
            setIsViewingCart(false);
            setIsAdminMode(false);
            setIsDriverMode(false);
            handleToggleStoreOwnerCustomerBrowsing(false);
          }}
          isStoreOwnerBrowsingAsCustomer={isStoreOwnerBrowsingAsCustomer}
          onToggleStoreOwnerCustomerBrowsing={() => handleToggleStoreOwnerCustomerBrowsing()}
          onGoToDriver={() => {
            setSelectedStore(null);
            setIsViewingCart(false);
            setIsDriverMode(true);
            setIsAdminMode(false);
            localStorage.setItem("tw_viewing_driver", "true");
            localStorage.setItem("tw_viewing_admin", "false");
          }}
        />
      )}

      {/* Real-time Notification & Status Bar Icon Banner for All Users */}
      <NotificationPermissionBanner
        onPermissionChange={(granted) => setHasNotifPermission(granted)}
      />
    </div>
  );
}

