import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Link, NavLink, useLocation } from "react-router-dom";
import { api } from "../api/client";
import { useLocale, isRtlLocale, intlLocale, pick } from "../context/LocaleContext.jsx";
import { getAllServicesForLocale } from "../data/treatments";

const COPY = {
  he: {
    heading: "תיאום טיפול",
    subtitle: "3 צעדים קצרים להזמנה מושלמת.",
    stepLabels: ["פרטים אישיים", "בחירת זמן", "תשלום"],
    contactTitle: "ספרו לנו למי לקבוע",
    nameLabel: "שם מלא",
    phoneLabel: "טלפון",
    emailLabel: "אימייל",
    marketingLabel: "רוצים לשמוע על הטבות? סמנו כאן.",
    contactHint: "נשתמש בפרטים רק כדי לאשר את ההזמנה.",
    calendarTitle: "בחרו תאריך ושעה",
    serviceLabel: "בחרו טיפול",
    dateLabel: "תאריך",
    slotsLabel: "שעות זמינות",
    noSlots: "אין שעות פנויות ביום הנבחר. נסו תאריך אחר.",
    paymentTitle: "תשלום מאובטח",
    paymentDesc: "התשלום מתבצע בטופס המאובטח של Hyp. בסיום התשלום תועברו לאישור ההזמנה.",
    securePaymentNote: "פרטי הכרטיס מוזנים ישירות אצל Hyp ואינם עוברים דרכנו.",
    addOnsTitle: "תוספות",
    addOnsHint: "בחרו תוספות בתשלום נוסף.",
    addOnsNone: "אין תוספות זמינות לחבילה זו.",
    participantsLabel: "מספר משתתפות",
    participantsHint: (min, max) => `מינימום ${min}, מקסימום ${max}`,
    perParticipant: "למשתתפת",
    fewer: "פחות",
    more: "יותר",
    totalLabel: "סה״כ לתשלום",
    next: "הבא",
    back: "חזרה",
    retryPayment: "נסו שוב",
    loadingPayment: "טוען טופס תשלום מאובטח…",
    paymentFrameTitle: "טופס תשלום מאובטח",
    error: "אירעה תקלה, נסו שוב.",
    slotTaken: "השעה שבחרתם נתפסה בינתיים. בחרו שעה אחרת.",
    termsPrefix: "קראתי ואני מאשר/ת את ",
    termsLink: "התקנון ומדיניות הביטולים",
    privacyLink: "מדיניות הפרטיות",
    termsJoin: " ואת ",
    unavailable: "הטיפול שנבחר אינו זמין כרגע.",
    selectedSlot: "בחירה",
    reservedSlots: "תורים תפוסים",
    backToSite: "חזרה לאתר",
    validations: {
      contact: "אנא מלאו שם, טלפון ואימייל.",
      schedule: "בחרו טיפול, תאריך ושעה פנויה.",
      terms: "יש לאשר את התקנון ומדיניות הביטולים.",
      serviceUnavailable: "כדי להשלים הזמנה יש לבחור טיפול זמין מהמערכת.",
    },
  },
  en: {
    heading: "Book Your Experience",
    subtitle: "Three simple steps to lock your spot.",
    stepLabels: ["Contact", "Schedule", "Payment"],
    contactTitle: "Who should we book for?",
    nameLabel: "Full name",
    phoneLabel: "Phone number",
    emailLabel: "Email",
    marketingLabel: "Keep me posted about offers and rituals",
    contactHint: "We only use this info to confirm your booking.",
    calendarTitle: "Choose a date & time",
    serviceLabel: "Select treatment",
    dateLabel: "Date",
    slotsLabel: "Available times",
    noSlots: "No slots available for that day. Try another date.",
    paymentTitle: "Secure payment",
    paymentDesc: "You'll pay in Hyp's secure payment form, then see your booking confirmation.",
    securePaymentNote: "Your card details are entered directly with Hyp and never pass through our site.",
    addOnsTitle: "Add-ons",
    addOnsHint: "Choose optional add-ons for an additional fee.",
    addOnsNone: "No add-ons available for this package.",
    participantsLabel: "Number of participants",
    participantsHint: (min, max) => `Minimum ${min}, maximum ${max}`,
    perParticipant: "per participant",
    fewer: "Fewer",
    more: "More",
    totalLabel: "Total due",
    next: "Next",
    back: "Back",
    retryPayment: "Try again",
    loadingPayment: "Loading secure payment form…",
    paymentFrameTitle: "Secure payment form",
    error: "Something went wrong. Please try again.",
    slotTaken: "That time was just taken. Please pick another slot.",
    termsPrefix: "I have read and accept the ",
    termsLink: "terms and cancellation policy",
    privacyLink: "privacy policy",
    termsJoin: " and the ",
    unavailable: "The selected treatment is not available right now.",
    selectedSlot: "Selected slot",
    reservedSlots: "Reserved slots",
    backToSite: "Back to site",
    validations: {
      contact: "Name, phone, and email are required.",
      schedule: "Pick a treatment, date, and open slot.",
      terms: "Please accept the terms and cancellation policy.",
      serviceUnavailable: "Bookings require a live service connection. Try again soon.",
    },
  },
  ar: {
    heading: "احجز تجربتك",
    subtitle: "3 خطوات قصيرة لحجز مثالي.",
    stepLabels: ["البيانات الشخصية", "اختيار الموعد", "الدفع"],
    contactTitle: "لمن نحجز؟",
    nameLabel: "الاسم الكامل",
    phoneLabel: "رقم الهاتف",
    emailLabel: "البريد الإلكتروني",
    marketingLabel: "أرغب في تلقي العروض والمستجدات",
    contactHint: "نستخدم هذه البيانات فقط لتأكيد الحجز.",
    calendarTitle: "اختر التاريخ والساعة",
    serviceLabel: "اختر العلاج",
    dateLabel: "التاريخ",
    slotsLabel: "الساعات المتاحة",
    noSlots: "لا توجد ساعات متاحة في هذا اليوم. جرّب تاريخًا آخر.",
    paymentTitle: "دفع آمن",
    paymentDesc: "يتم الدفع عبر نموذج الدفع الآمن من Hyp، وبعد إتمامه ستنتقل إلى تأكيد الحجز.",
    securePaymentNote: "تُدخل بيانات البطاقة مباشرة لدى Hyp ولا تمر عبر موقعنا.",
    addOnsTitle: "إضافات",
    addOnsHint: "اختر إضافات مقابل رسوم إضافية.",
    addOnsNone: "لا توجد إضافات متاحة لهذه الباقة.",
    participantsLabel: "عدد المشاركات",
    participantsHint: (min, max) => `الحد الأدنى ${min}، الحد الأقصى ${max}`,
    perParticipant: "للمشاركة",
    fewer: "أقل",
    more: "أكثر",
    totalLabel: "المجموع للدفع",
    next: "التالي",
    back: "رجوع",
    retryPayment: "حاول مرة أخرى",
    loadingPayment: "جارٍ تحميل نموذج الدفع الآمن…",
    paymentFrameTitle: "نموذج دفع آمن",
    error: "حدث خطأ، يرجى المحاولة مرة أخرى.",
    slotTaken: "الموعد الذي اخترته حُجز للتو. يرجى اختيار موعد آخر.",
    termsPrefix: "قرأت وأوافق على ",
    termsLink: "الشروط وسياسة الإلغاء",
    privacyLink: "سياسة الخصوصية",
    termsJoin: " و",
    unavailable: "العلاج الذي اخترته غير متاح حاليًا.",
    selectedSlot: "اختيارك",
    reservedSlots: "مواعيد محجوزة",
    backToSite: "العودة إلى الموقع",
    validations: {
      contact: "يرجى إدخال الاسم والهاتف والبريد الإلكتروني.",
      schedule: "اختر العلاج والتاريخ وساعة متاحة.",
      terms: "يجب الموافقة على الشروط وسياسة الإلغاء.",
      serviceUnavailable: "لإتمام الحجز يجب اختيار علاج متاح في النظام.",
    },
  },
  ru: {
    heading: "Бронирование",
    subtitle: "Три простых шага до идеального бронирования.",
    stepLabels: ["Контакты", "Время", "Оплата"],
    contactTitle: "На кого оформить бронь?",
    nameLabel: "Полное имя",
    phoneLabel: "Телефон",
    emailLabel: "Эл. почта",
    marketingLabel: "Хочу получать новости и специальные предложения",
    contactHint: "Мы используем эти данные только для подтверждения брони.",
    calendarTitle: "Выберите дату и время",
    serviceLabel: "Выберите процедуру",
    dateLabel: "Дата",
    slotsLabel: "Свободное время",
    noSlots: "На этот день свободного времени нет. Попробуйте другую дату.",
    paymentTitle: "Безопасная оплата",
    paymentDesc: "Оплата проходит в защищённой форме Hyp, после чего вы увидите подтверждение брони.",
    securePaymentNote: "Данные карты вводятся напрямую в Hyp и не проходят через наш сайт.",
    addOnsTitle: "Дополнения",
    addOnsHint: "Выберите дополнительные услуги за отдельную плату.",
    addOnsNone: "Для этого пакета нет дополнений.",
    participantsLabel: "Количество участниц",
    participantsHint: (min, max) => `Минимум ${min}, максимум ${max}`,
    perParticipant: "за участницу",
    fewer: "Меньше",
    more: "Больше",
    totalLabel: "Итого к оплате",
    next: "Далее",
    back: "Назад",
    retryPayment: "Попробовать снова",
    loadingPayment: "Загрузка защищённой формы оплаты…",
    paymentFrameTitle: "Защищённая форма оплаты",
    error: "Что-то пошло не так. Попробуйте ещё раз.",
    slotTaken: "Это время только что заняли. Выберите другое.",
    termsPrefix: "Я прочитал(а) и принимаю ",
    termsLink: "условия и политику отмены",
    privacyLink: "политику конфиденциальности",
    termsJoin: " и ",
    unavailable: "Выбранная процедура сейчас недоступна.",
    selectedSlot: "Ваш выбор",
    reservedSlots: "Занятое время",
    backToSite: "Вернуться на сайт",
    validations: {
      contact: "Укажите имя, телефон и эл. почту.",
      schedule: "Выберите процедуру, дату и свободное время.",
      terms: "Необходимо принять условия и политику отмены.",
      serviceUnavailable: "Для бронирования выберите доступную процедуру.",
    },
  },
};

const sectionMotion = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5, ease: "easeOut" },
};

// Calendar date as the customer sees it (toISOString would shift to UTC and land on the previous day in Israel).
const toLocalISO = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const todayISO = () => toLocalISO(new Date());

const formatCurrency = (amount, currency = "ILS", locale = "en") => {
  try {
    return new Intl.NumberFormat(intlLocale(locale), {
      style: "currency",
      currency,
      currencyDisplay: "symbol",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `${currency} ${amount}`;
  }
};

const buildDateWindow = (locale) => {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  return Array.from({ length: 14 }).map((_, index) => {
    const current = new Date(start);
    current.setDate(current.getDate() + index);
    return {
      iso: toLocalISO(current),
      weekday: current.toLocaleDateString(intlLocale(locale), { weekday: "short" }),
      label: current.toLocaleDateString(intlLocale(locale), { month: "short", day: "numeric" }),
    };
  });
};
const formatDateForDisplay = (iso, locale) => {
  const [y, m, d] = iso.split("-").map(Number);
  const dateObj = new Date(y, m - 1, d);
  return dateObj.toLocaleDateString(intlLocale(locale), {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
};

const isMongoId = (value) => /^[a-f\d]{24}$/i.test(String(value));

// Old links (ads, messages, the previous home page) that used slugs from the starter catalog.
const LEGACY_SLUGS = { "bff-moments": "bff-group" };
const normalizeTitle = (value = "") =>
  value
    .normalize("NFKD")
    .replace(/[^\w\s]/g, "")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, " ");

export default function BookingPage() {
  const { locale } = useLocale();
  const copy = pick(COPY, locale);
  const isRtl = isRtlLocale(locale);
  const location = useLocation();
  const locationServiceSlug = location.state?.serviceSlug;
  const locationServiceId = location.state?.serviceId;
  const queryParams = useMemo(() => new URLSearchParams(location.search), [location.search]);
  const queryServiceSlug = queryParams.get("serviceSlug");
  const queryServiceId = queryParams.get("serviceId");
  const requestedServiceSlug = locationServiceSlug || queryServiceSlug || "";
  const initialServiceSlug = LEGACY_SLUGS[requestedServiceSlug] || requestedServiceSlug;
  const legacyServiceId = locationServiceId || queryServiceId || "";
  const lockService = Boolean(initialServiceSlug || legacyServiceId); // only lock when a service was preselected
  const [preselectError, setPreselectError] = useState(false);

  const [step, setStep] = useState(1);
  const [contact, setContact] = useState({ customerName: "", phone: "", email: "", marketingOptIn: false });

  const [services, setServices] = useState([]);
  const [servicesError, setServicesError] = useState("");
  const [servicesLoading, setServicesLoading] = useState(true);

  const [serviceSlug, setServiceSlug] = useState(initialServiceSlug);
  const [date, setDate] = useState(todayISO());
  const [slots, setSlots] = useState([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [slotsError, setSlotsError] = useState("");
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [reservedSlots, setReservedSlots] = useState([]);
  const [selectedAddOnIds, setSelectedAddOnIds] = useState([]);
  const [participants, setParticipants] = useState(0);

  const [submitState, setSubmitState] = useState({ status: "idle", message: "" });
  const [paymentUrl, setPaymentUrl] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const checkoutStartedRef = useRef(false);
  const [formError, setFormError] = useState("");

  useEffect(() => {
    if (!initialServiceSlug) return;
    setServiceSlug(initialServiceSlug);
  }, [initialServiceSlug]);

  useEffect(() => {
    setSelectedAddOnIds([]);
    setParticipants(0); // back to the new service's minimum
  }, [serviceSlug]);

  useEffect(() => {
    let alive = true;
    setServicesLoading(true);
    api
      .listServices()
      .then((data) => {
        if (!alive) return;
        setServices(data);
      })
      .catch(() => {
        if (!alive) return;
        setServicesError(copy.error);
      })
      .finally(() => {
        if (alive) setServicesLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [copy.error]);

  const catalogServices = useMemo(() => getAllServicesForLocale(locale), [locale]);

  const slugByTitle = useMemo(() => {
    const map = {};
    catalogServices.forEach((svc) => {
      const slug = svc.slug || svc.serviceId || svc.id || svc._id || svc.title;
      if (!slug) return;
      const titles = [
        svc.title,
        svc.translations?.en?.title,
        svc.translations?.he?.title,
      ];
      titles.forEach((title) => {
        const key = normalizeTitle(title);
        if (key) {
          map[key] = slug;
        }
      });
    });
    return map;
  }, [catalogServices]);

  const servicesBySlug = useMemo(() => {
    const map = {};
    services.forEach((svc) => {
      const candidates = [
        svc.slug,
        slugByTitle[normalizeTitle(svc.title)],
        slugByTitle[normalizeTitle(svc.translations?.en?.title)],
        slugByTitle[normalizeTitle(svc.translations?.he?.title)],
      ].filter(Boolean);
      const resolvedSlug = candidates.find(Boolean);
      if (resolvedSlug) {
        map[resolvedSlug] = svc;
      }
    });
    return map;
  }, [services, slugByTitle]);

  const servicesById = useMemo(() => {
    const map = {};
    services.forEach((svc) => {
      if (svc._id) {
        map[String(svc._id)] = svc;
      }
    });
    return map;
  }, [services]);

  const serviceOptions = useMemo(() => {
    // The database is the source of truth: every active service, in the admin's order, with its
    // live names and prices. The starter catalog file is outdated, so it is used only when the
    // services could not be loaded at all.
    if (servicesLoading) return [];
    if (!servicesError) {
      return services
        .filter((svc) => svc.isActive !== false && svc.slug)
        .sort(
          (a, b) =>
            (Number(a.sortOrder) || 0) - (Number(b.sortOrder) || 0) ||
            String(a.title || "").localeCompare(String(b.title || ""))
        )
        .map((svc) => ({
          slug: svc.slug,
          title: svc.translations?.[locale]?.title || svc.translations?.en?.title || svc.title,
          durationMin: svc.durationMin,
          priceDisplay:
            svc.translations?.[locale]?.priceDisplay ||
            svc.priceDisplay ||
            (svc.priceAmount ? formatCurrency(svc.priceAmount, svc.priceCurrency, locale) : ""),
        }));
    }
    const fromCatalog = catalogServices
        .map((svc) => {
          const slug = svc.slug || svc.serviceId || svc._id || svc.id || svc.title;
          if (!slug) return null;
          return {
            slug,
            title: svc.title,
            durationMin: svc.durationMin,
            priceDisplay:
              svc.priceDisplay ||
              (svc.priceAmount ? formatCurrency(svc.priceAmount, svc.priceCurrency, locale) : ""),
          };
        })
        .filter(Boolean);
    // Services created in the admin panel that aren't in the static catalog file.
    const known = new Set(fromCatalog.map((opt) => opt.slug));
    const fromAdmin = Object.entries(servicesBySlug)
      .filter(([slug, svc]) => !known.has(slug) && svc.isActive !== false)
      .map(([slug, svc]) => ({
        slug,
        title: svc.translations?.[locale]?.title || svc.title,
        durationMin: svc.durationMin,
        priceDisplay:
          svc.translations?.[locale]?.priceDisplay ||
          svc.priceDisplay ||
          (svc.priceAmount ? formatCurrency(svc.priceAmount, svc.priceCurrency, locale) : ""),
      }));
    return [...fromCatalog, ...fromAdmin];
  }, [catalogServices, servicesBySlug, locale, services, servicesLoading, servicesError]);

  const selectedCatalogService = useMemo(() => serviceOptions.find((svc) => svc.slug === serviceSlug) || null, [serviceOptions, serviceSlug]);

  const selectedServiceDoc = serviceSlug ? servicesBySlug[serviceSlug] : null;
  const availableAddOns = useMemo(
    () => (Array.isArray(selectedServiceDoc?.addOns) ? selectedServiceDoc.addOns : []),
    [selectedServiceDoc]
  );
  const selectedAddOns = useMemo(
    () => availableAddOns.filter((addOn) => selectedAddOnIds.includes(String(addOn._id))),
    [availableAddOns, selectedAddOnIds]
  );
  const addOnsTotal = useMemo(
    () => selectedAddOns.reduce((sum, addOn) => sum + Number(addOn.priceAmount || 0), 0),
    [selectedAddOns]
  );
  const basePriceAmount = Number(selectedServiceDoc?.priceAmount || selectedCatalogService?.priceAmount || 0);
  const priceCurrency = selectedServiceDoc?.priceCurrency || selectedCatalogService?.priceCurrency || "ILS";
  // Per-participant packages (minParticipants > 0): price × participants. Mirrors backend/utils/participants.js.
  const perParticipant = Number(selectedServiceDoc?.minParticipants) > 0;
  const minParticipants = perParticipant ? Math.max(1, Number(selectedServiceDoc.minParticipants)) : 1;
  const maxParticipants = perParticipant
    ? Math.max(minParticipants, Math.min(20, Number(selectedServiceDoc.maxParticipants) || 20))
    : 1;
  const participantCount = perParticipant ? Math.min(maxParticipants, Math.max(minParticipants, participants || minParticipants)) : 1;
  const totalPrice = basePriceAmount * participantCount + addOnsTotal;
  const serviceIdForApi = selectedServiceDoc?._id;
  const serviceHasLiveId = Boolean(serviceIdForApi && isMongoId(serviceIdForApi));

  // A selection that isn't offered (e.g. a slug from the old catalog) falls back to the default below.
  useEffect(() => {
    if (lockService || servicesLoading || !serviceSlug || !serviceOptions.length) return;
    if (!serviceOptions.some((opt) => opt.slug === serviceSlug)) setServiceSlug("");
  }, [lockService, servicesLoading, serviceSlug, serviceOptions]);

  useEffect(() => {
    if (serviceSlug) return;
    if (initialServiceSlug) {
      setServiceSlug(initialServiceSlug);
      return;
    }
    if (legacyServiceId) {
      const legacyDoc = servicesById[legacyServiceId];
      const resolvedSlug = legacyDoc?.slug || slugByTitle[normalizeTitle(legacyDoc?.title)] || legacyServiceId;
      if (resolvedSlug) {
        setServiceSlug(resolvedSlug);
        return;
      }
    }
    if (serviceOptions.length) {
      setServiceSlug(serviceOptions[0].slug);
    }
  }, [serviceSlug, legacyServiceId, servicesById, slugByTitle, serviceOptions, initialServiceSlug]);

  useEffect(() => {
    if (!lockService || servicesLoading) return;
    setPreselectError(false);
    if (!serviceSlug) return;
    if (!servicesBySlug[serviceSlug] && selectedCatalogService) {
      const normalized = normalizeTitle(selectedCatalogService.title);
      const fallbackSlug = slugByTitle[normalized];
      if (fallbackSlug && servicesBySlug[fallbackSlug]) {
        setServiceSlug(fallbackSlug);
        return;
      }
      setPreselectError(true);
    }
  }, [lockService, servicesLoading, serviceSlug, servicesBySlug, selectedCatalogService, slugByTitle]);

  useEffect(() => {
    if (!serviceSlug) return;
    if (servicesBySlug[serviceSlug]) return;
    const fallbackDoc = servicesById[serviceSlug];
    if (fallbackDoc?.slug) {
      setServiceSlug(fallbackDoc.slug);
    }
  }, [serviceSlug, servicesBySlug, servicesById]);
  useEffect(() => {
    if (!serviceSlug || !date) return;
    if (!serviceHasLiveId) {
      setSlotsLoading(false);
      setSlotsError("");
      setSlots([]);
      setReservedSlots([]);
      setSelectedSlot(null);
      return;
    }
    let alive = true;
    setSlotsLoading(true);
    setSlotsError("");
    api
      .getAvailability(serviceIdForApi, date)
      .then((data) => {
        if (!alive) return;
        setSlots(data?.slots || []);
        setReservedSlots(data?.reserved || []);
        setSelectedSlot(null);
      })
      .catch(() => {
        if (!alive) return;
        setSlotsError(copy.error);
        setSlots([]);
        setReservedSlots([]);
      })
      .finally(() => {
        if (alive) setSlotsLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [serviceSlug, serviceHasLiveId, serviceIdForApi, date, copy.error]);
  const dateOptions = useMemo(() => buildDateWindow(locale), [locale]);

  useEffect(() => {
    if (!dateOptions.length) return;
    if (!dateOptions.some((option) => option.iso === date)) {
      setDate(dateOptions[0].iso);
    }
  }, [dateOptions, date]);

  const handleNext = () => {
    setFormError("");
    setSubmitState({ status: "idle", message: "" });
    if (step === 1) {
      if (!contact.customerName.trim() || !contact.phone.trim() || !contact.email.trim()) {
        setFormError(copy.validations.contact);
        return;
      }
      setStep(2);
    } else if (step === 2) {
      if (preselectError || !selectedCatalogService || !selectedSlot || !date) {
        setFormError(copy.validations.schedule);
        return;
      }
      if (!serviceHasLiveId) {
        setFormError(copy.validations.serviceUnavailable);
        return;
      }
      if (!acceptedTerms) {
        setFormError(copy.validations.terms);
        return;
      }
      setStep(3);
    }
  };

  const startPayment = async () => {
    checkoutStartedRef.current = true;
    if (!selectedCatalogService || !selectedSlot || !serviceHasLiveId || !selectedServiceDoc) {
      setFormError(copy.validations.serviceUnavailable);
      return;
    }
    try {
      setSubmitState({ status: "loading", message: "" });
      const checkout = await api.startCheckout({
        serviceId: selectedServiceDoc._id,
        addOnIds: selectedAddOnIds,
        customerName: contact.customerName.trim(),
        customerEmail: contact.email.trim(),
        phone: contact.phone.trim(),
        marketingOptIn: contact.marketingOptIn,
        startUtc: selectedSlot.startUtc,
        lang: locale,
        ...(perParticipant ? { participants: participantCount } : {}),
      });
      // Hyp's card form is embedded below; on success it loads /booking/payment-return,
      // which lifts itself out of the iframe to show the confirmation.
      if (import.meta.env.DEV) {
        // Chrome blocks a public frame (Hyp) from redirecting to localhost, so local testing uses a full-page redirect.
        window.location.assign(checkout.paymentUrl);
        return;
      }
      setPaymentUrl(checkout.paymentUrl);
      setSubmitState({ status: "idle", message: "" });
    } catch (err) {
      const message = err?.status === 409 ? copy.slotTaken : err?.payload?.error || copy.error;
      setSubmitState({ status: "error", message });
    }
  };

  // Open Hyp's card form as soon as the customer reaches the payment step.
  useEffect(() => {
    if (step === 3 && !paymentUrl && !checkoutStartedRef.current) {
      startPayment();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, paymentUrl]);

  const renderStep = () => {
    if (step === 1) {
      return (
        <div className="space-y-6">
          <h2 className="text-2xl font-semibold text-white">{copy.contactTitle}</h2>
          <p className="text-sm text-white/70">{copy.contactHint}</p>
          <label className="block text-sm">
            {copy.nameLabel}
            <input
              type="text"
              value={contact.customerName}
              onChange={(e) => setContact((prev) => ({ ...prev, customerName: e.target.value }))}
              className="mt-1 w-full rounded-lg border border-white/15 bg-white/10 px-3 py-2 text-white placeholder-white/40"
              placeholder="John Doe"
            />
          </label>
          <label className="block text-sm">
            {copy.phoneLabel}
            <input
              type="tel"
              value={contact.phone}
              onChange={(e) => setContact((prev) => ({ ...prev, phone: e.target.value }))}
              className="mt-1 w-full rounded-lg border border-white/15 bg-white/10 px-3 py-2 text-white placeholder-white/40"
              placeholder="+972 50-000-0000"
            />
          </label>
          <label className="block text-sm">
            {copy.emailLabel}
            <input
              type="email"
              value={contact.email}
              onChange={(e) => setContact((prev) => ({ ...prev, email: e.target.value }))}
              className="mt-1 w-full rounded-lg border border-white/15 bg-white/10 px-3 py-2 text-white placeholder-white/40"
              placeholder="you@example.com"
            />
          </label>
          <label
            className={`flex items-start gap-3 rounded-xl border border-white/10 bg-white/5 p-3 text-sm text-white/80 ${
              isRtl ? "flex-row-reverse text-right" : ""
            }`}
          >
            <input
              type="checkbox"
              checked={contact.marketingOptIn}
              onChange={(e) => setContact((prev) => ({ ...prev, marketingOptIn: e.target.checked }))}
              className="mt-1 h-4 w-4 rounded border-white/40 bg-transparent"
            />
            <span>{copy.marketingLabel}</span>
          </label>
        </div>
      );
    }

    if (step === 2) {
      return (
        <div className="space-y-6">
          <h2 className="text-2xl font-semibold text-white">{copy.calendarTitle}</h2>
          {servicesLoading ? (
            <p className="text-sm text-white/70">Loading…</p>
          ) : (
            <>
              {servicesError ? <p className="text-sm text-red-400">{servicesError}</p> : null}
              {lockService ? (
                <div className="rounded-xl border border-white/15 bg-white/5 p-3 text-sm">
                  <p className="text-white/60">{copy.serviceLabel}</p>
                  {preselectError ? (
                    <p className="text-red-300">
                      {copy.unavailable}
                    </p>
                  ) : (
                    <p className="text-lg font-semibold text-white">
                      {selectedCatalogService?.title || initialServiceSlug || ""}
                      {selectedCatalogService?.durationMin ? ` · ${formatDuration(selectedCatalogService.durationMin, locale)}` : ""}
                      {selectedCatalogService?.priceDisplay ? ` · ${selectedCatalogService.priceDisplay}` : ""}
                    </p>
                  )}
                </div>
              ) : (
                <label className="block text-sm">
                  {copy.serviceLabel}
                  <select
                    className="mt-1 w-full rounded-lg border border-white/15 bg-white/10 px-3 py-2 text-white"
                    value={serviceSlug}
                    onChange={(e) => setServiceSlug(e.target.value)}
                  >
                    {serviceOptions.map((service) => (
                      <option key={service.slug} value={service.slug}>
                        {service.title}
                        {service.durationMin ? ` · ${formatDuration(service.durationMin, locale)}` : ""}
                        {service.priceDisplay ? ` · ${service.priceDisplay}` : ""}
                      </option>
                    ))}
                  </select>
                </label>
              )}

              {perParticipant ? (
                <div className="flex items-center justify-between gap-4 rounded-xl border border-white/15 bg-white/5 p-4">
                  <div>
                    <p className="text-sm font-semibold text-white">{copy.participantsLabel}</p>
                    <p className="mt-1 text-xs text-white/60">
                      {formatCurrency(basePriceAmount, priceCurrency, locale)} {copy.perParticipant} · {copy.participantsHint(minParticipants, maxParticipants)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3" dir="ltr">
                    <button
                      type="button"
                      onClick={() => setParticipants(participantCount - 1)}
                      disabled={participantCount <= minParticipants}
                      aria-label={copy.fewer}
                      className="h-9 w-9 rounded-full border border-white/30 text-lg text-white hover:border-white disabled:opacity-30"
                    >
                      −
                    </button>
                    <span className="w-6 text-center text-lg font-semibold text-white" aria-live="polite">{participantCount}</span>
                    <button
                      type="button"
                      onClick={() => setParticipants(participantCount + 1)}
                      disabled={participantCount >= maxParticipants}
                      aria-label={copy.more}
                      className="h-9 w-9 rounded-full border border-white/30 text-lg text-white hover:border-white disabled:opacity-30"
                    >
                      +
                    </button>
                  </div>
                </div>
              ) : null}

              <div className="rounded-xl border border-white/15 bg-white/5 p-4">
                <p className="text-sm font-semibold text-white">{copy.addOnsTitle}</p>
                <p className="mt-1 text-xs text-white/60">{copy.addOnsHint}</p>
                {availableAddOns.length ? (
                  <div className="mt-4 space-y-2">
                    {availableAddOns.map((addOn) => {
                      const addOnId = String(addOn._id);
                      const isSelected = selectedAddOnIds.includes(addOnId);
                      return (
                        <label
                          key={addOnId}
                          className="flex items-center justify-between gap-3 rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-sm text-white/80"
                        >
                          <div className="flex items-center gap-3">
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() =>
                                setSelectedAddOnIds((prev) =>
                                  prev.includes(addOnId) ? prev.filter((id) => id !== addOnId) : [...prev, addOnId]
                                )
                              }
                              className="h-4 w-4 rounded border-white/40 bg-transparent"
                            />
                            <span>
                              {addOn.title}
                              {addOn.durationMin ? ` · ${formatDuration(addOn.durationMin, locale)}` : ""}
                            </span>
                          </div>
                          {addOn.description ? (
                            <span className="text-[11px] text-white/50">{addOn.description}</span>
                          ) : null}
                          <span className="text-xs uppercase tracking-[0.25em] text-white/60">
                            {formatCurrency(addOn.priceAmount, priceCurrency, locale)}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                ) : (
                  <p className="mt-3 text-xs text-white/40">{copy.addOnsNone}</p>
                )}
              </div>

              <div className="flex items-center justify-between rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm">
                <span className="text-white/70">{copy.totalLabel}</span>
                <span className="font-semibold text-white">{formatCurrency(totalPrice, priceCurrency, locale)}</span>
              </div>

              <div>
                <p className="text-sm">{copy.dateLabel}</p>
                <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {dateOptions.map((option) => {
                    const isSelected = option.iso === date;
                    return (
                      <button
                        type="button"
                        key={option.iso}
                        onClick={() => setDate(option.iso)}
                        className={`rounded-xl border px-3 py-3 text-left ${
                          isSelected
                            ? "border-white bg-white text-black"
                            : "border-white/20 bg-white/5 text-white hover:border-white/60"
                        }`}
                      >
                        <span
                          className={`block text-xs uppercase tracking-[0.3em] ${isSelected ? "text-black/60" : "text-white/60"}`}
                        >
                          {option.weekday}
                        </span>
                        <span className="text-lg font-semibold">{option.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-sm">{copy.slotsLabel}</p>
                {slotsLoading ? (
                  <p className="mt-2 text-sm text-white/70">Loading…</p>
                ) : slotsError ? (
                  <p className="mt-2 text-sm text-red-400">{slotsError}</p>
                ) : slots.length === 0 ? (
                  <p className="mt-2 text-sm text-white/70">{copy.noSlots}</p>
                ) : (
                  <div className="mt-3 grid grid-cols-2 gap-2 md:grid-cols-3">
                    {slots.map((slot) => (
                      <button
                        type="button"
                        key={slot.startUtc}
                        onClick={() => setSelectedSlot(slot)}
                        className={`rounded-lg border px-3 py-2 text-sm ${
                          selectedSlot?.startUtc === slot.startUtc
                            ? "border-white bg-white text-black"
                            : "border-white/20 bg-white/5 text-white hover:border-white/60"
                        }`}
                      >
                        {slot.label}
                      </button>
                    ))}
                  </div>
                )}
                {selectedSlot ? (
                  <div className="mt-4 rounded-2xl border border-emerald-200/40 bg-emerald-500/10 px-4 py-3 text-sm text-white">
                    <p className="text-xs uppercase tracking-[0.3em] text-emerald-200">
                      {copy.selectedSlot}
                    </p>
                    <p className="mt-1 font-semibold">
                      {formatDateForDisplay(date, locale)} · {selectedSlot.label}
                    </p>
                  </div>
                ) : null}
                {reservedSlots.length ? (
                  <div className="mt-5">
                    <p className="text-xs uppercase tracking-[0.3em] text-white/50">
                      {copy.reservedSlots}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {reservedSlots.map((slot) => (
                        <span
                          key={slot.startUtc}
                          className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs text-white/70"
                        >
                          {slot.label}
                        </span>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>
            </>
          )}
        </div>
      );
    }

    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-semibold text-white">{copy.paymentTitle}</h2>
        <p className="text-mid text-white/70">{copy.paymentDesc}</p>

        <div className="rounded-2xl border border-white/15 bg-white/5 p-4 text-sm text-white/80">
          <p className="text-mid uppercase tracking-[0.3em] text-white/50">
            {selectedCatalogService?.title || selectedServiceDoc?.title || ""}
          </p>
          {perParticipant ? (
            <div className="mt-3 flex items-center justify-between text-xs text-white/60">
              <span>
                {copy.participantsLabel}: {participantCount}
              </span>
              <span dir="ltr">
                {participantCount} × {formatCurrency(basePriceAmount, priceCurrency, locale)}
              </span>
            </div>
          ) : null}
          {selectedAddOns.length ? (
            <div className="mt-3 space-y-1 text-xs text-white/60">
              {selectedAddOns.map((addOn) => (
                <div key={addOn._id} className="flex items-center justify-between">
                  <span>
                    {addOn.title}
                    {addOn.durationMin ? ` · ${formatDuration(addOn.durationMin, locale)}` : ""}
                    {addOn.description ? ` — ${addOn.description}` : ""}
                  </span>
                  <span>{formatCurrency(addOn.priceAmount, priceCurrency, locale)}</span>
                </div>
              ))}
            </div>
          ) : null}
          <div className="mt-3 flex items-center justify-between text-sm font-semibold text-white">
            <span>{copy.totalLabel}</span>
            <span>{formatCurrency(totalPrice, priceCurrency, locale)}</span>
          </div>
        </div>

        <div className="rounded-2xl border border-emerald-200/30 bg-emerald-500/10 p-4 text-sm text-emerald-100">
          {copy.securePaymentNote}
        </div>

        {paymentUrl ? (
          <iframe
            src={paymentUrl}
            title={copy.paymentFrameTitle}
            allow="payment"
            allowpaymentrequest="true"
            className="h-[560px] w-full rounded-2xl border border-white/10 bg-white"
          />
        ) : submitState.status === "error" ? (
          <button
            type="button"
            onClick={startPayment}
            className="w-full rounded-lg bg-white px-4 py-2 text-black transition hover:bg-white/80"
          >
            {copy.retryPayment}
          </button>
        ) : (
          <div className="flex h-[560px] w-full items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-sm text-white/60">
            {copy.loadingPayment}
          </div>
        )}
      </div>
    );
  };

  const stepIndicator = (
    <div className="flex gap-3 text-xs uppercase tracking-[0.3em] text-white/40" dir={isRtl ? "rtl" : "ltr"}>
      {copy.stepLabels.map((label, index) => {
        const current = index + 1;
        const active = step === current;
        const done = step > current;
        return (
          <div
            key={label}
            className={`flex items-center gap-2 ${active ? "text-white" : done ? "text-white/70" : ""}`}
          >
            <span
              className={`flex h-6 w-6 items-center justify-center rounded-full border ${
                active ? "border-white bg-white text-black" : done ? "border-white/50" : "border-white/20"
              }`}
            >
              {current}
            </span>
            <span>{label}</span>
          </div>
        );
      })}
    </div>
  );

  return (
    <motion.section
      {...sectionMotion}
      className="min-h-[100dvh] bg-gradient-to-b from-black via-black to-[#050505] px-6 py-20 text-white"
      dir={isRtl ? "rtl" : "ltr"}
    >
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-10">
        <div>
          <p className="text-xs uppercase tracking-[0.4em] text-white/50">{copy.subtitle}</p>
          <h1 className="mt-3 font-serif text-4xl sm:text-5xl">{copy.heading}</h1>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            {stepIndicator}
            <NavLink to="/" className="text-xs text-white/60 hover:text-white">
              ← {copy.backToSite}
            </NavLink>
          </div>
        </div>

        <div className="rounded-3xl border border-white/10 bg-white/5 p-8 shadow-2xl shadow-black/40">
          {renderStep()}
          {step === 2 ? (
            <label className="mt-6 flex items-start gap-3 text-sm text-white/80">
              <input
                type="checkbox"
                checked={acceptedTerms}
                onChange={(e) => setAcceptedTerms(e.target.checked)}
                className="mt-1 h-4 w-4 shrink-0"
              />
              <span>
                {copy.termsPrefix}
                <Link to="/terms" target="_blank" className="underline hover:text-white">
                  {copy.termsLink}
                </Link>
                {copy.termsJoin}
                <Link to="/privacy" target="_blank" className="underline hover:text-white">
                  {copy.privacyLink}
                </Link>
              </span>
            </label>
          ) : null}
          <div className="mt-8 flex flex-wrap justify-between gap-4">
            {step > 1 && (
              <button
                type="button"
                onClick={() => {
                  setPaymentUrl("");
                  checkoutStartedRef.current = false;
                  setStep((prev) => Math.max(1, prev - 1));
                }}
                className="rounded-full border border-white/20 px-6 py-2 text-sm text-white hover:border-white/60"
              >
                {copy.back}
              </button>
            )}
            {step < 3 && (
              <button
                type="button"
                onClick={handleNext}
                className="ml-auto rounded-full bg-white px-6 py-2 text-sm font-semibold text-black hover:bg-white/80"
              >
                {copy.next}
              </button>
            )}
          </div>
          {formError ? <p className="mt-4 text-sm text-red-400">{formError}</p> : null}
          {submitState.message && submitState.status === "error" ? (
            <p className="mt-4 text-sm text-red-400">{submitState.message}</p>
          ) : null}
        </div>
      </div>
    </motion.section>
  );
}
const formatDuration = (minutes, locale) => {
  if (!minutes) return "";
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (mins === 0) {
    return pick(
      { he: `${hours} שעות`, en: `${hours} hr${hours > 1 ? "s" : ""}`, ar: `${hours} س`, ru: `${hours} ч` },
      locale
    );
  }
  return pick(
    {
      he: `${hours} שעות ${mins} דק׳`,
      en: `${hours ? `${hours}h ` : ""}${mins}m`,
      ar: `${hours ? `${hours} س ` : ""}${mins} د`,
      ru: `${hours ? `${hours} ч ` : ""}${mins} мин`,
    },
    locale
  );
};
