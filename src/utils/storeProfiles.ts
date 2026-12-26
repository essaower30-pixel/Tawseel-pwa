export type StoreProfileId =
  | "restaurants"
  | "supermarkets"
  | "clothes"
  | "butcher"
  | "vegetables"
  | "sweets"
  | "pharmacies"
  | "fuel"
  | "doctors"
  | "crafts"
  | "drivers"
  | "electronics"
  | "beauty"
  | "general";

export interface ImagePreset {
  label: string;
  emoji: string;
  url: string;
}

export interface StoreProfile {
  id: StoreProfileId;
  activityLabel: string;
  badgeDarkClass: string;
  stripBgClass: string;
  stripIconBgClass: string;
  stripTitleClass: string;
  stripPillClass: string;
  stripText: string;
  stripBadge: string;
  cardBorderClass: string;
  unitPillClass: string;
  unitPrefix: string;
  searchPlaceholder: string;
  emptySubtitle: string;
  customizeButtonLabel: string;
  addButtonLabel: string;
  defaultUnit: string;
  units: string[];
  defaultImage: string;
  imagePresets: ImagePreset[];
  form: {
    modalAddTitle: string;
    modalEditTitle: string;
    nameLabel: string;
    namePlaceholder: string;
    unitLabel: string;
    stockLabel: string;
    imageLabel: string;
    imageHelperText: string;
    descLabel: string;
    descPlaceholder: string;
    panelClass: string;
    chipClass: string;
    optionsLabel: string;
    optionsSuggestions: string[];
    optionNamePlaceholder: string;
    optionPricePlaceholder: string;
    additionsLabel: string;
    additionsSuggestions: string[];
    additionNamePlaceholder: string;
    additionPricePlaceholder: string;
  };
  customer: {
    sizeModalLabel: string;
    additionsModalLabel: string;
    itemNoteLabel: string;
    itemNotePlaceholder: string;
    addButtonClass: string;
    optionTriggerClass: string;
    optionActiveClass: string;
    additionActiveClass: string;
    additionCheckClass: string;
    unitInlineLabel: string;
  };
}

export const STORE_PROFILES: Record<StoreProfileId, StoreProfile> = {
  restaurants: {
    id: "restaurants",
    activityLabel: "مطاعم ومأكولات سريعة",
    badgeDarkClass: "text-orange-300 bg-orange-500/20 border-orange-500/30",
    stripBgClass: "bg-gradient-to-l from-orange-50 via-white to-amber-50/70 border-orange-200/80",
    stripIconBgClass: "bg-orange-500 text-white",
    stripTitleClass: "text-orange-950",
    stripPillClass: "text-orange-700 bg-white border-orange-200",
    stripText: "وجبات طازجة وتحضير فوري • اطلب وجبتك مع الصوصات والإضافات المفضلة",
    stripBadge: "أحجام وإضافات حسب الطلب",
    cardBorderClass: "border-orange-200/70 hover:border-orange-300",
    unitPillClass: "text-orange-800 bg-orange-50 border-orange-200/80",
    unitPrefix: "لكل ",
    searchPlaceholder: "ابحث عن وجبة، شاورما، بيتزا، برغر، مشروب...",
    emptySubtitle: "لا تقلق! يمكنك إرسال طلبك بالاسم وسيقوم المطعم بتحضيره وتوصيله لك فوراً.",
    customizeButtonLabel: "تخصيص الوجبة",
    addButtonLabel: "إضافة",
    defaultUnit: "وجبة",
    units: ["وجبة", "سندويش", "صحن", "علبة", "صينية", "قطعة", "كوب", "كيلو", "نصف كيلو", "لتر"],
    defaultImage: "https://images.unsplash.com/photo-1529006557810-274b9b2fc783?w=500&auto=format&fit=crop&q=60",
    imagePresets: [
      { label: "شاورما عربي", emoji: "🌯", url: "https://images.unsplash.com/photo-1529006557810-274b9b2fc783?w=500&auto=format&fit=crop&q=60" },
      { label: "برغر وبطاطا", emoji: "🍔", url: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500&auto=format&fit=crop&q=60" },
      { label: "بيتزا إيطالية", emoji: "🍕", url: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500&auto=format&fit=crop&q=60" },
      { label: "مشاوي وكباب", emoji: "🍢", url: "https://images.unsplash.com/photo-1544025162-d76694265947?w=500&auto=format&fit=crop&q=60" },
      { label: "دجاج مقلي", emoji: "🍗", url: "https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?w=500&auto=format&fit=crop&q=60" },
      { label: "مشروبات وعصير", emoji: "🥤", url: "https://images.unsplash.com/photo-1551024709-8f23befc6f87?w=500&auto=format&fit=crop&q=60" }
    ],
    form: {
      modalAddTitle: "إضافة وجبة أو صنف جديد للمطعم",
      modalEditTitle: "تعديل الوجبة والأسعار والإضافات",
      nameLabel: "اسم الوجبة أو الصنف: *",
      namePlaceholder: "مثال: شاورما عربي دبل، بيتزا مارغريتا، وجبة بروستد...",
      unitLabel: "طريقة التقديم / الوحدة:",
      stockLabel: "الكمية اليومية المتاحة:",
      imageLabel: "صورة الوجبة أو الطبق",
      imageHelperText: "التقط صورة للوجبة بالكاميرا أو اخترها من المعرض أو من النماذج",
      descLabel: "المكونات وتفاصيل الوجبة:",
      descPlaceholder: "مثال: مع بطاطا مقلية، كريم ثوم، مخلل وخبز محمص...",
      panelClass: "bg-orange-50/50 border-orange-200",
      chipClass: "bg-white hover:bg-orange-100 text-orange-800 border-orange-200",
      optionsLabel: "أحجام الوجبة (اختياري):",
      optionsSuggestions: ["صغير", "وسط", "كبير", "دبل", "عائلي", "مع بطاطا ومشروب"],
      optionNamePlaceholder: "مثال: وسط، دبل، عائلي...",
      optionPricePlaceholder: "سعر الحجم (ل.س)",
      additionsLabel: "الصوصات والإضافات الجانبية (اختياري):",
      additionsSuggestions: ["جبنة إضافية", "بطاطا", "ثومية", "صوص حار", "بيبسي", "سلطة"],
      additionNamePlaceholder: "مثال: جبنة إضافية، صوص حار...",
      additionPricePlaceholder: "سعر الإضافة (+ل.س)"
    },
    customer: {
      sizeModalLabel: "اختر حجم الوجبة:",
      additionsModalLabel: "إضافات وصوصات اختيارية:",
      itemNoteLabel: "ملاحظاتك لهذا الصنف (اختياري):",
      itemNotePlaceholder: "مثال: بدون مخلل، زيادة ثومية، بدون حد، مقسومة نصفين...",
      addButtonClass: "bg-orange-500 hover:bg-orange-600 text-white",
      optionTriggerClass: "bg-orange-50 hover:bg-orange-100 text-orange-700 border-orange-200",
      optionActiveClass: "bg-orange-50 border-orange-500 text-orange-700 shadow-xs",
      additionActiveClass: "bg-orange-50 border-orange-300 text-orange-950",
      additionCheckClass: "bg-orange-500 border-orange-500 text-white",
      unitInlineLabel: "وجبة"
    }
  },

  supermarkets: {
    id: "supermarkets",
    activityLabel: "سوبرماركت ومواد غذائية وبقالة",
    badgeDarkClass: "text-emerald-300 bg-emerald-500/20 border-emerald-500/30",
    stripBgClass: "bg-gradient-to-l from-emerald-50 via-white to-teal-50/70 border-emerald-200/80",
    stripIconBgClass: "bg-emerald-600 text-white",
    stripTitleClass: "text-emerald-950",
    stripPillClass: "text-emerald-700 bg-white border-emerald-200",
    stripText: "مواد تموينية وطازجة يومياً • ألبان وأجبان ومنظفات بأسعار منافسة",
    stripBadge: "السعر بالعبوة / القطعة / الوزن",
    cardBorderClass: "border-emerald-200/75 hover:border-emerald-300",
    unitPillClass: "text-emerald-800 bg-emerald-50 border-emerald-200/80",
    unitPrefix: "لكل ",
    searchPlaceholder: "ابحث عن سكر، زيت، أرز، حليب، منظفات، معلبات...",
    emptySubtitle: "لا تقلق! أرسل قائمة مشترياتك المنزلية وسنقوم بتجهيزها لك من السوبرماركت فوراً.",
    customizeButtonLabel: "اختر العبوة",
    addButtonLabel: "إضافة",
    defaultUnit: "علبة",
    units: ["علبة", "قطعة", "كيس", "عبوة", "كيلو", "نصف كيلو", "لتر", "ربطة", "كرتونة", "ظرف", "جالون"],
    defaultImage: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=500&auto=format&fit=crop&q=60",
    imagePresets: [
      { label: "مواد تموينية", emoji: "🛒", url: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=500&auto=format&fit=crop&q=60" },
      { label: "ألبان وأجبان", emoji: "🧀", url: "https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?w=500&auto=format&fit=crop&q=60" },
      { label: "زيوت ومعلبات", emoji: "🫒", url: "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=500&auto=format&fit=crop&q=60" },
      { label: "مشروبات وعصائر", emoji: "🥤", url: "https://images.unsplash.com/photo-1551024709-8f23befc6f87?w=500&auto=format&fit=crop&q=60" },
      { label: "قهوة وشاي", emoji: "☕", url: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=500&auto=format&fit=crop&q=60" },
      { label: "منظفات منزلية", emoji: "🧴", url: "https://images.unsplash.com/photo-1583947215259-38e31be8751f?w=500&auto=format&fit=crop&q=60" }
    ],
    form: {
      modalAddTitle: "إضافة منتج تمويني أو بقالة جديد",
      modalEditTitle: "تعديل بيانات المنتج والعبوة والسعر",
      nameLabel: "اسم المنتج والماركة: *",
      namePlaceholder: "مثال: زيت دوار الشمس 1 لتر، سكر أبيض 1 كيلو، حليب كامل الدسم...",
      unitLabel: "نوع العبوة / الوحدة:",
      stockLabel: "الكمية المتوفرة بالرف:",
      imageLabel: "صورة المنتج أو العبوة",
      imageHelperText: "التقط صورة العبوة بالكاميرا أو اخترها من المعرض أو النماذج",
      descLabel: "الماركة والوزن وتاريخ الصلاحية:",
      descPlaceholder: "مثال: الوزن الصافي 900 غ، إنتاج محلي ممتاز، عبوة محكمة...",
      panelClass: "bg-emerald-50/50 border-emerald-200",
      chipClass: "bg-white hover:bg-emerald-100 text-emerald-800 border-emerald-200",
      optionsLabel: "أحجام العبوات والأوزان (اختياري):",
      optionsSuggestions: ["حجم صغير", "حجم وسط", "حجم عائلي", "500 غ", "1 كيلو", "كرتونة كاملة"],
      optionNamePlaceholder: "مثال: 500 غ، 1 لتر، كرتونة...",
      optionPricePlaceholder: "سعر العبوة (ل.س)",
      additionsLabel: "خيارات أو ملحقات إضافية (اختياري):",
      additionsSuggestions: ["تغليف إضافي", "كيس قماش", "نكهة سادة", "نكهة خاصة"],
      additionNamePlaceholder: "مثال: تغليف إضافي، نكهة أخرى...",
      additionPricePlaceholder: "السعر (+ل.س)"
    },
    customer: {
      sizeModalLabel: "اختر حجم العبوة أو الوزن:",
      additionsModalLabel: "خيارات إضافية (اختياري):",
      itemNoteLabel: "ملاحظاتك لهذا الصنف (اختياري):",
      itemNotePlaceholder: "مثال: نوع أو نكهة معينة، تاريخ صلاحية حديث، أو بديل مناسب عند عدم التوفر...",
      addButtonClass: "bg-emerald-600 hover:bg-emerald-700 text-white",
      optionTriggerClass: "bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-200",
      optionActiveClass: "bg-emerald-50 border-emerald-500 text-emerald-800 shadow-xs",
      additionActiveClass: "bg-emerald-50 border-emerald-300 text-emerald-950",
      additionCheckClass: "bg-emerald-600 border-emerald-600 text-white",
      unitInlineLabel: "عبوة"
    }
  },

  clothes: {
    id: "clothes",
    activityLabel: "ملابس وأزياء وأحذية وإكسسوارات",
    badgeDarkClass: "text-purple-300 bg-purple-500/20 border-purple-500/30",
    stripBgClass: "bg-gradient-to-l from-purple-50 via-white to-fuchsia-50/70 border-purple-200/80",
    stripIconBgClass: "bg-purple-600 text-white",
    stripTitleClass: "text-purple-950",
    stripPillClass: "text-purple-700 bg-white border-purple-200",
    stripText: "موديلات وتشكيلات حديثة • اختر المقاس واللون المناسبين لك قبل الإضافة",
    stripBadge: "مقاسات وألوان متعددة",
    cardBorderClass: "border-purple-200/80 hover:border-purple-300",
    unitPillClass: "text-purple-800 bg-purple-50 border-purple-200/80",
    unitPrefix: "",
    searchPlaceholder: "ابحث عن قميص، بنطال، فستان، جاكيت، حذاء...",
    emptySubtitle: "لا تقلق! يمكنك إرسال صورة الموديل أو وصف المقاس واللون المطلوب لتأمينه لك.",
    customizeButtonLabel: "اختر المقاس",
    addButtonLabel: "إضافة",
    defaultUnit: "قطعة",
    units: ["قطعة", "طقم", "زوج (حذاء)", "فستان", "عبوة", "علبة", "دزينة", "متر"],
    defaultImage: "https://images.unsplash.com/photo-1445205170230-053b83016050?w=500&auto=format&fit=crop&q=60",
    imagePresets: [
      { label: "ملابس وتشكيلة", emoji: "👕", url: "https://images.unsplash.com/photo-1445205170230-053b83016050?w=500&auto=format&fit=crop&q=60" },
      { label: "قميص رجالي", emoji: "👔", url: "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=500&auto=format&fit=crop&q=60" },
      { label: "ملابس نسائية", emoji: "👗", url: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=500&auto=format&fit=crop&q=60" },
      { label: "أحذية رياضية", emoji: "👟", url: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&auto=format&fit=crop&q=60" },
      { label: "حقائب وإكسسوار", emoji: "👜", url: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=500&auto=format&fit=crop&q=60" },
      { label: "ملابس أطفال", emoji: "🧒", url: "https://images.unsplash.com/photo-1522771930-78848d9293e8?w=500&auto=format&fit=crop&q=60" }
    ],
    form: {
      modalAddTitle: "إضافة قطعة ملابس أو موديل جديد",
      modalEditTitle: "تعديل الموديل والمقاسات والألوان والأسعار",
      nameLabel: "اسم القطعة / الموديل: *",
      namePlaceholder: "مثال: قميص قطني رجالي، فستان سهرة، طقم أطفال، حذاء رياضي...",
      unitLabel: "نوع القطعة:",
      stockLabel: "العدد المتوفر بالمخزون:",
      imageLabel: "صورة القطعة أو الموديل",
      imageHelperText: "صوّر القطعة بوضوح لإبراز اللون ونوع القماش للزبائن",
      descLabel: "نوع القماش والقصة والملاحظات:",
      descPlaceholder: "مثال: قطن 100%، مريح للصيف، قصة عصرية، متوفر بعدة ألوان...",
      panelClass: "bg-purple-50/50 border-purple-200",
      chipClass: "bg-white hover:bg-purple-100 text-purple-800 border-purple-200",
      optionsLabel: "المقاسات المتوفرة (اختياري):",
      optionsSuggestions: ["S", "M", "L", "XL", "XXL", "فري سايز", "مقاس أطفال", "38-40", "41-43"],
      optionNamePlaceholder: "مثال: M، XL، 42، فري سايز...",
      optionPricePlaceholder: "سعر المقاس (ل.س)",
      additionsLabel: "الألوان أو التغليف (اختياري):",
      additionsSuggestions: ["أسود", "أبيض", "كحلي", "رمادي", "بيج", "أحمر", "تغليف هدية"],
      additionNamePlaceholder: "مثال: أسود، أبيض، تغليف هدية...",
      additionPricePlaceholder: "السعر الإضافي (0 للمجاني)"
    },
    customer: {
      sizeModalLabel: "اختر المقاس المناسب:",
      additionsModalLabel: "اختر اللون أو الإضافات (اختياري):",
      itemNoteLabel: "ملاحظاتك لهذه القطعة (اختياري):",
      itemNotePlaceholder: "مثال: اللون المفضل، المقاس الدقيق، أو تغليفها كهدية...",
      addButtonClass: "bg-purple-600 hover:bg-purple-700 text-white",
      optionTriggerClass: "bg-purple-50 hover:bg-purple-100 text-purple-700 border-purple-200",
      optionActiveClass: "bg-purple-50 border-purple-500 text-purple-800 shadow-xs",
      additionActiveClass: "bg-purple-50 border-purple-300 text-purple-950",
      additionCheckClass: "bg-purple-600 border-purple-600 text-white",
      unitInlineLabel: "قطعة"
    }
  },

  butcher: {
    id: "butcher",
    activityLabel: "لحوم ودواجن وملاحم طازجة",
    badgeDarkClass: "text-rose-300 bg-rose-500/20 border-rose-500/30",
    stripBgClass: "bg-gradient-to-l from-rose-50 via-white to-rose-50/70 border-rose-200/80",
    stripIconBgClass: "bg-rose-600 text-white",
    stripTitleClass: "text-rose-950",
    stripPillClass: "text-rose-700 bg-white border-rose-200",
    stripText: "طازج يومياً • ذبح حلال • وزن دقيق وتقطيع وتنظيف حسب الطلب",
    stripBadge: "الأسعار موضحة حسب الوزن / الوحدة",
    cardBorderClass: "border-rose-200/80 hover:border-rose-300",
    unitPillClass: "text-rose-700 bg-rose-50 border-rose-200/80",
    unitPrefix: "لكل ",
    searchPlaceholder: "ابحث عن دجاج كامل، شرحات، فخاذ، لحم مفروم، كباب...",
    emptySubtitle: "لا تقلق! اطلب نوع اللحم أو الدجاج والوزن وطريقة التقطيع المطلوبة فوراً.",
    customizeButtonLabel: "تحديد الوزن",
    addButtonLabel: "إضافة",
    defaultUnit: "كيلو",
    units: ["كيلو", "نصف كيلو", "ربع كيلو", "دجاجة كاملة", "طبق (وزن)", "وقية", "صينية", "قطعة", "علبة", "كيس"],
    defaultImage: "https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?w=500&auto=format&fit=crop&q=60",
    imagePresets: [
      { label: "دجاج كامل طازج", emoji: "🍗", url: "https://images.unsplash.com/photo-1587593810167-a84920ea0781?w=500&auto=format&fit=crop&q=60" },
      { label: "شرحات صدر دجاج", emoji: "🥩", url: "https://images.unsplash.com/photo-1604503468506-a8da13d82791?w=500&auto=format&fit=crop&q=60" },
      { label: "لحم أحمر طازج", emoji: "🥩", url: "https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?w=500&auto=format&fit=crop&q=60" },
      { label: "فروج مشوي", emoji: "🍗", url: "https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?w=500&auto=format&fit=crop&q=60" },
      { label: "لحم مفروم وكباب", emoji: "🍖", url: "https://images.unsplash.com/photo-1544025162-d76694265947?w=500&auto=format&fit=crop&q=60" },
      { label: "سمك طازج", emoji: "🐟", url: "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=500&auto=format&fit=crop&q=60" }
    ],
    form: {
      modalAddTitle: "إضافة صنف لحوم أو دواجن جديد",
      modalEditTitle: "تعديل صنف اللحوم والدواجن والأسعار",
      nameLabel: "اسم الصنف (دجاج / لحم / قطعة): *",
      namePlaceholder: "مثال: دجاج كامل طازج، شرحات صدر دجاج، فخاذ، لحم مفروم...",
      unitLabel: "وحدة البيع والوزن:",
      stockLabel: "الكمية / الأوزان المتاحة:",
      imageLabel: "صورة صنف اللحوم أو الدجاج",
      imageHelperText: "التقط صورة للمنتج بالكاميرا أو استورد صورته من المعرض أو اختر نموذجاً",
      descLabel: "تفاصيل الطزاجة والتقطيع:",
      descPlaceholder: "مثال: طازج يومياً، ذبح حلال، منظف ومقطع حسب الطلب...",
      panelClass: "bg-rose-50/50 border-rose-200",
      chipClass: "bg-white hover:bg-rose-100 text-rose-800 border-rose-200",
      optionsLabel: "خيارات الوزن والتقطيع والتنظيف (اختياري):",
      optionsSuggestions: ["ربع كيلو", "نصف كيلو", "كيلو كامل", "كيلو ونصف", "2 كيلو", "منظف ومقطع", "بدون جلد", "مفروم ناعم", "مفروم خشن", "متبل للشوي"],
      optionNamePlaceholder: "مثال: نصف كيلو، منظف ومقطع...",
      optionPricePlaceholder: "سعر الخيار (ل.س)",
      additionsLabel: "خدمات تجهيز وتتبيل إضافية (اختياري):",
      additionsSuggestions: ["تقطيع شاورما", "تقطيع كبسة", "سحب عظم", "تتبيلة جاهزة", "تغليف مفرغ"],
      additionNamePlaceholder: "مثال: تقطيع شاورما، تتبيلة جاهزة...",
      additionPricePlaceholder: "السعر الإضافي (0 للمجاني)"
    },
    customer: {
      sizeModalLabel: "اختر الوزن أو التقطيع:",
      additionsModalLabel: "تجهيز أو إضافات اختيارية:",
      itemNoteLabel: "ملاحظات التجهيز والتقطيع (اختياري):",
      itemNotePlaceholder: "مثال: الدجاج قطعة واحدة أو مقطّع وبدون جلد، واللحم مفروم ناعم أو خشن أو قطعة واحدة...",
      addButtonClass: "bg-rose-600 hover:bg-rose-700 text-white",
      optionTriggerClass: "bg-rose-50 hover:bg-rose-100 text-rose-700 border-rose-200",
      optionActiveClass: "bg-rose-50 border-rose-500 text-rose-800 shadow-xs",
      additionActiveClass: "bg-rose-50 border-rose-300 text-rose-950",
      additionCheckClass: "bg-rose-600 border-rose-600 text-white",
      unitInlineLabel: "كيلو"
    }
  },

  vegetables: {
    id: "vegetables",
    activityLabel: "خضار وفواكه طازجة",
    badgeDarkClass: "text-lime-300 bg-lime-500/20 border-lime-500/30",
    stripBgClass: "bg-gradient-to-l from-lime-50 via-white to-green-50/70 border-lime-200/80",
    stripIconBgClass: "bg-lime-600 text-white",
    stripTitleClass: "text-lime-950",
    stripPillClass: "text-lime-800 bg-white border-lime-200",
    stripText: "قطاف يومي طازج • خضار وفواكه موسمية منتقاة بعناية وبوزن دقيق",
    stripBadge: "السعر بالكيلو / الضمة / الصندوق",
    cardBorderClass: "border-lime-200/80 hover:border-lime-300",
    unitPillClass: "text-lime-800 bg-lime-50 border-lime-200/80",
    unitPrefix: "لكل ",
    searchPlaceholder: "ابحث عن بندورة، خيار، بطاطا، تفاح، موز، ورق عنب...",
    emptySubtitle: "لا تقلق! أرسل قائمة الخضار والفواكه والكمية المطلوبة وسننتقي لك الأفضل.",
    customizeButtonLabel: "تحديد الوزن",
    addButtonLabel: "إضافة",
    defaultUnit: "كيلو",
    units: ["كيلو", "نصف كيلو", "ربع كيلو", "ضمة", "صندوق", "سحارة", "حبة", "كيس"],
    defaultImage: "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=500&auto=format&fit=crop&q=60",
    imagePresets: [
      { label: "خضار مشكلة", emoji: "🥬", url: "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=500&auto=format&fit=crop&q=60" },
      { label: "فواكه موسمية", emoji: "🍎", url: "https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=500&auto=format&fit=crop&q=60" },
      { label: "بندورة طازجة", emoji: "🍅", url: "https://images.unsplash.com/photo-1546470427-e26264be0b11?w=500&auto=format&fit=crop&q=60" },
      { label: "بطاطا وبصل", emoji: "🥔", url: "https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=500&auto=format&fit=crop&q=60" },
      { label: "حمضيات وليمون", emoji: "🍋", url: "https://images.unsplash.com/photo-1582979512210-99b6a53386f9?w=500&auto=format&fit=crop&q=60" },
      { label: "ورقيات خضراء", emoji: "🌿", url: "https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=500&auto=format&fit=crop&q=60" }
    ],
    form: {
      modalAddTitle: "إضافة صنف خضار أو فواكه طازج",
      modalEditTitle: "تعديل صنف الخضار والفواكه والسعر",
      nameLabel: "اسم الصنف (خضار / فاكهة): *",
      namePlaceholder: "مثال: بندورة بلدي، خيار، تفاح أحمر، بطاطا، بقدونس...",
      unitLabel: "وحدة الوزن / البيع:",
      stockLabel: "الكمية المتوفرة:",
      imageLabel: "صورة الخضار أو الفاكهة",
      imageHelperText: "التقط صورة للمنتج لإبراز جودته ونضارته للزبائن",
      descLabel: "المصدر والجودة والقطاف:",
      descPlaceholder: "مثال: قطاف اليوم، بلدي ممتاز، مناسب للسلطة أو الطبخ...",
      panelClass: "bg-lime-50/60 border-lime-200",
      chipClass: "bg-white hover:bg-lime-100 text-lime-900 border-lime-200",
      optionsLabel: "خيارات الوزن والكمية (اختياري):",
      optionsSuggestions: ["ربع كيلو", "نصف كيلو", "1 كيلو", "كيلو ونصف", "2 كيلو", "سحارة صغيرة", "صندوق عائلي", "قطفة أولى"],
      optionNamePlaceholder: "مثال: 1 كيلو، سحارة...",
      optionPricePlaceholder: "سعر الوزن (ل.س)",
      additionsLabel: "خيارات الانتقاء والتغليف (اختياري):",
      additionsSuggestions: ["مغسل ومجهز", "صلب للتخزين", "ناضج للأكل اليوم", "مفرز / مقشر"],
      additionNamePlaceholder: "مثال: ناضج للأكل، مفرز...",
      additionPricePlaceholder: "السعر الإضافي (0 للمجاني)"
    },
    customer: {
      sizeModalLabel: "اختر الوزن أو العبوة:",
      additionsModalLabel: "مواصفات الانتقاء (اختياري):",
      itemNoteLabel: "ملاحظات الانتقاء والحجم (اختياري):",
      itemNotePlaceholder: "مثال: حبات متوسطة، صلبة للتخزين أو ناضجة للأكل اليوم، قاسية أو طرية...",
      addButtonClass: "bg-lime-600 hover:bg-lime-700 text-white",
      optionTriggerClass: "bg-lime-50 hover:bg-lime-100 text-lime-800 border-lime-200",
      optionActiveClass: "bg-lime-50 border-lime-500 text-lime-900 shadow-xs",
      additionActiveClass: "bg-lime-50 border-lime-300 text-lime-950",
      additionCheckClass: "bg-lime-600 border-lime-600 text-white",
      unitInlineLabel: "كيلو"
    }
  },

  sweets: {
    id: "sweets",
    activityLabel: "حلويات شرقية ومعجنات ومخبوزات",
    badgeDarkClass: "text-amber-300 bg-amber-500/20 border-amber-500/30",
    stripBgClass: "bg-gradient-to-l from-amber-50 via-white to-orange-50/60 border-amber-200/80",
    stripIconBgClass: "bg-amber-500 text-white",
    stripTitleClass: "text-amber-950",
    stripPillClass: "text-amber-800 bg-white border-amber-200",
    stripText: "طازجة من الفرن يومياً • حلويات شرقية وكيك ومعجنات بتغليف فاخر",
    stripBadge: "بالكيلو / العلبة / الصينية",
    cardBorderClass: "border-amber-200/80 hover:border-amber-300",
    unitPillClass: "text-amber-800 bg-amber-50 border-amber-200/80",
    unitPrefix: "لكل ",
    searchPlaceholder: "ابحث عن بقلاوة، كنافة، كيك، معمول، فطائر، خبز...",
    emptySubtitle: "لا تقلق! اطلب نوع الحلويات أو الكيك أو المعجنات وسيقوم المحل بتجهيزها لك.",
    customizeButtonLabel: "اختر الحجم",
    addButtonLabel: "إضافة",
    defaultUnit: "كيلو",
    units: ["كيلو", "نصف كيلو", "ربع كيلو", "علبة", "صينية", "قطعة", "قالب", "ربطة", "دزينة"],
    defaultImage: "https://images.unsplash.com/photo-1551024601-bec78aea704b?w=500&auto=format&fit=crop&q=60",
    imagePresets: [
      { label: "حلويات شرقية", emoji: "🥮", url: "https://images.unsplash.com/photo-1519676867240-f03562e64548?w=500&auto=format&fit=crop&q=60" },
      { label: "كيك وتورتة", emoji: "🎂", url: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=500&auto=format&fit=crop&q=60" },
      { label: "دونات وحلويات", emoji: "🍩", url: "https://images.unsplash.com/photo-1551024601-bec78aea704b?w=500&auto=format&fit=crop&q=60" },
      { label: "معجنات ومناقيش", emoji: "🥐", url: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=500&auto=format&fit=crop&q=60" },
      { label: "معمول وكعك", emoji: "🍪", url: "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=500&auto=format&fit=crop&q=60" },
      { label: "قهوة وحلى", emoji: "🍰", url: "https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=500&auto=format&fit=crop&q=60" }
    ],
    form: {
      modalAddTitle: "إضافة صنف حلويات أو معجنات جديد",
      modalEditTitle: "تعديل صنف الحلويات والأوزان والأسعار",
      nameLabel: "اسم الصنف (حلويات / كيك / معجنات): *",
      namePlaceholder: "مثال: بقلاوة بالفستق، كنافة نابلسية، كيك شوكولا، فطائر جبنة...",
      unitLabel: "وحدة البيع (وزن / صينية / قطعة):",
      stockLabel: "الكمية المتوفرة:",
      imageLabel: "صورة الحلويات أو المعجنات",
      imageHelperText: "التقط صورة جذابة للصنف أو اختر نموذجاً جاهزاً",
      descLabel: "المكونات ونوع السمن والحشوة:",
      descPlaceholder: "مثال: سمن عربي، فستق حلبي أصلي، محضرة طازجة اليوم...",
      panelClass: "bg-amber-50/60 border-amber-200",
      chipClass: "bg-white hover:bg-amber-100 text-amber-900 border-amber-200",
      optionsLabel: "الأوزان والصواني والمقاسات (اختياري):",
      optionsSuggestions: ["ربع كيلو", "نصف كيلو", "1 كيلو", "كيلو ونصف", "علبة ضيافة", "صينية صغيرة", "صينية عائلية", "قالب كيك"],
      optionNamePlaceholder: "مثال: نصف كيلو، صينية عائلية...",
      optionPricePlaceholder: "سعر الخيار (ل.س)",
      additionsLabel: "التزيين والتغليف والإضافات (اختياري):",
      additionsSuggestions: ["فستق حلبي إضافي", "قشطة طازجة", "شوكولا إضافية", "تغليف هدية", "كتابة اسم / تهنئة"],
      additionNamePlaceholder: "مثال: تغليف هدية، فستق حلبي...",
      additionPricePlaceholder: "السعر (+ل.س)"
    },
    customer: {
      sizeModalLabel: "اختر الوزن أو حجم الصينية:",
      additionsModalLabel: "تزيين أو تغليف اختياري:",
      itemNoteLabel: "ملاحظات التحضير والتغليف (اختياري):",
      itemNotePlaceholder: "مثال: مقطّع قطع صغيرة، قطر خفيف أو زيادة، أو الكتابة على القالب...",
      addButtonClass: "bg-amber-500 hover:bg-amber-600 text-white",
      optionTriggerClass: "bg-amber-50 hover:bg-amber-100 text-amber-800 border-amber-200",
      optionActiveClass: "bg-amber-50 border-amber-500 text-amber-900 shadow-xs",
      additionActiveClass: "bg-amber-50 border-amber-300 text-amber-950",
      additionCheckClass: "bg-amber-500 border-amber-500 text-white",
      unitInlineLabel: "كيلو"
    }
  },

  pharmacies: {
    id: "pharmacies",
    activityLabel: "صيدليات ورعاية صحية وأدوية",
    badgeDarkClass: "text-teal-300 bg-teal-500/20 border-teal-500/30",
    stripBgClass: "bg-gradient-to-l from-teal-50 via-white to-emerald-50/70 border-teal-200/80",
    stripIconBgClass: "bg-teal-600 text-white",
    stripTitleClass: "text-teal-950",
    stripPillClass: "text-teal-700 bg-white border-teal-200",
    stripText: "أدوية ومستلزمات طبية معتمدة • إمكانية إرسال صورة الوصفة (الراشيتة) بالأسفل",
    stripBadge: "إشراف صيدلاني",
    cardBorderClass: "border-teal-200/80 hover:border-teal-300",
    unitPillClass: "text-teal-800 bg-teal-50 border-teal-200/80",
    unitPrefix: "لكل ",
    searchPlaceholder: "ابحث عن دواء، فيتامين، حليب أطفال، مستلزم طبي...",
    emptySubtitle: "يمكنك تصوير الوصفة الطبية أو كتابة اسم الدواء ليقوم الصيدلاني بتأمينه فوراً.",
    customizeButtonLabel: "اختر التركيز / الحجم",
    addButtonLabel: "إضافة",
    defaultUnit: "علبة",
    units: ["علبة", "شريط", "زجاجة", "أنبوب", "عبوة", "جهاز", "قطعة", "كيس"],
    defaultImage: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=500&auto=format&fit=crop&q=60",
    imagePresets: [
      { label: "أدوية وعبوات", emoji: "💊", url: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=500&auto=format&fit=crop&q=60" },
      { label: "صيدلية ومستلزمات", emoji: "🏥", url: "https://images.unsplash.com/photo-1586015555751-63bb77f4322a?w=500&auto=format&fit=crop&q=60" },
      { label: "فيتامينات ومكملات", emoji: "🧴", url: "https://images.unsplash.com/photo-1550572017-edd951aa8f72?w=500&auto=format&fit=crop&q=60" },
      { label: "عناية طبية", emoji: "🩺", url: "https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=500&auto=format&fit=crop&q=60" }
    ],
    form: {
      modalAddTitle: "إضافة دواء أو مستحضر صيدلاني جديد",
      modalEditTitle: "تعديل الدواء والتركيز والسعر",
      nameLabel: "اسم الدواء / المستحضر: *",
      namePlaceholder: "مثال: باراسيتامول 500 ملغ، فيتامين د3، حليب أطفال رقم 1...",
      unitLabel: "الشكل الصيدلاني / الوحدة:",
      stockLabel: "الكمية المتوفرة:",
      imageLabel: "صورة الدواء أو المستحضر",
      imageHelperText: "صوّر العبوة بوضوح أو اختر صورة مناسبة",
      descLabel: "التركيز والاستخدام وملاحظات الصيدلي:",
      descPlaceholder: "مثال: للكبار فقط / يحتاج وصفة طبية / الاستخدام حسب إرشاد الصيدلي...",
      panelClass: "bg-teal-50/60 border-teal-200",
      chipClass: "bg-white hover:bg-teal-100 text-teal-800 border-teal-200",
      optionsLabel: "الأحجام أو التركيزات (اختياري):",
      optionsSuggestions: ["شريط واحد", "علبة كاملة", "تركيز خفيف", "تركيز قوي", "عبوة أطفال", "حجم كبير"],
      optionNamePlaceholder: "مثال: 500 ملغ، شريط، علبة كبيرة...",
      optionPricePlaceholder: "سعر الخيار (ل.س)",
      additionsLabel: "ملحقات أو ملاحظات طبية (اختياري):",
      additionsSuggestions: ["محقن قياس", "قطارة", "كيس تبريد", "استشارة استخدام"],
      additionNamePlaceholder: "مثال: محقن قياس، كيس تبريد...",
      additionPricePlaceholder: "السعر (0 للمجاني)"
    },
    customer: {
      sizeModalLabel: "اختر الحجم أو التركيز:",
      additionsModalLabel: "ملحقات إضافية (اختياري):",
      itemNoteLabel: "ملاحظاتك للصيدلي (اختياري):",
      itemNotePlaceholder: "مثال: عيار محدد، لكبار السن أو الأطفال، أو قبول البديل المكافئ...",
      addButtonClass: "bg-teal-600 hover:bg-teal-700 text-white",
      optionTriggerClass: "bg-teal-50 hover:bg-teal-100 text-teal-700 border-teal-200",
      optionActiveClass: "bg-teal-50 border-teal-500 text-teal-800 shadow-xs",
      additionActiveClass: "bg-teal-50 border-teal-300 text-teal-950",
      additionCheckClass: "bg-teal-600 border-teal-600 text-white",
      unitInlineLabel: "علبة"
    }
  },

  fuel: {
    id: "fuel",
    activityLabel: "محروقات وغاز ومشتقات نفطية",
    badgeDarkClass: "text-amber-300 bg-amber-500/20 border-amber-500/30",
    stripBgClass: "bg-gradient-to-l from-slate-100 via-white to-amber-50/70 border-slate-300/80",
    stripIconBgClass: "bg-slate-900 text-amber-400",
    stripTitleClass: "text-slate-900",
    stripPillClass: "text-amber-900 bg-amber-50 border-amber-300",
    stripText: "تعبئة وتبديل آمن ومضمون • التوصيل لباب المنزل مع الالتزام بمعايير السلامة",
    stripBadge: "الأسعار بالأسطوانة / اللتر / البيدون",
    cardBorderClass: "border-slate-300/80 hover:border-amber-400",
    unitPillClass: "text-amber-900 bg-amber-50 border-amber-300/80",
    unitPrefix: "لكل ",
    searchPlaceholder: "ابحث عن غاز منزلي، مازوت، بنزين، كاز، منظم...",
    emptySubtitle: "يمكنك إرسال طلبك مباشرة لتبديل الأسطوانة أو تعبئة المحروقات.",
    customizeButtonLabel: "اختر السعة",
    addButtonLabel: "طلب",
    defaultUnit: "أسطوانة",
    units: ["أسطوانة", "لتر", "بيدون", "برميل", "تنكة", "قطعة", "متر"],
    defaultImage: "https://images.unsplash.com/photo-1527018601619-a508a2be00cd?w=500&auto=format&fit=crop&q=60",
    imagePresets: [
      { label: "محروقات وغاز", emoji: "⛽", url: "https://images.unsplash.com/photo-1527018601619-a508a2be00cd?w=500&auto=format&fit=crop&q=60" },
      { label: "نقل وتعبئة", emoji: "🚚", url: "https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?w=500&auto=format&fit=crop&q=60" },
      { label: "تدفئة وطاقة", emoji: "🔥", url: "https://images.unsplash.com/photo-1542332213-31f87348057f?w=500&auto=format&fit=crop&q=60" }
    ],
    form: {
      modalAddTitle: "إضافة صنف محروقات أو غاز جديد",
      modalEditTitle: "تعديل صنف المحروقات والأسعار والسعات",
      nameLabel: "اسم المادة (غاز / مازوت / بنزين): *",
      namePlaceholder: "مثال: أسطوانة غاز منزلي، مازوت تدفئة صافي، بنزين أوكتان...",
      unitLabel: "وحدة القياس / التعبئة:",
      stockLabel: "الكمية / العدد المتاح:",
      imageLabel: "صورة المادة أو الأسطوانة",
      imageHelperText: "التقط صورة أو اختر نموذجاً مناسباً للمحروقات والغاز",
      descLabel: "المواصفات وشروط التبديل والتوصيل:",
      descPlaceholder: "مثال: تبديل أسطوانة فارغة مختومة، توصيل للطابق الأرضي أو مع خدمة الصعود...",
      panelClass: "bg-slate-100/80 border-slate-300",
      chipClass: "bg-white hover:bg-amber-50 text-slate-900 border-slate-300",
      optionsLabel: "السعات والأوزان المتوفرة (اختياري):",
      optionsSuggestions: ["أسطوانة منزلي", "أسطوانة سفري", "10 لتر", "20 لتر", "50 لتر", "برميل كامل"],
      optionNamePlaceholder: "مثال: 20 لتر، أسطوانة منزلي...",
      optionPricePlaceholder: "سعر السعة (ل.س)",
      additionsLabel: "ملحقات أو خدمات إضافية (اختياري):",
      additionsSuggestions: ["توصيل للطوابق العليا", "جلدة أمان", "منظم غاز", "خرطوم غاز"],
      additionNamePlaceholder: "مثال: منظم غاز، جلدة أمان...",
      additionPricePlaceholder: "السعر (+ل.س)"
    },
    customer: {
      sizeModalLabel: "اختر السعة أو الكمية:",
      additionsModalLabel: "ملحقات أو خدمات إضافية:",
      itemNoteLabel: "ملاحظات التعبئة والتوصيل (اختياري):",
      itemNotePlaceholder: "مثال: تبديل أسطوانة فارغة، الطابق الثاني، أو الحاجة لمنظم غاز...",
      addButtonClass: "bg-slate-900 hover:bg-slate-800 text-amber-400",
      optionTriggerClass: "bg-amber-50 hover:bg-amber-100 text-amber-900 border-amber-300",
      optionActiveClass: "bg-amber-50 border-amber-500 text-amber-950 shadow-xs",
      additionActiveClass: "bg-amber-50 border-amber-300 text-amber-950",
      additionCheckClass: "bg-amber-600 border-amber-600 text-white",
      unitInlineLabel: "أسطوانة"
    }
  },

  doctors: {
    id: "doctors",
    activityLabel: "عيادات وأطباء واستشارات صحية",
    badgeDarkClass: "text-cyan-300 bg-cyan-500/20 border-cyan-500/30",
    stripBgClass: "bg-gradient-to-l from-cyan-50 via-white to-sky-50/70 border-cyan-200/80",
    stripIconBgClass: "bg-cyan-600 text-white",
    stripTitleClass: "text-cyan-950",
    stripPillClass: "text-cyan-700 bg-white border-cyan-200",
    stripText: "استشارات وحجوزات طبية • يمكن التواصل المباشر أو حجز المعاينة بسهولة",
    stripBadge: "خدمات واستشارات طبية",
    cardBorderClass: "border-cyan-200/80 hover:border-cyan-300",
    unitPillClass: "text-cyan-800 bg-cyan-50 border-cyan-200/80",
    unitPrefix: "",
    searchPlaceholder: "ابحث عن كشفية، استشارة، تحليل، خدمة طبية...",
    emptySubtitle: "يمكنك التواصل مباشرة مع العيادة للاستفسار عن المواعيد والاختصاص.",
    customizeButtonLabel: "اختر نوع الخدمة",
    addButtonLabel: "حجز",
    defaultUnit: "كشفية",
    units: ["كشفية", "استشارة", "جلسة", "فحص", "تحليل", "زيارة منزلية", "خدمة"],
    defaultImage: "https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=500&auto=format&fit=crop&q=60",
    imagePresets: [
      { label: "عيادة طبية", emoji: "🩺", url: "https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=500&auto=format&fit=crop&q=60" },
      { label: "استشارة وفحص", emoji: "🏥", url: "https://images.unsplash.com/photo-1538108149393-fbbd81895907?w=500&auto=format&fit=crop&q=60" },
      { label: "مختبر وتحاليل", emoji: "🔬", url: "https://images.unsplash.com/photo-1579154204601-01588f351e67?w=500&auto=format&fit=crop&q=60" }
    ],
    form: {
      modalAddTitle: "إضافة خدمة أو كشفية طبية جديدة",
      modalEditTitle: "تعديل الخدمة الطبية والرسوم",
      nameLabel: "اسم الخدمة أو الكشفية: *",
      namePlaceholder: "مثال: كشفية أطفال، استشارة هاتفية، جلسة علاج، تحليل شامل...",
      unitLabel: "نوع الخدمة:",
      stockLabel: "عدد المواعيد المتاحة يومياً:",
      imageLabel: "صورة العيادة أو الخدمة",
      imageHelperText: "اختر صورة مناسبة للخدمة الطبية أو العيادة",
      descLabel: "تفاصيل الخدمة وأوقات التوافر:",
      descPlaceholder: "مثال: يشمل الفحص السريري ومتابعة الحالة خلال أسبوع...",
      panelClass: "bg-cyan-50/60 border-cyan-200",
      chipClass: "bg-white hover:bg-cyan-100 text-cyan-800 border-cyan-200",
      optionsLabel: "خيارات الكشفية أو المعاينة (اختياري):",
      optionsSuggestions: ["كشفية عيادة", "استشارة سريعة", "معاينة منزلية", "فحص ومتابعة"],
      optionNamePlaceholder: "مثال: كشفية عيادة، معاينة منزلية...",
      optionPricePlaceholder: "رسوم الخدمة (ل.س)",
      additionsLabel: "إجراءات أو فحوصات إضافية (اختياري):",
      additionsSuggestions: ["فحص ضغط وسكر", "تخطيط قلب", "تقرير طبي"],
      additionNamePlaceholder: "مثال: فحص ضغط، تقرير طبي...",
      additionPricePlaceholder: "الرسوم الإضافية (+ل.س)"
    },
    customer: {
      sizeModalLabel: "اختر نوع المعاينة أو الخدمة:",
      additionsModalLabel: "فحوصات إضافية (اختياري):",
      itemNoteLabel: "ملاحظاتك للعيادة (اختياري):",
      itemNotePlaceholder: "مثال: الوقت المناسب، عمر المريض، أو وصف مختصر للحالة...",
      addButtonClass: "bg-cyan-600 hover:bg-cyan-700 text-white",
      optionTriggerClass: "bg-cyan-50 hover:bg-cyan-100 text-cyan-700 border-cyan-200",
      optionActiveClass: "bg-cyan-50 border-cyan-500 text-cyan-800 shadow-xs",
      additionActiveClass: "bg-cyan-50 border-cyan-300 text-cyan-950",
      additionCheckClass: "bg-cyan-600 border-cyan-600 text-white",
      unitInlineLabel: "كشفية"
    }
  },

  crafts: {
    id: "crafts",
    activityLabel: "مهن وحرف وصيانة منزلية",
    badgeDarkClass: "text-blue-300 bg-blue-500/20 border-blue-500/30",
    stripBgClass: "bg-gradient-to-l from-blue-50 via-white to-slate-50 border-blue-200/80",
    stripIconBgClass: "bg-blue-600 text-white",
    stripTitleClass: "text-blue-950",
    stripPillClass: "text-blue-700 bg-white border-blue-200",
    stripText: "أعمال صيانة وحرف بإتقان • كشف وفحص وتنفيذ داخل المنزل أو الورشة",
    stripBadge: "خدمات وأعمال مهنية",
    cardBorderClass: "border-blue-200/80 hover:border-blue-300",
    unitPillClass: "text-blue-800 bg-blue-50 border-blue-200/80",
    unitPrefix: "",
    searchPlaceholder: "ابحث عن خدمة صيانة، تركيب، كشف عطل، قطعة غيار...",
    emptySubtitle: "يمكنك إرسال وصف العطل أو صورة للمكان وسيتواصل معك الفني فوراً.",
    customizeButtonLabel: "تفاصيل الخدمة",
    addButtonLabel: "طلب خدمة",
    defaultUnit: "خدمة",
    units: ["خدمة", "ساعة عمل", "نقطة / وصلة", "متر", "قطعة غيار", "كشفية", "مشروع"],
    defaultImage: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=500&auto=format&fit=crop&q=60",
    imagePresets: [
      { label: "أعمال صيانة", emoji: "🔧", url: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=500&auto=format&fit=crop&q=60" },
      { label: "كهرباء وإضاءة", emoji: "💡", url: "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=500&auto=format&fit=crop&q=60" },
      { label: "سباكة وتمديدات", emoji: "🚰", url: "https://images.unsplash.com/photo-1585704032915-c3400ca199e7?w=500&auto=format&fit=crop&q=60" },
      { label: "نجارة وديكور", emoji: "🪚", url: "https://images.unsplash.com/photo-1504148455328-c376907d081c?w=500&auto=format&fit=crop&q=60" }
    ],
    form: {
      modalAddTitle: "إضافة خدمة مهنية أو صيانة جديدة",
      modalEditTitle: "تعديل تفاصيل الخدمة المهنية والسعر",
      nameLabel: "اسم الخدمة أو العمل: *",
      namePlaceholder: "مثال: كشف عطل كهرباء، تركيب سخان، إصلاح تسريب، صيانة مكيف...",
      unitLabel: "طريقة التسعير:",
      stockLabel: "الطلبات المتاحة يومياً:",
      imageLabel: "صورة الخدمة أو العمل",
      imageHelperText: "صوّر نموذجاً من أعمالك أو اختر صورة مناسبة لمهنتك",
      descLabel: "تفاصيل العمل وما يشمله السعر:",
      descPlaceholder: "مثال: الأجور تشمل الفحص والإصلاح اليدوي (قطع الغيار إن وجدت تُحسب منفصلة)...",
      panelClass: "bg-blue-50/60 border-blue-200",
      chipClass: "bg-white hover:bg-blue-100 text-blue-800 border-blue-200",
      optionsLabel: "مستوى الخدمة أو نوع العمل (اختياري):",
      optionsSuggestions: ["كشف وفحص", "إصلاح بسيط", "تركيب جديد", "صيانة شاملة", "طوارئ مستعجلة"],
      optionNamePlaceholder: "مثال: كشف وفحص، تركيب جديد...",
      optionPricePlaceholder: "أجرة الخدمة (ل.س)",
      additionsLabel: "إضافات أو مواد مساعدة (اختياري):",
      additionsSuggestions: ["خدمة طوارئ مسائية", "قطع غيار أساسية", "كفالة عمل شهر"],
      additionNamePlaceholder: "مثال: خدمة طوارئ، كفالة عمل...",
      additionPricePlaceholder: "التكلفة الإضافية (+ل.س)"
    },
    customer: {
      sizeModalLabel: "اختر نوع الخدمة المطلوبة:",
      additionsModalLabel: "إضافات أو خدمات مساعدة:",
      itemNoteLabel: "تفاصيل العطل أو العمل (اختياري):",
      itemNotePlaceholder: "مثال: وصف مكان العطل، نوع الجهاز، أو الوقت الأنسب للزيارة...",
      addButtonClass: "bg-blue-600 hover:bg-blue-700 text-white",
      optionTriggerClass: "bg-blue-50 hover:bg-blue-100 text-blue-700 border-blue-200",
      optionActiveClass: "bg-blue-50 border-blue-500 text-blue-800 shadow-xs",
      additionActiveClass: "bg-blue-50 border-blue-300 text-blue-950",
      additionCheckClass: "bg-blue-600 border-blue-600 text-white",
      unitInlineLabel: "خدمة"
    }
  },

  drivers: {
    id: "drivers",
    activityLabel: "سائقين وتكاسي وخدمات توصيل ونقل",
    badgeDarkClass: "text-amber-300 bg-amber-500/20 border-amber-500/30",
    stripBgClass: "bg-gradient-to-l from-amber-50 via-white to-slate-50 border-amber-200/80",
    stripIconBgClass: "bg-amber-500 text-slate-950",
    stripTitleClass: "text-slate-900",
    stripPillClass: "text-amber-800 bg-white border-amber-200",
    stripText: "مشاوير سريعة وآمنة • نقل ركاب وأغراض وطلبات داخل وخارج البلدة",
    stripBadge: "تسعير حسب المشوار",
    cardBorderClass: "border-amber-200/80 hover:border-amber-300",
    unitPillClass: "text-amber-900 bg-amber-50 border-amber-200/80",
    unitPrefix: "",
    searchPlaceholder: "ابحث عن مشوار، خط سير، نقل أغراض، تكسي...",
    emptySubtitle: "يمكنك التواصل المباشر مع السائق أو حجز مشوارك بالوجهة المطلوبة.",
    customizeButtonLabel: "تفاصيل المشوار",
    addButtonLabel: "حجز",
    defaultUnit: "مشوار",
    units: ["مشوار", "ساعة", "ذهاب وعودة", "يوم كامل", "حمولة", "نقل طلب"],
    defaultImage: "https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?w=500&auto=format&fit=crop&q=60",
    imagePresets: [
      { label: "تكسي ومشاوير", emoji: "🚕", url: "https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?w=500&auto=format&fit=crop&q=60" },
      { label: "نقل بضائع", emoji: "🚚", url: "https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?w=500&auto=format&fit=crop&q=60" },
      { label: "توصيل سريع", emoji: "🛵", url: "https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=500&auto=format&fit=crop&q=60" }
    ],
    form: {
      modalAddTitle: "إضافة خدمة نقل أو مشوار جديد",
      modalEditTitle: "تعديل خط السير والتعرفة",
      nameLabel: "اسم المشوار أو الخدمة: *",
      namePlaceholder: "مثال: مشوار داخل البلدة، توصيل طلبات، نقل أغراض منزلية...",
      unitLabel: "وحدة التعرفة:",
      stockLabel: "الرحلات المتاحة:",
      imageLabel: "صورة المركبة أو الخدمة",
      imageHelperText: "اختر صورة واضحة للمركبة أو نوع خدمة النقل",
      descLabel: "خط السير والمميزات:",
      descPlaceholder: "مثال: سيارة مكيفة، توصيل سريع، إمكانية الانتظار، نقل عائلات...",
      panelClass: "bg-amber-50/60 border-amber-200",
      chipClass: "bg-white hover:bg-amber-100 text-amber-900 border-amber-200",
      optionsLabel: "خيارات المسار أو الحمولة (اختياري):",
      optionsSuggestions: ["داخل البلدة", "ذهاب وعودة", "خارج البلدة", "نقل أغراض", "انتظار ساعة"],
      optionNamePlaceholder: "مثال: داخل البلدة، ذهاب وعودة...",
      optionPricePlaceholder: "التعرفة (ل.س)",
      additionsLabel: "خدمات إضافية للرحلة (اختياري):",
      additionsSuggestions: ["تشغيل تكييف", "مساعدة في التحميل", "توصيل ليلي"],
      additionNamePlaceholder: "مثال: مساعدة تحميل، انتظار...",
      additionPricePlaceholder: "السعر (+ل.س)"
    },
    customer: {
      sizeModalLabel: "اختر نوع المشوار:",
      additionsModalLabel: "خدمات إضافية (اختياري):",
      itemNoteLabel: "تفاصيل المشوار أو الحمولة (اختياري):",
      itemNotePlaceholder: "مثال: عدد الركاب، نقطة الانطلاق والوصول، أو وقت التحرك المطلوب...",
      addButtonClass: "bg-amber-500 hover:bg-amber-600 text-slate-950",
      optionTriggerClass: "bg-amber-50 hover:bg-amber-100 text-amber-900 border-amber-200",
      optionActiveClass: "bg-amber-50 border-amber-500 text-amber-950 shadow-xs",
      additionActiveClass: "bg-amber-50 border-amber-300 text-amber-950",
      additionCheckClass: "bg-amber-500 border-amber-500 text-white",
      unitInlineLabel: "مشوار"
    }
  },

  electronics: {
    id: "electronics",
    activityLabel: "هواتف وإلكترونيات ومستلزمات تقنية",
    badgeDarkClass: "text-indigo-300 bg-indigo-500/20 border-indigo-500/30",
    stripBgClass: "bg-gradient-to-l from-indigo-50 via-white to-slate-50 border-indigo-200/80",
    stripIconBgClass: "bg-indigo-600 text-white",
    stripTitleClass: "text-indigo-950",
    stripPillClass: "text-indigo-700 bg-white border-indigo-200",
    stripText: "أجهزة وإكسسوارات أصلية • مواصفات دقيقة وضمان جودة مع توصيل آمن",
    stripBadge: "السعة والمواصفات واضحة",
    cardBorderClass: "border-indigo-200/80 hover:border-indigo-300",
    unitPillClass: "text-indigo-800 bg-indigo-50 border-indigo-200/80",
    unitPrefix: "",
    searchPlaceholder: "ابحث عن هاتف، شاحن، سماعات، كابل، صيانة...",
    emptySubtitle: "لا تقلق! أرسل اسم الجهاز أو الإكسسوار المطلوب وسنقوم بتوفيره لك.",
    customizeButtonLabel: "اختر المواصفة",
    addButtonLabel: "إضافة",
    defaultUnit: "قطعة",
    units: ["قطعة", "جهاز", "طقم", "علبة", "كابل", "خدمة"],
    defaultImage: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500&auto=format&fit=crop&q=60",
    imagePresets: [
      { label: "هواتف ذكية", emoji: "📱", url: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500&auto=format&fit=crop&q=60" },
      { label: "سماعات وصوت", emoji: "🎧", url: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&auto=format&fit=crop&q=60" },
      { label: "إكسسوارات وشواحن", emoji: "🔌", url: "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=500&auto=format&fit=crop&q=60" }
    ],
    form: {
      modalAddTitle: "إضافة جهاز أو إكسسوار تقني جديد",
      modalEditTitle: "تعديل الجهاز والمواصفات والسعر",
      nameLabel: "اسم الجهاز أو الإكسسوار: *",
      namePlaceholder: "مثال: شاحن سريع 65 واط، سماعة بلوتوث، غلاف حماية...",
      unitLabel: "نوع الوحدة:",
      stockLabel: "الكمية المتوفرة:",
      imageLabel: "صورة الجهاز أو الإكسسوار",
      imageHelperText: "التقط صورة واضحة للمنتج وعلبته الأصلية",
      descLabel: "المواصفات الفنية والكفالة:",
      descPlaceholder: "مثال: أصلي مكفول، متوافق مع تايب سي، شحن فائق السرعة...",
      panelClass: "bg-indigo-50/50 border-indigo-200",
      chipClass: "bg-white hover:bg-indigo-100 text-indigo-800 border-indigo-200",
      optionsLabel: "السعات أو الإصدارات (اختياري):",
      optionsSuggestions: ["64GB", "128GB", "256GB", "نسخة أصلية", "مع كفالة"],
      optionNamePlaceholder: "مثال: 128GB، أصلي...",
      optionPricePlaceholder: "سعر الإصدار (ل.س)",
      additionsLabel: "إضافات أو ملحقات (اختياري):",
      additionsSuggestions: ["أسود", "أبيض", "لصاقة حماية", "غلاف سيليكون"],
      additionNamePlaceholder: "مثال: لصاقة حماية، أسود...",
      additionPricePlaceholder: "السعر (0 للمجاني)"
    },
    customer: {
      sizeModalLabel: "اختر السعة أو الإصدار:",
      additionsModalLabel: "اختر اللون أو الملحقات:",
      itemNoteLabel: "ملاحظاتك للمواصفات (اختياري):",
      itemNotePlaceholder: "مثال: نوع المدخل (تايب سي)، اللون المطلوب، أو موديل جهازك...",
      addButtonClass: "bg-indigo-600 hover:bg-indigo-700 text-white",
      optionTriggerClass: "bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border-indigo-200",
      optionActiveClass: "bg-indigo-50 border-indigo-500 text-indigo-800 shadow-xs",
      additionActiveClass: "bg-indigo-50 border-indigo-300 text-indigo-950",
      additionCheckClass: "bg-indigo-600 border-indigo-600 text-white",
      unitInlineLabel: "قطعة"
    }
  },

  beauty: {
    id: "beauty",
    activityLabel: "تجميل وعطور وعناية شخصية",
    badgeDarkClass: "text-pink-300 bg-pink-500/20 border-pink-500/30",
    stripBgClass: "bg-gradient-to-l from-pink-50 via-white to-rose-50/60 border-pink-200/80",
    stripIconBgClass: "bg-pink-600 text-white",
    stripTitleClass: "text-pink-950",
    stripPillClass: "text-pink-700 bg-white border-pink-200",
    stripText: "منتجات عناية وعطور وتجميل مختارة • تغليف أنيق وأحجام متعددة",
    stripBadge: "أحجام وروائح متعددة",
    cardBorderClass: "border-pink-200/80 hover:border-pink-300",
    unitPillClass: "text-pink-800 bg-pink-50 border-pink-200/80",
    unitPrefix: "لكل ",
    searchPlaceholder: "ابحث عن عطر، كريم، شامبو، مستحضر تجميل...",
    emptySubtitle: "لا تقلق! يمكنك إرسال اسم المنتج أو العطر المطلوب لتأمينه لك.",
    customizeButtonLabel: "اختر الحجم",
    addButtonLabel: "إضافة",
    defaultUnit: "عبوة",
    units: ["عبوة", "زجاجة", "قطعة", "علبة", "مجموعة", "طقم"],
    defaultImage: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=500&auto=format&fit=crop&q=60",
    imagePresets: [
      { label: "عطور فاخرة", emoji: "🌸", url: "https://images.unsplash.com/photo-1541643600914-78b084683601?w=500&auto=format&fit=crop&q=60" },
      { label: "مستحضرات تجميل", emoji: "💄", url: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=500&auto=format&fit=crop&q=60" },
      { label: "عناية بالبشرة", emoji: "🧴", url: "https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=500&auto=format&fit=crop&q=60" }
    ],
    form: {
      modalAddTitle: "إضافة منتج عطور أو عناية وتجميل جديد",
      modalEditTitle: "تعديل المنتج والأحجام والأسعار",
      nameLabel: "اسم المنتج أو العطر: *",
      namePlaceholder: "مثال: عطر رجالي 100 مل، كريم مرطب، شامبو للشعر الجاف...",
      unitLabel: "نوع العبوة:",
      stockLabel: "الكمية المتوفرة:",
      imageLabel: "صورة المنتج أو العطر",
      imageHelperText: "التقط صورة أنيقة للعبوة لإبراز الماركة والحجم",
      descLabel: "المواصفات والمكونات والرائحة:",
      descPlaceholder: "مثال: مناسب لجميع أنواع البشرة، ثبات عالي، أصلي 100%...",
      panelClass: "bg-pink-50/50 border-pink-200",
      chipClass: "bg-white hover:bg-pink-100 text-pink-800 border-pink-200",
      optionsLabel: "الأحجام أو السعات (اختياري):",
      optionsSuggestions: ["30 مل", "50 مل", "100 مل", "عبوة صغيرة", "مجموعة كاملة"],
      optionNamePlaceholder: "مثال: 50 مل، 100 مل...",
      optionPricePlaceholder: "سعر الحجم (ل.س)",
      additionsLabel: "الدرجات أو التغليف (اختياري):",
      additionsSuggestions: ["تغليف هدية فاخر", "كيس هدايا", "عينة تجربة"],
      additionNamePlaceholder: "مثال: تغليف هدية، درجة لون...",
      additionPricePlaceholder: "السعر (0 للمجاني)"
    },
    customer: {
      sizeModalLabel: "اختر الحجم أو السعة:",
      additionsModalLabel: "التغليف أو الخيارات الإضافية:",
      itemNoteLabel: "ملاحظاتك للمنتج (اختياري):",
      itemNotePlaceholder: "مثال: درجة اللون، نوع البشرة، أو طلب تغليف هدية...",
      addButtonClass: "bg-pink-600 hover:bg-pink-700 text-white",
      optionTriggerClass: "bg-pink-50 hover:bg-pink-100 text-pink-700 border-pink-200",
      optionActiveClass: "bg-pink-50 border-pink-500 text-pink-800 shadow-xs",
      additionActiveClass: "bg-pink-50 border-pink-300 text-pink-950",
      additionCheckClass: "bg-pink-600 border-pink-600 text-white",
      unitInlineLabel: "عبوة"
    }
  },

  general: {
    id: "general",
    activityLabel: "متجر محلي معتمد",
    badgeDarkClass: "text-orange-300 bg-orange-500/20 border-orange-500/30",
    stripBgClass: "bg-gradient-to-l from-slate-50 via-white to-orange-50/40 border-slate-200/80",
    stripIconBgClass: "bg-slate-900 text-white",
    stripTitleClass: "text-slate-900",
    stripPillClass: "text-slate-700 bg-white border-slate-200",
    stripText: "منتجات مختارة بعناية • توصيل سريع وموثوق لباب منزلك",
    stripBadge: "تشكيلة متنوعة",
    cardBorderClass: "border-slate-200/80 hover:border-slate-300",
    unitPillClass: "text-slate-700 bg-slate-100 border-slate-200/80",
    unitPrefix: "",
    searchPlaceholder: "ابحث عن صنف أو منتج داخل هذا المتجر...",
    emptySubtitle: "لا تقلق! يمكنك إرسال طلبك الخاص وسيقوم المتجر بتأمينه لك فوراً.",
    customizeButtonLabel: "تخصيص",
    addButtonLabel: "إضافة",
    defaultUnit: "قطعة",
    units: ["قطعة", "علبة", "عبوة", "كيس", "طقم", "كيلو", "نصف كيلو", "لتر", "متر", "خدمة"],
    defaultImage: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=500&auto=format&fit=crop&q=60",
    imagePresets: [
      { label: "منتجات متجر", emoji: "🛍️", url: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=500&auto=format&fit=crop&q=60" },
      { label: "أغذية ومشروبات", emoji: "🥤", url: "https://images.unsplash.com/photo-1551024709-8f23befc6f87?w=500&auto=format&fit=crop&q=60" },
      { label: "ملابس وأزياء", emoji: "👕", url: "https://images.unsplash.com/photo-1445205170230-053b83016050?w=500&auto=format&fit=crop&q=60" },
      { label: "حلويات ومعجنات", emoji: "🍰", url: "https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=500&auto=format&fit=crop&q=60" }
    ],
    form: {
      modalAddTitle: "إضافة صنف أو منتج جديد للمتجر",
      modalEditTitle: "تعديل بيانات الصنف والأسعار",
      nameLabel: "اسم الصنف أو المنتج: *",
      namePlaceholder: "اكتب اسم المنتج بوضوح...",
      unitLabel: "الوحدة:",
      stockLabel: "عدد المنتجات / المخزون:",
      imageLabel: "صورة المنتج أو الصنف",
      imageHelperText: "التقط صورة للمنتج بالكاميرا أو استورد صورته من المعرض أو اختر نموذجاً",
      descLabel: "الوصف والتفاصيل:",
      descPlaceholder: "اكتب وصفاً أو تفاصيل الصنف ومميزاته لزبائنك...",
      panelClass: "bg-slate-50 border-slate-200",
      chipClass: "bg-white hover:bg-slate-100 text-slate-800 border-slate-200",
      optionsLabel: "الأحجام والخيارات المتوفرة (اختياري):",
      optionsSuggestions: ["صغير", "وسط", "كبير"],
      optionNamePlaceholder: "اسم الخيار أو الحجم...",
      optionPricePlaceholder: "سعر الخيار (ل.س)",
      additionsLabel: "خيارات وإضافات أخرى (اختياري):",
      additionsSuggestions: ["تغليف هدية", "إضافة خاصة"],
      additionNamePlaceholder: "اسم الإضافة أو الخيار...",
      additionPricePlaceholder: "السعر (+ل.س)"
    },
    customer: {
      sizeModalLabel: "اختر الحجم أو الخيار:",
      additionsModalLabel: "إضافات اختيارية:",
      itemNoteLabel: "ملاحظاتك لهذا الصنف (اختياري):",
      itemNotePlaceholder: "مثال: اكتب أي تفاصيل أو مواصفات خاصة تريدها لهذا الصنف...",
      addButtonClass: "bg-orange-500 hover:bg-orange-600 text-white",
      optionTriggerClass: "bg-orange-50 hover:bg-orange-100 text-orange-700 border-orange-200",
      optionActiveClass: "bg-orange-50 border-orange-500 text-orange-700 shadow-xs",
      additionActiveClass: "bg-orange-50 border-orange-300 text-orange-950",
      additionCheckClass: "bg-orange-500 border-orange-500 text-white",
      unitInlineLabel: "قطعة"
    }
  }
};

function matchesAny(text: string, keywords: string[]): boolean {
  return keywords.some((kw) => text.includes(kw));
}

/**
 * Resolves the tailored formatting profile for any store, profession, or service
 * by inspecting its category first, then its Arabic/English name.
 */
export function resolveStoreProfileId(
  category?: string | null,
  name?: string | null,
  isService?: boolean
): StoreProfileId {
  const cat = (category || "").trim().toLowerCase();
  const n = (name || "").trim().toLowerCase();

  // Exact known category IDs take priority
  if (cat === "butcher" || cat === "meat" || cat === "poultry" || cat === "chicken" || cat === "fish") return "butcher";
  if (cat === "clothes" || cat === "clothing" || cat === "fashion" || cat === "shoes") return "clothes";
  if (cat === "supermarkets" || cat === "supermarket" || cat === "grocery") return "supermarkets";
  if (cat === "restaurants" || cat === "restaurant" || cat === "food" || cat === "fastfood") return "restaurants";
  if (cat === "vegetables" || cat === "fruits" || cat === "produce") return "vegetables";
  if (cat === "sweets" || cat === "bakery" || cat === "desserts") return "sweets";
  if (cat === "pharmacies" || cat === "pharmacy" || cat === "medical") return "pharmacies";
  if (cat === "fuel" || cat === "gas" || cat === "energy") return "fuel";
  if (cat === "doctors" || cat === "doctor" || cat === "clinic") return "doctors";
  if (cat === "crafts" || cat === "craft" || cat === "maintenance" || cat === "services") return "crafts";
  if (cat === "drivers" || cat === "driver" || cat === "taxi" || cat === "delivery") return "drivers";
  if (cat === "electronics" || cat === "phones" || cat === "tech") return "electronics";
  if (cat === "beauty" || cat === "cosmetics" || cat === "perfume" || cat === "salon") return "beauty";

  const combined = `${cat} ${n}`;

  // Name/keyword inference (handles Arabic store names even when assigned a generic category)
  if (matchesAny(combined, ["لحوم", "لحم", "ملحم", "جزار", "دجاج", "فروج", "دواجن", "أسماك", "اسماك", "سمك", "مسمك"])) {
    return "butcher";
  }
  if (matchesAny(combined, ["ألبسة", "البسة", "ملابس", "أزياء", "ازياء", "بوتيك", "أحذية", "احذية", "شنط", "حجابات", "بيجام", "لانجري", "خياط"])) {
    return "clothes";
  }
  if (matchesAny(combined, ["صيدلي", "صيدلية", "دواء", "أدوية", "ادوية", "مستودع دواء"])) {
    return "pharmacies";
  }
  if (matchesAny(combined, ["دكتور", "طبيب", "عيادة", "مختبر", "أسنان", "اسنان", "مركز طبي", "مستوصف"])) {
    return "doctors";
  }
  if (matchesAny(combined, ["محروقات", "غاز", "مازوت", "بنزين", "كاز", "وقود", "محطة وقود"])) {
    return "fuel";
  }
  if (matchesAny(combined, ["خضار", "خضروات", "فواكه", "فاكهة", "بقالة خضار"])) {
    return "vegetables";
  }
  if (matchesAny(combined, ["حلويات", "بقلاوة", "كنافة", "كيك", "مخبز", "فرن", "معجنات", "مناقيش", "كاتو"])) {
    return "sweets";
  }
  if (matchesAny(combined, ["سوبرماركت", "سوبر ماركت", "ميني ماركت", "بقالة", "تموين", "غذائية", "ماركت", "سمانة"])) {
    return "supermarkets";
  }
  if (matchesAny(combined, ["مطعم", "شاورما", "بيتزا", "برغر", "بروستد", "فلافل", "مشاوي", "مأكولات", "سندويش", "وجبات", "كافتيريا", "كافيه"])) {
    return "restaurants";
  }
  if (matchesAny(combined, ["سائق", "تكسي", "تاكسي", "سوزوكي", "فان", "نقل", "توصيل ركاب", "أجرة", "اجرة"])) {
    return "drivers";
  }
  if (matchesAny(combined, ["نجار", "نجارة", "سباك", "سباكة", "كهربا", "صيانة", "ديكور", "ورشة", "جبس", "تصليح", "فني", "تكييف", "حداد", "ألمنيوم", "المنيوم", "دهان", "مهن"])) {
    return "crafts";
  }
  if (matchesAny(combined, ["هاتف", "هواتف", "موبايل", "جوال", "إلكترونيات", "الكترونيات", "كمبيوتر", "لابتوب", "شواحن", "تقنية"])) {
    return "electronics";
  }
  if (matchesAny(combined, ["تجميل", "عطور", "عطر", "مكياج", "كوزمتيك", "عناية", "حلاق", "صالون", "كوافير"])) {
    return "beauty";
  }

  if (isService) return "crafts";

  return "general";
}

export function getStoreProfile(
  category?: string | null,
  name?: string | null,
  isService?: boolean
): StoreProfile {
  return STORE_PROFILES[resolveStoreProfileId(category, name, isService)];
}
