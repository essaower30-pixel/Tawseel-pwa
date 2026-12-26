export interface StoreSize {
  name: string;
  price: number;
}

export interface StoreAddition {
  name: string;
  price: number;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  unit?: string;
  stock?: number;
  soldCount?: number;
  description: string;
  image: string;
  category: string;
  storeId: string;
  storeName?: string;
  isOffer?: boolean;
  originalPrice?: number;
  offerLabel?: string;
  sizes?: StoreSize[];
  additions?: StoreAddition[];
  isHidden?: boolean;
  isAvailable?: boolean;
  inStock?: boolean;
  isApproved?: boolean;
  approvalStatus?: "pending" | "approved" | "rejected";
  rejectionReason?: string;
  createdAt?: string;
  createdBy?: string;
}

export interface Store {
  id: string;
  name: string;
  category: string;
  image: string;
  rating: number;
  ratingCount?: number;
  deliveryTime: string;
  deliveryFee: number;
  locationNode: string;
  featuredProduct?: string;
  contactPhone?: string;
  ownerName?: string;
  ownerPhone?: string;
  ownerUsername?: string;
  ownerPassword?: string;
  ownerPin?: string;
  isApproved?: boolean;
  status?: "open" | "closed";
  description?: string;
  workingHours?: string;
  priority?: number;
  maxRegularProducts?: number;
  maxOfferProducts?: number;
  isService?: boolean;
  neighborhood?: string;
  tickerAnnouncement?: string; // رسالة الشريط الإخباري (مثل: ترقبوا العروض يوم كذا، أو ترقبوا العرض الكبير يوم الخميس)
  discountPercent?: number; // نسبة الخصم المئوية على جميع منتجات المتجر (0 لإلغاء الخصم)
  isHidden?: boolean;
}

export interface Category {
  id: string;
  label: string;
  icon: string;
  isHidden?: boolean;
}

export interface MapNode {
  id: string;
  name: string;
  x: number;
  y: number;
  type: "intersection" | "store" | "landmark";
  arabicName: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedSize?: StoreSize;
  selectedAdditions?: StoreAddition[];
  totalItemPrice: number;
  originalItemPrice?: number;
  appliedDiscountPercent?: number;
  itemNote?: string;
}

export interface UserProfile {
  id?: string;
  name: string;
  phone: string;
  pin: string;
  storeId?: string;
  staffId?: string;
  role?: string;
  permissions?: StaffPermission[];
  avatar?: string;
}

export interface RegisteredCustomer {
  id: string;
  name: string;
  phone: string;
  username?: string;
  password?: string;
  pin?: string;
  addressLandmark?: string;
  addressDetails?: string;
  notes?: string;
  avatar?: string;
  registeredBy?: string; // e.g. "المدير العام"
  registeredAt?: string;
  lastLogin?: string;
  totalOrdersCount?: number;
  totalSpent?: number;
}

export interface Message {
  id: string;
  sender: "customer" | "driver" | "store" | "system";
  text?: string;
  audioUrl?: string;
  audioDuration?: number;
  imageUrl?: string;
  timestamp: string;
}

export interface Order {
  id: string;
  storeId: string;
  storeName: string;
  storePhone?: string;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  discount?: number;
  couponCode?: string;
  total: number;
  status: "pending" | "accepted" | "preparing" | "ready_for_pickup" | "picked_up" | "delivered" | "cancelled";
  createdAt: string;
  customerName: string;
  customerPhone: string;
  addressLandmark: string;
  addressDetails?: string;
  notes?: string;
  paymentMethod?: "cash" | "electronic";
  customOrderText?: string;
  customOrderImage?: string;
  estimatedBudget?: number;
  isCustomStoreOrder?: boolean;
  prescriptionImage?: string;
  prescriptionNotes?: string;
  isServiceOrder?: boolean;
  serviceType?: string;
  driverId?: string;
  driverName?: string;
  driverPhone?: string;
  driverVehicle?: string;
  assignedAt?: string;
  stockDeducted?: boolean;
  deliveryOtp?: string;
  deliveredAt?: string;
  cancelledAt?: string;
  cancellationReason?: string;
  readyForPickupAt?: string;
  pickedUpAt?: string;
  statusUpdatedAt?: string;
  updatedAt?: string;
  // Admin to Store to Driver workflow flags
  forwardedToStore?: boolean;
  forwardedToStoreAt?: string;
  storeAccepted?: boolean;
  storeAcceptedAt?: string;
}

export interface Coupon {
  code: string;
  discountPercent: number;
  maxDiscount?: number;
  minOrder?: number;
  isActive: boolean;
}

export type StaffRole = "manager" | "orders_clerk" | "accountant" | "support" | "products_specialist" | "custom";

export type StaffPermission =
  | "stats"
  | "archive_reports"
  | "vault"
  | "customers"
  | "orders"
  | "stores"
  | "products"
  | "coupons"
  | "drivers"
  | "driver_services"
  | "landmarks"
  | "craftsmen"
  | "doctors"
  | "staff"
  | "logs"
  | "settings"
  | "share"
  | "platform_features";

export interface StaffMember {
  id: string;
  name: string;
  role: StaffRole;
  pin: string;
  phone?: string;
  username?: string;
  password?: string;
  permissions?: StaffPermission[];
  isActive?: boolean;
  avatar?: string;
  createdAt?: string;
  notes?: string;
}

export interface DriverMember {
  id: string;
  name: string;
  phone: string;
  username?: string;
  password?: string;
  pin?: string;
  status: "available" | "busy" | "offline";
  totalDeliveries?: number;
  earnings?: number;
  rating?: number;
  vehicle?: string;
  avatar?: string;
  notes?: string;
  createdAt?: string;
  isHidden?: boolean;
}

export interface Craftsman {
  id: string;
  name: string;
  craft: string;
  phone: string;
  neighborhood: string;
  description?: string;
  avatar?: string;
  availability?: "available" | "busy" | "offline";
  rating?: number;
}

export interface Doctor {
  id: string;
  name: string;             // اسم الطبيب (مثلاً: د. سمير كنعان)
  specialty: string;        // الاختصاص (مثلاً: طب أطفال وحديثي ولادة)
  phone: string;            // رقم التواصل (هاتف / واتساب)
  clinicAddress?: string;   // عنوان أو مكان العيادة (اختياري)
  workingHours?: string;    // أوقات الدوام أو الاستشارة (اختياري)
  notes?: string;           // ملاحظات إضافية (اختياري)
  rating?: number;
  createdAt?: string;
}

export interface DriverService {
  id: string;
  name: string;             // اسم السائق (مثلاً: الكابتن حمزة - تكسي القرية)
  vehicle: string;          // نوع المركبة والخدمة (تكسي أجرة / سوزوكي نقل بضائع / سيارة سياحية / فان)
  phone: string;            // رقم الهاتف للتواصل
  whatsapp?: string;        // رقم الواتساب (اختياري)
  serviceArea?: string;     // منطقة العمل أو خط السير (داخل البلدة، ريف دمشق، المحافظات)
  workingHours?: string;    // أوقات الدوام أو التوافر (24 ساعة / صباحي / مسائي)
  notes?: string;           // ملاحظات ومميزات (مكيف، نقل عائلات، حمولة واسعة)
  availability?: "available" | "busy" | "offline";
  rating?: number;
  avatar?: string;
  createdAt?: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  user: string;
  role: string;
  action: string;
  details: string;
}

export interface AppSettings {
  appName: string;
  logoUrl?: string;
  customAppIcon?: string;
  contactPhone: string;
  supportName?: string;
  currency: string;
  baseDeliveryFee: number;
  minOrderValue: number;
  activeRegions: string[];
  adminPassword?: string;
  adminPin?: string;
  officialAppUrl?: string;
}

export type BroadcastType = "discount" | "update" | "alert" | "timing" | "system";
export type BroadcastPriority = "normal" | "important" | "urgent";

export interface StoreBroadcast {
  id: string;
  title: string;
  message: string;
  type: BroadcastType;
  priority: BroadcastPriority;
  targetType: "all" | "category" | "specific";
  targetIds?: string[]; // category ids or store ids
  senderName?: string;
  createdAt: string;
  expiresAt?: string;
  readBy?: string[]; // Array of store IDs that opened/read this broadcast
  actionDiscountCode?: string;
  actionUrl?: string;
}

export interface StoreReview {
  id: string;
  storeId: string;
  storeName?: string;
  orderId: string;
  customerName: string;
  customerPhone?: string;
  rating: number; // 1 to 5
  comment: string;
  tags?: string[];
  createdAt: string;
  reply?: string;
  replyAt?: string;
}


