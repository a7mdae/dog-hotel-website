const STORAGE_KEY = "lh_lang";
const WELCOME_SESSION_KEY = "lh_welcome_played";

const SOUND_PATHS = {
  buttonHover: "../sounds/button-hover.mp3",
  buttonClick: "../sounds/button-click.mp3",
  bookingSuccess: "../sounds/booking-success.mp3",
  faqOpen: "../sounds/faq-open.mp3",
  welcomeTone: "../sounds/welcome-tone.mp3"
};

const SOUND_VOLUMES = {
  buttonHover: 0.07,
  buttonClick: 0.12,
  bookingSuccess: 0.16,
  faqOpen: 0.12,
  welcomeTone: 0.1
};

const SOUND_COOLDOWNS = {
  buttonHover: 120,
  buttonClick: 100,
  bookingSuccess: 700,
  faqOpen: 220,
  welcomeTone: 2000
};

const BOOKING_PACKAGE_PRICES = {
  daily: 60,
  classic: 90,
  premium: 150
};

const BOOKING_TAX_RATE = 0;
const BOOKING_CURRENCY = "CNY";
const BOOKING_SUMMARY_TEXTS = {
  ar: {
    selectDates: "اختر الباقة وتاريخ البداية وعدد الأيام لعرض الإجمالي.",
    invalidRange: "يرجى اختيار نطاق تاريخ صحيح.",
    estimated: "إجمالي تقديري حسب الباقة المختارة."
  },
  en: {
    selectDates: "Select package, start date, and number of days to view total.",
    invalidRange: "Please choose a valid date range.",
    estimated: "Estimated total for your selected package."
  },
  zh: {
    selectDates: "请选择套餐与开始/结束日期以查看总价。",
    invalidRange: "请选择有效的日期范围。",
    estimated: "以下为您所选套餐的预估总价。"
  },
  tr: {
    selectDates: "Toplamı görmek için paket ve başlangıç/bitiş tarihlerini seçin.",
    invalidRange: "Lütfen geçerli bir tarih aralığı seçin.",
    estimated: "Seçtiğiniz paket için tahmini toplam tutar."
  },
  es: {
    selectDates: "Selecciona el paquete y fechas de inicio/fin para ver el total.",
    invalidRange: "Elige un rango de fechas válido.",
    estimated: "Total estimado para el paquete seleccionado."
  },
  fr: {
    selectDates: "Sélectionnez le forfait et les dates début/fin pour voir le total.",
    invalidRange: "Veuillez choisir une période valide.",
    estimated: "Total estimé pour le forfait sélectionné."
  },
  ja: {
    selectDates: "合計を見るにはプランと開始日/終了日を選択してください。",
    invalidRange: "有効な日付範囲を選択してください。",
    estimated: "選択したプランの概算合計です。"
  },
  de: {
    selectDates: "Wähle Paket sowie Start-/Enddatum, um die Gesamtsumme zu sehen.",
    invalidRange: "Bitte wähle einen gültigen Datumsbereich.",
    estimated: "Geschätzte Gesamtsumme für das ausgewählte Paket."
  }
};

const lastSoundAt = {};

function createAudio(src, volume) {
  const audio = new Audio(src);
  audio.preload = "auto";
  audio.volume = volume;
  audio.load();
  return audio;
}

const soundBank = {
  buttonHover: createAudio(SOUND_PATHS.buttonHover, SOUND_VOLUMES.buttonHover),
  buttonClick: createAudio(SOUND_PATHS.buttonClick, SOUND_VOLUMES.buttonClick),
  bookingSuccess: createAudio(SOUND_PATHS.bookingSuccess, SOUND_VOLUMES.bookingSuccess),
  faqOpen: createAudio(SOUND_PATHS.faqOpen, SOUND_VOLUMES.faqOpen),
  welcomeTone: createAudio(SOUND_PATHS.welcomeTone, SOUND_VOLUMES.welcomeTone)
};

function playSound(name) {
  const now = Date.now();
  const last = lastSoundAt[name] || 0;
  if (now - last < (SOUND_COOLDOWNS[name] || 100)) return;
  lastSoundAt[name] = now;

  const audio = soundBank[name];
  if (!audio) return;

  try {
    if (!audio.paused && Number.isFinite(audio.duration) && audio.currentTime < audio.duration - 0.05) {
      return;
    }
    audio.currentTime = 0;
    const playAttempt = audio.play();
    if (playAttempt && typeof playAttempt.catch === "function") {
      playAttempt.catch(() => {});
    }
  } catch (_err) {
    // Intentionally silent: some browsers block non-gesture playback.
  }
}

function playNavigationClickSound(maxWaitMs = 700) {
  const src = SOUND_PATHS.buttonClick;
  if (!src) return Promise.resolve();

  const oneShot = new Audio(src);
  oneShot.preload = "auto";
  oneShot.volume = SOUND_VOLUMES.buttonClick ?? 0.12;

  return new Promise((resolve) => {
    let settled = false;
    const done = () => {
      if (settled) return;
      settled = true;
      resolve();
    };

    const maxWait = setTimeout(done, maxWaitMs);
    oneShot.addEventListener("ended", () => {
      clearTimeout(maxWait);
      done();
    }, { once: true });
    oneShot.addEventListener("error", () => {
      clearTimeout(maxWait);
      done();
    }, { once: true });

    const playAttempt = oneShot.play();
    if (playAttempt && typeof playAttempt.catch === "function") {
      playAttempt.catch(() => {
        clearTimeout(maxWait);
        done();
      });
    }
  });
}
const DEFAULT_LANG = "ar";

const LANGUAGE_META = {
  ar: { nativeLabel: "العربية", dir: "rtl" },
  en: { nativeLabel: "English", dir: "ltr" },
  zh: { nativeLabel: "中文", dir: "ltr" },
  tr: { nativeLabel: "Türkçe", dir: "ltr" },
  es: { nativeLabel: "Español", dir: "ltr" },
  fr: { nativeLabel: "Français", dir: "ltr" },
  ja: { nativeLabel: "日本語", dir: "ltr" },
  de: { nativeLabel: "Deutsch", dir: "ltr" }
};

const LANGUAGE_OPTIONS = Object.entries(LANGUAGE_META).map(([code, meta]) => ({
  code,
  nativeLabel: meta.nativeLabel
}));

const I18N = {
  ar: {
    nav: ["الرئيسية", "من نحن", "المرافق", "الباقات", "الخدمات", "الحجز", "الأسئلة الشائعة", "تواصل معنا", "المعرض", "فريقنا", "السياسات", "الأنشطة اليومية"],
    navAria: "التنقل الرئيسي",
    menu: "القائمة",
    languageMenuLabel: "قائمة اللغات",
    languageMore: "المزيد",
    logoAria: "الصفحة الرئيسية لـ Loving Homes",
    logoAlt: "شعار Loving Homes",
    footerBrand: "Loving Homes",
    footerDesc: "فندق كلاب فاخر في هونغ كونغ يقدم إقامة مميزة، رعاية محبة، ودعمًا يوميًا موثوقًا لكلبك.",
    footerQuick: "روابط سريعة",
    footerContact: "معلومات التواصل",
    footerL1: "الباقات",
    footerL2: "الخدمات",
    footerL3: "المرافق",
    footerL4: "طلب الحجز",
    footerAddress: "15 طريق هاربور فيو، هونغ كونغ",
    footerHrs: "الاثنين - الأحد: 8:00 صباحًا - 8:00 مساءً",
    copyright: "جميع الحقوق محفوظة © 2026 Loving Homes."
  },
  en: {
    nav: ["Home", "About Us", "Facilities", "Packages", "Services", "Booking", "FAQ", "Contact Us", "Gallery", "Our Team", "Policies", "Daily Activities"],
    navAria: "Main navigation",
    menu: "Menu",
    languageMenuLabel: "Language menu",
    languageMore: "More",
    logoAria: "Loving Homes homepage",
    logoAlt: "Loving Homes logo",
    footerBrand: "Loving Homes",
    footerDesc: "A premium dog hotel in Hong Kong offering luxury boarding, loving care, and trusted daily support for your dog.",
    footerQuick: "Quick Links",
    footerContact: "Contact",
    footerL1: "Packages",
    footerL2: "Services",
    footerL3: "Facilities",
    footerL4: "Booking Request",
    footerAddress: "15 Harbour View Road, Hong Kong",
    footerHrs: "Mon - Sun: 8:00 AM - 8:00 PM",
    copyright: "Copyright © 2026 Loving Homes. All rights reserved."
  },
  zh: {
    nav: ["首页", "关于我们", "设施", "套餐", "服务", "预订", "常见问题", "联系我们", "相册", "我们的团队", "政策", "每日活动"],
    navAria: "主导航",
    menu: "菜单",
    languageMenuLabel: "语言菜单",
    languageMore: "更多",
    logoAria: "Loving Homes 首页",
    logoAlt: "Loving Homes 标志",
    footerBrand: "Loving Homes",
    footerDesc: "香港高端犬只酒店，提供豪华寄养、贴心护理和可靠的日常照护。",
    footerQuick: "快速链接",
    footerContact: "联系信息",
    footerL1: "套餐",
    footerL2: "服务",
    footerL3: "设施",
    footerL4: "预订申请",
    footerAddress: "香港海景路 15 号",
    footerHrs: "周一至周日：上午 8:00 - 晚上 8:00",
    copyright: "版权所有 © 2026 Loving Homes。保留所有权利。"
  },
  tr: {
    nav: ["Ana Sayfa", "Hakkımızda", "Tesisler", "Paketler", "Hizmetler", "Rezervasyon", "SSS", "Bize Ulaşın", "Galeri", "Ekibimiz", "Politikalar", "Günlük Aktiviteler"],
    navAria: "Ana gezinme",
    menu: "Menü",
    languageMenuLabel: "Dil menüsü",
    languageMore: "Daha Fazla",
    logoAria: "Loving Homes ana sayfası",
    logoAlt: "Loving Homes logosu",
    footerBrand: "Loving Homes",
    footerDesc: "Hong Kong'da lüks konaklama, sevgi dolu bakım ve güvenilir günlük destek sunan premium köpek oteli.",
    footerQuick: "Hızlı Bağlantılar",
    footerContact: "İletişim",
    footerL1: "Paketler",
    footerL2: "Hizmetler",
    footerL3: "Tesisler",
    footerL4: "Rezervasyon Talebi",
    footerAddress: "15 Harbour View Road, Hong Kong",
    footerHrs: "Pzt - Paz: 08:00 - 20:00",
    copyright: "Telif Hakkı © 2026 Loving Homes. Tüm hakları saklıdır."
  },
  es: {
    nav: ["Inicio", "Sobre Nosotros", "Instalaciones", "Paquetes", "Servicios", "Reservas", "Preguntas Frecuentes", "Contáctanos", "Galería", "Nuestro Equipo", "Políticas", "Actividades Diarias"],
    navAria: "Navegación principal",
    menu: "Menú",
    languageMenuLabel: "Menú de idioma",
    languageMore: "Más",
    logoAria: "Página principal de Loving Homes",
    logoAlt: "Logo de Loving Homes",
    footerBrand: "Loving Homes",
    footerDesc: "Hotel premium para perros en Hong Kong con hospedaje de lujo, cuidado amoroso y apoyo diario confiable.",
    footerQuick: "Enlaces rápidos",
    footerContact: "Contacto",
    footerL1: "Paquetes",
    footerL2: "Servicios",
    footerL3: "Instalaciones",
    footerL4: "Solicitud de reserva",
    footerAddress: "15 Harbour View Road, Hong Kong",
    footerHrs: "Lun - Dom: 8:00 AM - 8:00 PM",
    copyright: "Copyright © 2026 Loving Homes. Todos los derechos reservados."
  },
  fr: {
    nav: ["Accueil", "À Propos", "Installations", "Forfaits", "Services", "Réservation", "FAQ", "Contactez-nous", "Galerie", "Notre Équipe", "Politiques", "Activités Quotidiennes"],
    navAria: "Navigation principale",
    menu: "Menu",
    languageMenuLabel: "Menu de langue",
    languageMore: "Plus",
    logoAria: "Page d'accueil Loving Homes",
    logoAlt: "Logo Loving Homes",
    footerBrand: "Loving Homes",
    footerDesc: "Hôtel canin premium à Hong Kong offrant hébergement de luxe, soins attentionnés et suivi quotidien fiable.",
    footerQuick: "Liens rapides",
    footerContact: "Contact",
    footerL1: "Forfaits",
    footerL2: "Services",
    footerL3: "Installations",
    footerL4: "Demande de réservation",
    footerAddress: "15 Harbour View Road, Hong Kong",
    footerHrs: "Lun - Dim : 8h00 - 20h00",
    copyright: "Copyright © 2026 Loving Homes. Tous droits réservés."
  },
  ja: {
    nav: ["ホーム", "私たちについて", "施設", "パッケージ", "サービス", "予約", "よくある質問", "お問い合わせ", "ギャラリー", "チーム", "ポリシー", "日々のアクティビティ"],
    navAria: "メインナビゲーション",
    menu: "メニュー",
    languageMenuLabel: "言語メニュー",
    languageMore: "その他",
    logoAria: "Loving Homes ホームページ",
    logoAlt: "Loving Homes ロゴ",
    footerBrand: "Loving Homes",
    footerDesc: "香港のプレミアム犬用ホテル。高級宿泊、愛情あるケア、信頼できる毎日のサポートを提供します。",
    footerQuick: "クイックリンク",
    footerContact: "連絡先",
    footerL1: "パッケージ",
    footerL2: "サービス",
    footerL3: "施設",
    footerL4: "予約リクエスト",
    footerAddress: "香港 ハーバービューロード 15",
    footerHrs: "毎日 8:00 - 20:00",
    copyright: "著作権 © 2026 Loving Homes. 無断転載を禁じます。"
  },
  de: {
    nav: ["Startseite", "Über Uns", "Einrichtungen", "Pakete", "Leistungen", "Buchung", "FAQ", "Kontakt", "Galerie", "Unser Team", "Richtlinien", "Tägliche Aktivitäten"],
    navAria: "Hauptnavigation",
    menu: "Menü",
    languageMenuLabel: "Sprachmenü",
    languageMore: "Mehr",
    logoAria: "Loving Homes Startseite",
    logoAlt: "Loving Homes Logo",
    footerBrand: "Loving Homes",
    footerDesc: "Premium-Hundehotel in Hongkong mit Luxusunterkunft, liebevoller Betreuung und verlässlicher täglicher Versorgung.",
    footerQuick: "Schnelllinks",
    footerContact: "Kontakt",
    footerL1: "Pakete",
    footerL2: "Leistungen",
    footerL3: "Einrichtungen",
    footerL4: "Buchungsanfrage",
    footerAddress: "15 Harbour View Road, Hongkong",
    footerHrs: "Mo - So: 8:00 - 20:00 Uhr",
    copyright: "Copyright © 2026 Loving Homes. Alle Rechte vorbehalten."
  }
};

const navItems = [
  ["index.html", "home"],
  ["about.html", "about"],
  ["facilities.html", "facilities"],
  ["packages.html", "packages"],
  ["services.html", "services"],
  ["booking.html", "booking"],
  ["faq.html", "faq"],
  ["contact.html", "contact"],
  ["gallery.html", "gallery"],
  ["team.html", "team"],
  ["policies.html", "policies"],
  ["activities.html", "activities"]
];

const pageTitleMap = {
  home: {
    ar: "Loving Homes | فندق كلاب فاخر في هونغ كونغ",
    en: "Loving Homes | Premium Dog Hotel Hong Kong",
    zh: "Loving Homes | 香港高端犬只酒店",
    tr: "Loving Homes | Hong Kong Premium Köpek Oteli",
    es: "Loving Homes | Hotel Premium para Perros en Hong Kong",
    fr: "Loving Homes | Hôtel Canin Premium à Hong Kong",
    ja: "Loving Homes | 香港のプレミアム犬用ホテル",
    de: "Loving Homes | Premium-Hundehotel in Hongkong"
  },
  about: {
    ar: "من نحن | Loving Homes",
    en: "About Us | Loving Homes",
    zh: "关于我们 | Loving Homes",
    tr: "Hakkımızda | Loving Homes",
    es: "Sobre Nosotros | Loving Homes",
    fr: "À Propos | Loving Homes",
    ja: "私たちについて | Loving Homes",
    de: "Über Uns | Loving Homes"
  },
  facilities: {
    ar: "المرافق | Loving Homes",
    en: "Facilities | Loving Homes",
    zh: "设施 | Loving Homes",
    tr: "Tesisler | Loving Homes",
    es: "Instalaciones | Loving Homes",
    fr: "Installations | Loving Homes",
    ja: "施設 | Loving Homes",
    de: "Einrichtungen | Loving Homes"
  },
  packages: {
    ar: "الباقات | Loving Homes",
    en: "Packages | Loving Homes",
    zh: "套餐 | Loving Homes",
    tr: "Paketler | Loving Homes",
    es: "Paquetes | Loving Homes",
    fr: "Forfaits | Loving Homes",
    ja: "パッケージ | Loving Homes",
    de: "Pakete | Loving Homes"
  },
  services: {
    ar: "الخدمات | Loving Homes",
    en: "Services | Loving Homes",
    zh: "服务 | Loving Homes",
    tr: "Hizmetler | Loving Homes",
    es: "Servicios | Loving Homes",
    fr: "Services | Loving Homes",
    ja: "サービス | Loving Homes",
    de: "Leistungen | Loving Homes"
  },
  booking: {
    ar: "الحجز | Loving Homes",
    en: "Booking | Loving Homes",
    zh: "预订 | Loving Homes",
    tr: "Rezervasyon | Loving Homes",
    es: "Reservas | Loving Homes",
    fr: "Réservation | Loving Homes",
    ja: "予約 | Loving Homes",
    de: "Buchung | Loving Homes"
  },
  faq: {
    ar: "الأسئلة الشائعة | Loving Homes",
    en: "FAQ | Loving Homes",
    zh: "常见问题 | Loving Homes",
    tr: "SSS | Loving Homes",
    es: "Preguntas Frecuentes | Loving Homes",
    fr: "FAQ | Loving Homes",
    ja: "よくある質問 | Loving Homes",
    de: "FAQ | Loving Homes"
  },
  contact: {
    ar: "تواصل معنا | Loving Homes",
    en: "Contact Us | Loving Homes",
    zh: "联系我们 | Loving Homes",
    tr: "Bize Ulaşın | Loving Homes",
    es: "Contáctanos | Loving Homes",
    fr: "Contactez-nous | Loving Homes",
    ja: "お問い合わせ | Loving Homes",
    de: "Kontakt | Loving Homes"
  },
  gallery: {
    ar: "المعرض | Loving Homes",
    en: "Gallery | Loving Homes",
    zh: "相册 | Loving Homes",
    tr: "Galeri | Loving Homes",
    es: "Galería | Loving Homes",
    fr: "Galerie | Loving Homes",
    ja: "ギャラリー | Loving Homes",
    de: "Galerie | Loving Homes"
  },
  team: {
    ar: "فريقنا | Loving Homes",
    en: "Our Team | Loving Homes",
    zh: "我们的团队 | Loving Homes",
    tr: "Ekibimiz | Loving Homes",
    es: "Nuestro Equipo | Loving Homes",
    fr: "Notre Équipe | Loving Homes",
    ja: "チーム | Loving Homes",
    de: "Unser Team | Loving Homes"
  },
  policies: {
    ar: "السياسات | Loving Homes",
    en: "Policies | Loving Homes",
    zh: "政策 | Loving Homes",
    tr: "Politikalar | Loving Homes",
    es: "Políticas | Loving Homes",
    fr: "Politiques | Loving Homes",
    ja: "ポリシー | Loving Homes",
    de: "Richtlinien | Loving Homes"
  },
  activities: {
    ar: "الأنشطة اليومية | Loving Homes",
    en: "Daily Activities | Loving Homes",
    zh: "每日活动 | Loving Homes",
    tr: "Günlük Aktiviteler | Loving Homes",
    es: "Actividades Diarias | Loving Homes",
    fr: "Activités Quotidiennes | Loving Homes",
    ja: "日々のアクティビティ | Loving Homes",
    de: "Tägliche Aktivitäten | Loving Homes"
  }
};

const ASSISTANT_PROFILE_KEY = "lh_assistant_profile_v1";
const ASSISTANT_HISTORY_KEY = "lh_assistant_history_v1";
const ASSISTANT_MIC_PERMISSION_KEY = "lh_assistant_mic_permission_v1";

const ASSISTANT_COPY = {
  ar: {
    title: "مساعد Loving Homes الذكي",
    subtitle: "لجميع صفحات ومحتوى الموقع",
    greeting: "مرحبًا! أنا المساعد الذكي في Loving Homes، وبقدر أساعدك بكل محتوى الموقع بالكامل.",
    inputPlaceholder: "اكتب سؤالك...",
    send: "إرسال",
    openLabel: "فتح المساعد الذكي",
    closeLabel: "إغلاق المساعد",
    onboardingTitle: "قبل البدء",
    onboardingHint: "يرجى تعبئة البيانات المطلوبة لاستخدام المساعد.",
    nameLabel: "الاسم الكامل",
    emailLabel: "البريد الإلكتروني",
    startChat: "ابدأ المحادثة",
    scopeNotice: "تنبيه: المساعد يجيب فقط عن المعلومات الموجودة داخل موقع Loving Homes.",
    privacyNotice: "يرجى عدم مشاركة أي معلومات حساسة داخل المحادثة.",
    requiredError: "الاسم والبريد الإلكتروني مطلوبان.",
    invalidEmail: "يرجى إدخال بريد إلكتروني صحيح.",
    voiceModeOn: "إيقاف المحادثة الصوتية",
    voiceModeOff: "تفعيل المحادثة الصوتية",
    micStart: "ابدأ التحدث",
    micStop: "إيقاف الاستماع",
    listening: "أستمع الآن...",
    thinking: "جاري التفكير...",
    apiMissing: "لم يتم إعداد مفتاح OpenAI API بعد. أضف المفتاح في `window.LH_OPENAI_API_KEY` أو `localStorage` باسم `lh_openai_api_key`.",
    apiError: "صار خطأ أثناء الاتصال بالمساعد الذكي. حاول مرة أخرى.",
    quick: {
      booking: "كيف أحجز؟",
      packages: "شو أفضل باقة؟",
      contact: "كيف أتواصل؟"
    }
  },
  en: {
    title: "Loving Homes Smart Assistant",
    subtitle: "For all pages and website content",
    greeting: "Hi! I am the Loving Homes assistant, and I can help with all content across this website.",
    inputPlaceholder: "Type your question...",
    send: "Send",
    openLabel: "Open smart assistant",
    closeLabel: "Close assistant",
    onboardingTitle: "Before You Start",
    onboardingHint: "Please fill in the required details to use the assistant.",
    nameLabel: "Full Name",
    emailLabel: "Email Address",
    startChat: "Start Chat",
    scopeNotice: "Note: The assistant answers only about content inside the Loving Homes website.",
    privacyNotice: "Please do not share sensitive information in chat.",
    requiredError: "Name and email are required.",
    invalidEmail: "Please enter a valid email address.",
    voiceModeOn: "Disable voice chat",
    voiceModeOff: "Enable voice chat",
    micStart: "Start speaking",
    micStop: "Stop listening",
    listening: "Listening...",
    thinking: "Thinking...",
    apiMissing: "OpenAI API key is missing. Set it in `window.LH_OPENAI_API_KEY` or localStorage key `lh_openai_api_key`.",
    apiError: "A connection error occurred. Please try again.",
    quick: {
      booking: "How do I book?",
      packages: "Which package is best?",
      contact: "How can I contact you?"
    }
  },
  zh: {
    title: "Loving Homes 智能助手",
    subtitle: "仅回答本网站内的信息",
    greeting: "您好！我是 Loving Homes 助手，只回答网站内容相关问题。",
    inputPlaceholder: "请输入您的问题...",
    send: "发送",
    openLabel: "打开智能助手",
    closeLabel: "关闭助手",
    onboardingTitle: "开始前",
    onboardingHint: "请先填写必填信息后再使用助手。",
    nameLabel: "姓名",
    emailLabel: "电子邮箱",
    startChat: "开始聊天",
    scopeNotice: "提示：助手仅回答 Loving Homes 网站内的信息。",
    privacyNotice: "请勿在聊天中分享敏感信息。",
    requiredError: "姓名和邮箱为必填项。",
    invalidEmail: "请输入有效的邮箱地址。",
    voiceModeOn: "关闭语音聊天",
    voiceModeOff: "开启语音聊天",
    micStart: "开始说话",
    micStop: "停止收听",
    listening: "正在聆听...",
    thinking: "正在思考...",
    apiMissing: "尚未设置 OpenAI API Key。",
    apiError: "连接助手时发生错误，请重试。",
    quick: { booking: "如何预订？", packages: "哪个套餐更适合？", contact: "如何联系你们？" }
  },
  tr: {
    title: "Loving Homes Akıllı Asistan",
    subtitle: "Sadece site içeriği hakkında cevap verir",
    greeting: "Merhaba! Ben Loving Homes asistanıyım. Yalnızca site içeriğiyle ilgili soruları yanıtlarım.",
    inputPlaceholder: "Sorunuzu yazın...",
    send: "Gönder",
    openLabel: "Akıllı asistanı aç",
    closeLabel: "Asistanı kapat",
    onboardingTitle: "Başlamadan Önce",
    onboardingHint: "Asistanı kullanmak için lütfen gerekli bilgileri doldurun.",
    nameLabel: "Ad Soyad",
    emailLabel: "E-posta",
    startChat: "Sohbeti Başlat",
    scopeNotice: "Not: Asistan sadece Loving Homes sitesindeki içerik hakkında yanıt verir.",
    privacyNotice: "Lütfen hassas bilgileri paylaşmayın.",
    requiredError: "Ad ve e-posta zorunludur.",
    invalidEmail: "Lütfen geçerli bir e-posta girin.",
    voiceModeOn: "Sesli sohbeti kapat",
    voiceModeOff: "Sesli sohbeti aç",
    micStart: "Konuşmaya başla",
    micStop: "Dinlemeyi durdur",
    listening: "Dinleniyor...",
    thinking: "Düşünüyor...",
    apiMissing: "OpenAI API anahtarı ayarlanmamış.",
    apiError: "Asistana bağlanırken hata oluştu.",
    quick: { booking: "Nasıl rezervasyon yaparım?", packages: "Hangi paket en iyi?", contact: "Nasıl iletişime geçerim?" }
  },
  es: {
    title: "Asistente Inteligente Loving Homes",
    subtitle: "Solo responde sobre el contenido del sitio",
    greeting: "¡Hola! Soy el asistente de Loving Homes. Respondo solo preguntas del sitio web.",
    inputPlaceholder: "Escribe tu pregunta...",
    send: "Enviar",
    openLabel: "Abrir asistente inteligente",
    closeLabel: "Cerrar asistente",
    onboardingTitle: "Antes de comenzar",
    onboardingHint: "Completa los datos requeridos para usar el asistente.",
    nameLabel: "Nombre completo",
    emailLabel: "Correo electrónico",
    startChat: "Iniciar chat",
    scopeNotice: "Nota: el asistente solo responde sobre el contenido del sitio Loving Homes.",
    privacyNotice: "No compartas información sensible en el chat.",
    requiredError: "Nombre y correo son obligatorios.",
    invalidEmail: "Ingresa un correo válido.",
    voiceModeOn: "Desactivar chat de voz",
    voiceModeOff: "Activar chat de voz",
    micStart: "Comenzar a hablar",
    micStop: "Detener escucha",
    listening: "Escuchando...",
    thinking: "Pensando...",
    apiMissing: "Falta configurar OpenAI API key.",
    apiError: "Error al conectar con el asistente.",
    quick: { booking: "¿Cómo reservo?", packages: "¿Qué paquete es mejor?", contact: "¿Cómo puedo contactarlos?" }
  },
  fr: {
    title: "Assistant Intelligent Loving Homes",
    subtitle: "Répond uniquement sur le contenu du site",
    greeting: "Bonjour ! Je suis l'assistant Loving Homes. Je réponds uniquement aux questions du site.",
    inputPlaceholder: "Écrivez votre question...",
    send: "Envoyer",
    openLabel: "Ouvrir l'assistant intelligent",
    closeLabel: "Fermer l'assistant",
    onboardingTitle: "Avant de commencer",
    onboardingHint: "Veuillez remplir les informations requises pour utiliser l'assistant.",
    nameLabel: "Nom complet",
    emailLabel: "Adresse e-mail",
    startChat: "Démarrer le chat",
    scopeNotice: "Note : l'assistant répond uniquement au contenu du site Loving Homes.",
    privacyNotice: "Veuillez ne pas partager d'informations sensibles.",
    requiredError: "Le nom et l'e-mail sont requis.",
    invalidEmail: "Veuillez saisir une adresse e-mail valide.",
    voiceModeOn: "Désactiver le chat vocal",
    voiceModeOff: "Activer le chat vocal",
    micStart: "Commencer à parler",
    micStop: "Arrêter l'écoute",
    listening: "J'écoute...",
    thinking: "Je réfléchis...",
    apiMissing: "La clé OpenAI API n'est pas configurée.",
    apiError: "Erreur de connexion à l'assistant.",
    quick: { booking: "Comment réserver ?", packages: "Quel forfait est le meilleur ?", contact: "Comment vous contacter ?" }
  },
  ja: {
    title: "Loving Homes スマートアシスタント",
    subtitle: "サイト内の内容のみ回答します",
    greeting: "こんにちは。Loving Homes アシスタントです。サイト内の質問のみに回答します。",
    inputPlaceholder: "質問を入力してください...",
    send: "送信",
    openLabel: "スマートアシスタントを開く",
    closeLabel: "アシスタントを閉じる",
    onboardingTitle: "開始前",
    onboardingHint: "利用前に必須情報を入力してください。",
    nameLabel: "氏名",
    emailLabel: "メールアドレス",
    startChat: "チャット開始",
    scopeNotice: "注意：このアシスタントは Loving Homes サイト内情報のみ回答します。",
    privacyNotice: "機密情報は入力しないでください。",
    requiredError: "氏名とメールアドレスは必須です。",
    invalidEmail: "有効なメールアドレスを入力してください。",
    voiceModeOn: "音声チャットを無効化",
    voiceModeOff: "音声チャットを有効化",
    micStart: "話し始める",
    micStop: "音声入力を停止",
    listening: "音声を認識中...",
    thinking: "考え中...",
    apiMissing: "OpenAI APIキーが設定されていません。",
    apiError: "アシスタント接続エラーが発生しました。",
    quick: { booking: "予約方法は？", packages: "おすすめプランは？", contact: "連絡方法は？" }
  },
  de: {
    title: "Loving Homes Smart-Assistent",
    subtitle: "Antwortet nur zu Inhalten dieser Website",
    greeting: "Hallo! Ich bin der Loving Homes Assistent und beantworte nur Fragen zur Website.",
    inputPlaceholder: "Frage eingeben...",
    send: "Senden",
    openLabel: "Smart-Assistent öffnen",
    closeLabel: "Assistent schließen",
    onboardingTitle: "Vor dem Start",
    onboardingHint: "Bitte füllen Sie die erforderlichen Angaben aus.",
    nameLabel: "Vollständiger Name",
    emailLabel: "E-Mail-Adresse",
    startChat: "Chat starten",
    scopeNotice: "Hinweis: Der Assistent beantwortet nur Inhalte der Loving Homes Website.",
    privacyNotice: "Bitte keine sensiblen Daten im Chat teilen.",
    requiredError: "Name und E-Mail sind erforderlich.",
    invalidEmail: "Bitte geben Sie eine gültige E-Mail-Adresse ein.",
    voiceModeOn: "Sprachchat deaktivieren",
    voiceModeOff: "Sprachchat aktivieren",
    micStart: "Sprechen starten",
    micStop: "Zuhören stoppen",
    listening: "Hört zu...",
    thinking: "Denkt nach...",
    apiMissing: "OpenAI API-Schlüssel ist nicht eingerichtet.",
    apiError: "Verbindungsfehler mit dem Assistenten.",
    quick: { booking: "Wie buche ich?", packages: "Welches Paket ist am besten?", contact: "Wie kontaktiere ich euch?" }
  }
};

const assistantState = {
  initialized: false,
  open: false,
  lastClosedAt: 0,
  currentLang: DEFAULT_LANG,
  sessionReady: false,
  hasGreeting: false,
  isVoiceMode: false,
  isListening: false,
  micPermissionGranted: false,
  history: [],
  recognition: null,
  pending: false
};

const assistantVoiceCache = new Map();

const arText = {
  "Luxury Dog Hotel in Hong Kong": "فندق كلاب فاخر في هونغ كونغ",
  "Premium Comfort and Loving Care for Every Stay": "راحة فاخرة ورعاية محبة في كل إقامة",
  "Loving Homes offers elegant dog boarding, trusted care, and engaging daily routines for local families and international travelers.": "يوفر Loving Homes إقامة أنيقة للكلاب، ورعاية موثوقة، وبرامج يومية ممتعة للعائلات المحلية والزوار الدوليين.",
  "Book Now": "احجز الآن",
  "View Packages": "عرض الباقات",
  "Why Choose Us": "لماذا تختارنا",
  "Hospitality Standards, Tailored for Dogs": "معايير ضيافة راقية مصممة للكلاب",
  "Professional Daily Care": "رعاية يومية احترافية",
  "Trained caregivers provide attentive support with gentle handling and structured routines.": "يقدم مقدمو الرعاية المدربون دعمًا دقيقًا بتعامل لطيف وروتين منظم.",
  "Active Enrichment": "أنشطة تفاعلية",
  "Play zones, guided social time, and activity programs keep dogs healthy, happy, and engaged.": "مناطق لعب وجلسات اجتماعية موجهة وبرامج نشاط تحافظ على صحة الكلاب وسعادتها وتفاعلها.",
  "Relaxing Private Spaces": "مساحات خاصة مريحة",
  "Calm boarding rooms with premium comfort ensure restful nights and stress-free stays.": "غرف إقامة هادئة بمستوى راقٍ تضمن نومًا مريحًا وإقامة خالية من التوتر.",
  "Veterinary Support": "دعم بيطري",
  "Premium Boarding": "إقامة فاخرة",
  "Structured Activities": "أنشطة منظمة",
  "Dog Care Experts": "خبراء رعاية الكلاب",
  "Testimonials": "آراء العملاء",
  "What Dog Parents Say": "ماذا يقول أصحاب الكلاب",
  "\"The team treated Milo like family. The updates and care quality were exceptional.\"": "\"تعامل الفريق مع مايْلو كأنه فرد من العائلة. التحديثات وجودة الرعاية كانت ممتازة.\"",
  "\"Beautiful facilities and excellent staff. Loving Homes is our first choice in Hong Kong.\"": "\"مرافق رائعة وفريق ممتاز. Loving Homes هو خيارنا الأول في هونغ كونغ.\"",
  "\"A true premium experience. My dog came home calm, healthy, and very happy.\"": "\"تجربة فاخرة حقيقية. عاد كلبي هادئًا وصحيًا وسعيدًا جدًا.\"",
  "Ready to Reserve a Premium Stay?": "هل أنت جاهز لحجز إقامة فاخرة؟",
  "Send your booking request today and let our team prepare a safe and comfortable experience for your dog.": "أرسل طلب الحجز اليوم ودع فريقنا يجهز تجربة آمنة ومريحة لكلبك.",
  "Send Booking Request": "إرسال طلب الحجز",
  "About Loving Homes": "عن Loving Homes",
  "Trusted Luxury Dog Care in Hong Kong": "رعاية كلاب فاخرة وموثوقة في هونغ كونغ",
  "Who We Are": "من نحن",
  "Loving Homes is a premium dog hotel designed to deliver five-star hospitality standards for dogs. Our team combines professional handling, structured care, and heartfelt attention.": "Loving Homes هو فندق كلاب فاخر صُمم لتقديم معايير ضيافة من فئة الخمس نجوم. يجمع فريقنا بين الاحترافية والرعاية المنظمة والاهتمام الحقيقي.",
  "Our Mission": "رسالتنا",
  "To provide a safe, elegant, and enriching environment where every dog feels secure, active, and loved throughout every stay.": "توفير بيئة آمنة وأنيقة وغنية بالتجارب، يشعر فيها كل كلب بالأمان والنشاط والاهتمام طوال فترة الإقامة.",
  "Our Values": "قيمنا",
  "Compassion, safety, consistency, and transparency guide every service we provide to dogs and their families.": "الرحمة والسلامة والاتساق والشفافية هي الأساس الذي يوجّه كل خدمة نقدمها للكلاب وعائلاتها.",
  "Why Choose Loving Homes": "لماذا Loving Homes",
  "We deliver premium boarding, grooming, healthcare coordination, and daily communication in one professional, trustworthy place.": "نقدم إقامة فاخرة، وخدمات عناية، وتنسيقًا صحيًا، وتواصلًا يوميًا في مكان واحد احترافي وموثوق.",
  "Facilities": "المرافق",
  "Premium Spaces Designed for Comfort": "مساحات فاخرة مصممة للراحة",
  "Private Boarding Rooms": "غرف إقامة خاصة",
  "Quiet, climate-controlled rooms for restful sleep and private comfort.": "غرف هادئة ومكيّفة توفر نومًا مريحًا وخصوصية تامة.",
  "Grooming Salon": "صالون العناية",
  "Professional hygiene and coat care services in a calm setting.": "خدمات نظافة وعناية بالفراء باحترافية داخل بيئة هادئة.",
  "Indoor Play Zone": "منطقة لعب داخلية",
  "Safe indoor play sessions for active enrichment during all seasons.": "جلسات لعب داخلية آمنة لتعزيز النشاط في جميع الفصول.",
  "Outdoor Park": "حديقة خارجية",
  "Secure open-air exercise spaces for movement, games, and social fun.": "مساحات خارجية آمنة للتمرين والحركة واللعب والتفاعل الاجتماعي.",
  "Private Grass Walk Area": "منطقة مشي عشبية خاصة",
  "Comfortable grass fields for private walks and low-stress breaks.": "مساحات عشبية مريحة للمشي الخاص وفترات استراحة هادئة.",
  "Forest Walk Program": "برنامج المشي في الطبيعة",
  "Guided outdoor walks that support healthy exploration and routine.": "جولات خارجية موجهة تدعم الاستكشاف الصحي والروتين المتوازن.",
  "24/7 Monitoring": "مراقبة على مدار الساعة",
  "Round-the-clock observation to ensure each dog remains safe and cared for.": "متابعة مستمرة طوال اليوم لضمان سلامة كل كلب والعناية به.",
  "Secure Transport Access": "نقل آمن",
  "Reliable pickup and drop-off options with comfort-focused supervision.": "خيارات موثوقة للاستلام والتوصيل بإشراف يركز على الراحة والسلامة.",
  "Packages": "الباقات",
  "Choose the Right Stay for Your Dog": "اختر الإقامة المناسبة لكلبك",
  "Daily Package": "باقة يومية",
  "/ day": "/ يوم",
  "A practical and comfortable short-stay option for daily boarding needs.": "خيار عملي ومريح للإقامة القصيرة اليومية.",
  "Comfort boarding room": "غرفة إقامة مريحة",
  "Morning and evening walks": "مشي صباحي ومسائي",
  "Basic activity supervision": "إشراف أساسي على الأنشطة",
  "Daily care report": "تقرير رعاية يومي",
  "Book This Package": "احجز هذه الباقة",
  "Most Popular": "الأكثر طلبًا",
  "Premium Package": "الباقة المميزة",
  "The most luxurious experience with full-service comfort and personalized attention.": "أكثر تجربة فخامة مع خدمات متكاملة واهتمام شخصي.",
  "Private premium suite": "جناح خاص فاخر",
  "Priority activity sessions": "جلسات نشاط بأولوية",
  "Grooming session included": "جلسة عناية متضمنة",
  "Enhanced owner updates": "تحديثات موسعة للمالك",
  "Priority healthcare coordination": "تنسيق صحي بأولوية",
  "Classic Package": "الباقة الكلاسيكية",
  "A balanced package combining premium care with strong daily value.": "باقة متوازنة تجمع بين الرعاية الراقية والقيمة اليومية الممتازة.",
  "Upgraded boarding room": "غرفة إقامة مطورة",
  "Structured play sessions": "جلسات لعب منظمة",
  "Standard grooming support": "دعم عناية قياسي",
  "Owner photo updates": "تحديثات صور للمالك",
  "Feature": "الميزة",
  "Daily": "يومي",
  "Classic": "كلاسيكي",
  "Premium": "مميز",
  "Price / Day": "السعر / يوم",
  "Private Suite": "جناح خاص",
  "Basic": "أساسي",
  "Enhanced": "محسن",
  "Luxury": "فاخر",
  "Grooming Inclusion": "تضمين العناية",
  "No": "لا",
  "Partial": "جزئي",
  "Yes": "نعم",
  "Owner Updates": "تحديثات المالك",
  "Daily + Photos": "يومي + صور",
  "Priority Rich Updates": "تحديثات متقدمة بأولوية",
  "Priority Healthcare Support": "دعم صحي بأولوية",
  "Standard": "قياسي",
  "Services": "الخدمات",
  "Complete Care, Elegantly Delivered": "رعاية متكاملة بتجربة أنيقة",
  "Grooming & Hygiene": "العناية والنظافة",
  "Professional coat care, hygiene checks, and gentle handling for every breed.": "عناية احترافية بالفراء وفحوصات نظافة وتعامل لطيف مع جميع السلالات.",
  "Transport Service": "خدمة النقل",
  "Secure pickup and drop-off support across selected areas in Hong Kong.": "خدمة استلام وتوصيل آمنة في مناطق مختارة داخل هونغ كونغ.",
  "Healthcare Support": "الدعم الصحي",
  "Routine wellness monitoring and fast coordination with veterinary partners.": "متابعة صحية دورية وتنسيق سريع مع الشركاء البيطريين.",
  "Activity Programs": "برامج الأنشطة",
  "Guided play, training, and social activities tailored to each dog’s profile.": "أنشطة لعب وتدريب وتفاعل اجتماعي مصممة حسب احتياجات كل كلب.",
  "Daily Owner Updates": "تحديثات يومية للمالك",
  "Photos and progress updates so owners stay informed and confident.": "صور وتحديثات تقدم يومية ليبقى المالك مطمئنًا وعلى اطلاع.",
  "Booking Request": "طلب حجز",
  "Request a Stay at Loving Homes": "اطلب إقامة في Loving Homes",
  "How Booking Works": "كيف يعمل الحجز",
  "Submit your request and our team will contact you to confirm availability and complete arrangements.": "أرسل طلبك وسيتواصل فريقنا معك لتأكيد التوفر وإكمال الترتيبات.",
  "Note:": "ملاحظة:",
  "This form sends a booking request only and does not provide instant confirmation.": "هذا النموذج يرسل طلب حجز فقط ولا يوفر تأكيدًا فوريًا.",
  "Full Name": "الاسم الكامل",
  "Email Address": "البريد الإلكتروني",
  "Phone Number": "رقم الهاتف",
  "Select Package": "اختر الباقة",
  "Choose package": "اختر باقة",
  "Start Date": "تاريخ البداية",
  "End Date": "تاريخ النهاية",
  "Message": "الرسالة",
  "Share any details about your dog and stay request": "اكتب أي تفاصيل عن كلبك وطلب الإقامة",
  "Submit Booking Request": "إرسال طلب الحجز",
  "Send Request": "إرسال الطلب",
  "Thank you! Your booking request has been submitted successfully.": "شكرًا لك! تم إرسال طلب الحجز بنجاح.",
  "Booking Total Summary": "ملخص إجمالي الحجز",
  "Estimated total for your selected package.": "إجمالي تقديري حسب الباقة المختارة.",
  "Booking Preview": "معاينة الحجز",
  "Quick Total Estimation": "تقدير سريع للإجمالي",
  "Price / Day": "سعر اليوم",
  "Number of Days": "عدد الأيام",
  "Total Before Tax": "الإجمالي قبل الضريبة",
  "Tax / Fees": "الضريبة / الرسوم",
  "Final Total": "الإجمالي النهائي",
  "Select package and start/end dates to view total.": "اختر الباقة وتاريخ البداية/النهاية لعرض الإجمالي.",
  "Please choose a valid date range.": "يرجى اختيار نطاق تاريخ صحيح.",
  "FAQ": "الأسئلة الشائعة",
  "Frequently Asked Questions": "الأسئلة الأكثر شيوعًا",
  "How do I book?": "كيف يمكنني الحجز؟",
  "You can submit a booking request through our Booking page, and our team will follow up with availability details.": "يمكنك إرسال طلب حجز عبر صفحة الحجز، وسيتابع فريقنا معك بتفاصيل التوفر.",
  "What should I bring for my dog?": "ماذا يجب أن أحضر لكلبي؟",
  "Please bring your dog’s essentials, feeding instructions, and any required medication information.": "يرجى إحضار مستلزمات الكلب الأساسية، وتعليمات التغذية، وأي معلومات دوائية مطلوبة.",
  "Do you offer grooming services?": "هل تقدمون خدمات العناية؟",
  "Yes, we offer professional grooming and hygiene support as part of our service offerings.": "نعم، نقدم خدمات عناية ونظافة احترافية ضمن خدماتنا.",
  "Is veterinary care available?": "هل تتوفر رعاية بيطرية؟",
  "We provide 24/7 monitoring and coordinate quickly with veterinary partners whenever needed.": "نوفر مراقبة على مدار الساعة وتنسيقًا سريعًا مع شركاء بيطريين عند الحاجة.",
  "Can I get updates during the stay?": "هل يمكنني الحصول على تحديثات أثناء الإقامة؟",
  "Yes, we provide daily updates and photos so you always know how your dog is doing.": "نعم، نقدم تحديثات وصورًا يومية لتبقى على اطلاع دائم بحالة كلبك.",
  "What are your boarding policies?": "ما هي سياسات الإقامة لديكم؟",
  "Policies cover bookings, cancellations, refunds, and vaccination requirements on our Policies page.": "تشمل السياسات الحجز والإلغاء والاسترجاع ومتطلبات التطعيم في صفحة السياسات.",
  "Contact Us": "تواصل معنا",
  "We Are Here to Help": "نحن هنا لمساعدتك",
  "Contact Information": "معلومات التواصل",
  "Phone:": "الهاتف:",
  "Email:": "البريد الإلكتروني:",
  "Address:": "العنوان:",
  "15 Harbour View Road, Hong Kong": "15 طريق هاربور فيو، هونغ كونغ",
  "Opening Hours:": "ساعات العمل:",
  "Monday - Sunday, 8:00 AM - 8:00 PM": "الاثنين - الأحد، 8:00 صباحًا - 8:00 مساءً",
  "Name": "الاسم",
  "Email": "البريد الإلكتروني",
  "Phone (optional)": "الهاتف (اختياري)",
  "Send Message": "إرسال الرسالة",
  "Thank you! Your message has been sent successfully.": "شكرًا لك! تم إرسال رسالتك بنجاح.",
  "Gallery": "المعرض",
  "Moments from Loving Homes": "لحظات من Loving Homes",
  "Featured Video": "فيديو مميز",
  "Inside the Loving Homes Experience": "داخل تجربة Loving Homes",
  "Our Team": "فريقنا",
  "The Professionals Behind Every Stay": "المتخصصون خلف كل إقامة",
  "Hotel Manager": "مدير الفندق",
  "Leads daily operations with a focus on service quality and guest comfort.": "يقود العمليات اليومية مع التركيز على جودة الخدمة وراحة الضيوف.",
  "Veterinary Advisor": "مستشار بيطري",
  "Supports wellness planning and healthcare coordination for boarding dogs.": "يدعم خطط العافية والتنسيق الصحي للكلاب المقيمة.",
  "Activity Trainer": "مدرب أنشطة",
  "Designs engaging programs that build confidence, movement, and social behavior.": "يصمم برامج تفاعلية تعزز الثقة والحركة والسلوك الاجتماعي.",
  "Grooming Specialist": "أخصائي عناية",
  "Provides premium coat care, hygiene routines, and stress-free grooming support.": "يقدم عناية فاخرة بالفراء وروتين نظافة ودعمًا مريحًا دون توتر.",
  "Policies": "السياسات",
  "Clear and Professional Guidelines": "إرشادات واضحة واحترافية",
  "Booking Policy": "سياسة الحجز",
  "Bookings are accepted based on room availability and required dog information.": "تُقبل الحجوزات حسب توفر الغرف واستكمال معلومات الكلب المطلوبة.",
  "Cancellation Policy": "سياسة الإلغاء",
  "Cancellations should be submitted in advance to allow schedule adjustments.": "يجب تقديم طلبات الإلغاء مسبقًا لإتاحة تعديل الجداول.",
  "Refund Policy": "سياسة الاسترجاع",
  "Refund decisions are reviewed according to booking timing and service usage.": "تُراجع قرارات الاسترجاع وفق توقيت الحجز ومدى استخدام الخدمات.",
  "Vaccination Requirements": "متطلبات التطعيم",
  "All dogs must have up-to-date vaccination records before check-in.": "يجب أن تكون سجلات تطعيم جميع الكلاب محدثة قبل تسجيل الدخول.",
  "Safety Rules": "قواعد السلامة",
  "Our team follows strict supervision, health, and hygiene protocols at all times.": "يلتزم فريقنا ببروتوكولات صارمة للإشراف والصحة والنظافة في جميع الأوقات.",
  "Daily Activities": "الأنشطة اليومية",
  "A Structured and Enriching Routine": "روتين منظم ومليء بالتجارب",
  "Morning Walk": "مشي صباحي",
  "A calm guided walk to start the day with movement and fresh air.": "جولة هادئة موجهة لبدء اليوم بالحركة والهواء النقي.",
  "Play Time": "وقت اللعب",
  "Interactive play in monitored zones to encourage social and physical activity.": "لعب تفاعلي في مناطق مراقبة لتعزيز النشاط البدني والاجتماعي.",
  "Training Session": "جلسة تدريب",
  "Short positive-reinforcement sessions to build confidence and behavior skills.": "جلسات قصيرة بالتعزيز الإيجابي لبناء الثقة ومهارات السلوك.",
  "Grooming Time": "وقت العناية",
  "Scheduled hygiene and coat care for comfort and health maintenance.": "جلسات نظافة وعناية بالفراء مجدولة للحفاظ على الراحة والصحة.",
  "Rest Time": "وقت الراحة",
  "Quiet recovery in private spaces for balanced energy and stress reduction.": "استرخاء هادئ في مساحات خاصة لاستعادة الطاقة وتقليل التوتر.",
  "Social Interaction": "تفاعل اجتماعي",
  "Supervised group interaction to encourage healthy social confidence.": "تفاعل جماعي بإشراف لتعزيز الثقة الاجتماعية الصحية.",
  "08:00 AM": "08:00 ص",
  "10:00 AM": "10:00 ص",
  "12:00 PM": "12:00 م",
  "02:30 PM": "02:30 م",
  "04:00 PM": "04:00 م",
  "06:00 PM": "06:00 م"
};

const staticTextMap = {
  ar: arText,
  zh: {
    "Luxury Dog Hotel in Hong Kong": "香港高端犬只酒店",
    "Premium Comfort and Loving Care for Every Stay": "每一次入住都享受高端舒适与贴心照护",
    "Book Now": "立即预订",
    "View Packages": "查看套餐",
    "Why Choose Us": "为什么选择我们",
    "Testimonials": "客户评价",
    "Send Booking Request": "发送预订申请",
    "Booking Request": "预订申请",
    "Frequently Asked Questions": "常见问题",
    "Contact Information": "联系信息",
    "Our Team": "我们的团队",
    "Policies": "政策",
    "Daily Activities": "每日活动"
  },
  tr: {
    "Luxury Dog Hotel in Hong Kong": "Hong Kong'da Lüks Köpek Oteli",
    "Premium Comfort and Loving Care for Every Stay": "Her Konaklamada Premium Konfor ve Sevgi Dolu Bakım",
    "Book Now": "Hemen Rezervasyon Yap",
    "View Packages": "Paketleri Görüntüle",
    "Why Choose Us": "Neden Bizi Seçmelisiniz",
    "Testimonials": "Müşteri Yorumları",
    "Send Booking Request": "Rezervasyon Talebi Gönder",
    "Booking Request": "Rezervasyon Talebi",
    "Frequently Asked Questions": "Sıkça Sorulan Sorular",
    "Contact Information": "İletişim Bilgileri",
    "Our Team": "Ekibimiz",
    "Policies": "Politikalar",
    "Daily Activities": "Günlük Aktiviteler"
  },
  es: {
    "Luxury Dog Hotel in Hong Kong": "Hotel de lujo para perros en Hong Kong",
    "Premium Comfort and Loving Care for Every Stay": "Comodidad premium y cuidado amoroso en cada estancia",
    "Book Now": "Reservar ahora",
    "View Packages": "Ver paquetes",
    "Why Choose Us": "Por qué elegirnos",
    "Testimonials": "Testimonios",
    "Send Booking Request": "Enviar solicitud de reserva",
    "Booking Request": "Solicitud de reserva",
    "Frequently Asked Questions": "Preguntas frecuentes",
    "Contact Information": "Información de contacto",
    "Our Team": "Nuestro equipo",
    "Policies": "Políticas",
    "Daily Activities": "Actividades diarias"
  },
  fr: {
    "Luxury Dog Hotel in Hong Kong": "Hôtel canin de luxe à Hong Kong",
    "Premium Comfort and Loving Care for Every Stay": "Confort premium et soins attentionnés à chaque séjour",
    "Book Now": "Réserver maintenant",
    "View Packages": "Voir les forfaits",
    "Why Choose Us": "Pourquoi nous choisir",
    "Testimonials": "Témoignages",
    "Send Booking Request": "Envoyer la demande de réservation",
    "Booking Request": "Demande de réservation",
    "Frequently Asked Questions": "Questions fréquemment posées",
    "Contact Information": "Informations de contact",
    "Our Team": "Notre équipe",
    "Policies": "Politiques",
    "Daily Activities": "Activités quotidiennes"
  },
  ja: {
    "Luxury Dog Hotel in Hong Kong": "香港のラグジュアリー犬用ホテル",
    "Premium Comfort and Loving Care for Every Stay": "すべての滞在にプレミアムな快適さと愛情あるケア",
    "Book Now": "今すぐ予約",
    "View Packages": "パッケージを見る",
    "Why Choose Us": "選ばれる理由",
    "Testimonials": "お客様の声",
    "Send Booking Request": "予約リクエストを送信",
    "Booking Request": "予約リクエスト",
    "Frequently Asked Questions": "よくある質問",
    "Contact Information": "連絡先情報",
    "Our Team": "私たちのチーム",
    "Policies": "ポリシー",
    "Daily Activities": "日々のアクティビティ"
  },
  de: {
    "Luxury Dog Hotel in Hong Kong": "Luxus-Hundehotel in Hongkong",
    "Premium Comfort and Loving Care for Every Stay": "Premium-Komfort und liebevolle Betreuung bei jedem Aufenthalt",
    "Book Now": "Jetzt buchen",
    "View Packages": "Pakete ansehen",
    "Why Choose Us": "Warum Sie uns wählen sollten",
    "Testimonials": "Kundenstimmen",
    "Send Booking Request": "Buchungsanfrage senden",
    "Booking Request": "Buchungsanfrage",
    "Frequently Asked Questions": "Häufig gestellte Fragen",
    "Contact Information": "Kontaktinformationen",
    "Our Team": "Unser Team",
    "Policies": "Richtlinien",
    "Daily Activities": "Tägliche Aktivitäten"
  }
};

const REMOTE_TRANSLATABLE_LANGS = new Set(["zh", "tr", "es", "fr", "ja", "de"]);
const TRANSLATION_CACHE_KEY = "lh_translation_cache_v1";
const translationCache = new Map();
let activeTranslationJob = 0;

function cacheKey(lang, text) {
  return `${lang}::${text}`;
}

function loadTranslationCache() {
  try {
    const raw = localStorage.getItem(TRANSLATION_CACHE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return;
    Object.entries(parsed).forEach(([key, value]) => {
      if (typeof value === "string" && value.trim()) {
        translationCache.set(key, value);
      }
    });
  } catch (_err) {
    // Ignore invalid cached payloads.
  }
}

function persistTranslationCache() {
  try {
    const serialized = JSON.stringify(Object.fromEntries(translationCache));
    localStorage.setItem(TRANSLATION_CACHE_KEY, serialized);
  } catch (_err) {
    // Ignore storage quota and serialization issues.
  }
}

function getTranslationForKey(key, lang) {
  if (!key) return null;
  if (lang === "en") return key;
  const staticMap = staticTextMap[lang] || {};
  if (staticMap[key]) return staticMap[key];
  const cached = translationCache.get(cacheKey(lang, key));
  if (cached) return cached;
  return null;
}

function setCachedTranslation(key, lang, value) {
  if (!key || !value) return;
  translationCache.set(cacheKey(lang, key), value);
}

async function fetchRemoteTranslation(key, lang) {
  const langPair = `en|${lang}`;
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(key)}&langpair=${encodeURIComponent(langPair)}`;
  try {
    const response = await fetch(url);
    if (!response.ok) return null;
    const data = await response.json();
    const translated = data?.responseData?.translatedText;
    if (!translated || typeof translated !== "string") return null;
    if (translated.trim().toLowerCase() === key.trim().toLowerCase()) return null;
    return translated;
  } catch (_err) {
    return null;
  }
}

function getCurrentLang() {
  const lang = localStorage.getItem(STORAGE_KEY) || DEFAULT_LANG;
  return LANGUAGE_META[lang] ? lang : DEFAULT_LANG;
}

function setCurrentLang(lang) {
  const nextLang = LANGUAGE_META[lang] ? lang : DEFAULT_LANG;
  localStorage.setItem(STORAGE_KEY, nextLang);
}

function applyDocumentLanguage(lang) {
  const meta = LANGUAGE_META[lang] || LANGUAGE_META[DEFAULT_LANG];
  document.documentElement.lang = lang;
  document.documentElement.dir = meta.dir;
}

function renderHeader(lang) {
  const headerTarget = document.getElementById("site-header");
  if (!headerTarget) return;
  const page = document.body.dataset.page || "home";
  const copy = I18N[lang] || I18N[DEFAULT_LANG];
  const links = navItems
    .map(([href, key], idx) => `<a href="${href}" class="${key === page ? "active" : ""}">${copy.nav[idx]}</a>`)
    .join("");
  const primaryLanguageCode = lang === "en" ? "ar" : "en";
  const primaryLanguageLabel = LANGUAGE_META[primaryLanguageCode]?.nativeLabel || (primaryLanguageCode === "ar" ? "العربية" : "English");
  const moreLabel = copy.languageMore || "More";
  const languageMenu = LANGUAGE_OPTIONS
    .filter(({ code }) => code !== primaryLanguageCode && code !== lang)
    .map(({ code, nativeLabel }) => `<button class="lang-option ${code === lang ? "active" : ""}" type="button" data-lang="${code}">${nativeLabel}</button>`)
    .join("");

  headerTarget.innerHTML = `
    <header class="site-header">
      <div class="container logo-row">
        <a href="index.html" aria-label="${copy.logoAria}">
          <img src="../images/logo.svg" alt="${copy.logoAlt}" />
        </a>
      </div>
      <div class="container site-nav">
        <button class="nav-toggle" aria-expanded="false" aria-controls="nav-links">${copy.menu}</button>
        <nav id="nav-links" class="nav-links" aria-label="${copy.navAria}">
          ${links}
        </nav>
      </div>
      <div class="lang-corner">
        <details class="lang-dropdown">
          <summary class="lang-switch" id="lang-switch" aria-label="${copy.languageMenuLabel}" title="${copy.languageMenuLabel}">
            <span class="lang-globe" aria-hidden="true">
              <svg viewBox="0 0 24 24" focusable="false">
                <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.7"></circle>
                <path d="M3.8 12h16.4M12 3.3c2.7 2.6 4.2 5.8 4.2 8.7S14.7 18.1 12 20.7M12 3.3c-2.7 2.6-4.2 5.8-4.2 8.7s1.5 6.1 4.2 8.7" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"></path>
              </svg>
            </span>
          </summary>
          <div class="lang-menu" role="menu">
            <button
              class="lang-primary"
              id="lang-primary"
              type="button"
              data-lang="${primaryLanguageCode}"
            >${primaryLanguageLabel}</button>
            <button class="lang-more-toggle" id="lang-more-toggle" type="button">${moreLabel}</button>
            <div class="lang-more-list" id="lang-more-list">
              ${languageMenu}
            </div>
          </div>
        </details>
      </div>
    </header>
  `;

  const toggleBtn = headerTarget.querySelector(".nav-toggle");
  const navLinks = headerTarget.querySelector(".nav-links");
  toggleBtn?.addEventListener("click", () => {
    const expanded = toggleBtn.getAttribute("aria-expanded") === "true";
    toggleBtn.setAttribute("aria-expanded", String(!expanded));
    navLinks.classList.toggle("show");
  });

  const langDropdown = headerTarget.querySelector(".lang-dropdown");
  const moreToggleBtn = headerTarget.querySelector("#lang-more-toggle");
  const moreList = headerTarget.querySelector("#lang-more-list");
  const resetMoreMenu = () => {
    moreList?.classList.remove("show");
    moreToggleBtn?.classList.remove("is-hidden");
  };

  langDropdown?.addEventListener("toggle", () => {
    if (!langDropdown.open) resetMoreMenu();
  });

  const primaryLangBtn = headerTarget.querySelector("#lang-primary");
  primaryLangBtn?.addEventListener("click", () => {
    const nextLang = primaryLangBtn.dataset.lang;
    if (!nextLang || nextLang === getCurrentLang()) return;
    langDropdown?.removeAttribute("open");
    resetMoreMenu();
    setCurrentLang(nextLang);
    applyLanguage(nextLang);
  });

  moreToggleBtn?.addEventListener("click", () => {
    if (!moreList) return;
    moreList.classList.add("show");
    moreToggleBtn.classList.add("is-hidden");
  });

  headerTarget.querySelectorAll(".lang-option").forEach((optionBtn) => {
    optionBtn.addEventListener("click", () => {
      const nextLang = optionBtn.dataset.lang;
      if (!nextLang) return;
      langDropdown?.removeAttribute("open");
      resetMoreMenu();
      if (nextLang === getCurrentLang()) return;
      setCurrentLang(nextLang);
      applyLanguage(nextLang);
    });
  });
}

function renderFooter(lang) {
  const footerTarget = document.getElementById("site-footer");
  if (!footerTarget) return;
  const copy = I18N[lang] || I18N[DEFAULT_LANG];
  footerTarget.innerHTML = `
    <footer class="site-footer">
      <div class="container footer-grid">
        <div>
          <h3>${copy.footerBrand}</h3>
          <p>${copy.footerDesc}</p>
        </div>
        <div>
          <h4>${copy.footerQuick}</h4>
          <ul>
            <li><a href="packages.html">${copy.footerL1}</a></li>
            <li><a href="services.html">${copy.footerL2}</a></li>
            <li><a href="facilities.html">${copy.footerL3}</a></li>
            <li><a href="booking.html">${copy.footerL4}</a></li>
          </ul>
        </div>
        <div>
          <h4>${copy.footerContact}</h4>
          <ul>
            <li>+852 3000 8899</li>
            <li>hello@lovinghomes.hk</li>
            <li>${copy.footerAddress}</li>
            <li>${copy.footerHrs}</li>
          </ul>
        </div>
      </div>
      <div class="copyright">${copy.copyright}</div>
    </footer>
  `;
}

function translateNodeText(text, lang) {
  if (lang === "en") return text;
  const trimmed = text.trim();
  const translated = getTranslationForKey(trimmed, lang);
  if (!trimmed || !translated) return text;
  const prefix = text.match(/^\s*/)?.[0] || "";
  const suffix = text.match(/\s*$/)?.[0] || "";
  return `${prefix}${translated}${suffix}`;
}

async function hydrateMissingTranslations(lang, pendingTextNodes, pendingPlaceholders, jobId) {
  if (!REMOTE_TRANSLATABLE_LANGS.has(lang)) return;
  const pendingKeys = Array.from(new Set([
    ...pendingTextNodes.keys(),
    ...pendingPlaceholders.keys()
  ]));

  if (!pendingKeys.length) return;

  for (const key of pendingKeys) {
    if (jobId !== activeTranslationJob || getCurrentLang() !== lang) return;
    if (getTranslationForKey(key, lang)) continue;

    const translated = await fetchRemoteTranslation(key, lang);
    if (!translated) continue;
    setCachedTranslation(key, lang, translated);
  }

  persistTranslationCache();
  if (jobId !== activeTranslationJob || getCurrentLang() !== lang) return;

  pendingTextNodes.forEach((nodes, key) => {
    const translated = getTranslationForKey(key, lang);
    if (!translated) return;
    nodes.forEach((node) => {
      if (node.__enText === undefined) return;
      node.textContent = translateNodeText(node.__enText, lang);
    });
  });

  pendingPlaceholders.forEach((elements, key) => {
    const translated = getTranslationForKey(key, lang);
    if (!translated) return;
    elements.forEach((el) => {
      if (el.__enPlaceholder === undefined) return;
      el.setAttribute("placeholder", translateNodeText(el.__enPlaceholder, lang).trim());
    });
  });
}

function translatePageContent(lang) {
  activeTranslationJob += 1;
  const currentJob = activeTranslationJob;
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const nodes = [];
  const pendingTextNodes = new Map();
  const pendingPlaceholders = new Map();

  while (walker.nextNode()) {
    const node = walker.currentNode;
    const parent = node.parentElement;
    if (!parent) continue;
    if (parent.closest("#site-header, #site-footer, script, style")) continue;
    nodes.push(node);
  }

  nodes.forEach((node) => {
    if (node.__enText === undefined) node.__enText = node.textContent;
    node.textContent = lang === "en" ? node.__enText : translateNodeText(node.__enText, lang);

    if (lang !== "en") {
      const key = (node.__enText || "").trim();
      const hasTranslation = !!getTranslationForKey(key, lang);
      if (key && !hasTranslation && REMOTE_TRANSLATABLE_LANGS.has(lang)) {
        const entries = pendingTextNodes.get(key) || [];
        entries.push(node);
        pendingTextNodes.set(key, entries);
      }
    }
  });

  document.querySelectorAll("input[placeholder], textarea[placeholder]").forEach((el) => {
    if (el.__enPlaceholder === undefined) el.__enPlaceholder = el.getAttribute("placeholder") || "";
    el.setAttribute("placeholder", lang === "en" ? el.__enPlaceholder : translateNodeText(el.__enPlaceholder, lang).trim());

    if (lang !== "en") {
      const key = (el.__enPlaceholder || "").trim();
      const hasTranslation = !!getTranslationForKey(key, lang);
      if (key && !hasTranslation && REMOTE_TRANSLATABLE_LANGS.has(lang)) {
        const entries = pendingPlaceholders.get(key) || [];
        entries.push(el);
        pendingPlaceholders.set(key, entries);
      }
    }
  });

  hydrateMissingTranslations(lang, pendingTextNodes, pendingPlaceholders, currentJob);
}

function applyPageTitle(lang) {
  const page = document.body.dataset.page || "home";
  const title = pageTitleMap[page]?.[lang];
  if (title) document.title = title;
}

function getAssistantCopy(lang) {
  return ASSISTANT_COPY[lang] || ASSISTANT_COPY.en;
}

function getVoiceLangCode(lang) {
  const map = {
    ar: "ar-SA",
    en: "en-US",
    zh: "zh-CN",
    tr: "tr-TR",
    es: "es-ES",
    fr: "fr-FR",
    ja: "ja-JP",
    de: "de-DE"
  };
  return map[lang] || "en-US";
}

function getVoiceSettings(lang) {
  const defaults = { rate: 1.12, pitch: 1, volume: 1 };
  const byLang = {
    ar: { rate: 1.08, pitch: 1, volume: 1 },
    en: { rate: 1.14, pitch: 1, volume: 1 },
    zh: { rate: 1.08, pitch: 1, volume: 1 },
    tr: { rate: 1.1, pitch: 1, volume: 1 },
    es: { rate: 1.12, pitch: 1, volume: 1 },
    fr: { rate: 1.1, pitch: 1, volume: 1 },
    ja: { rate: 1.08, pitch: 1, volume: 1 },
    de: { rate: 1.1, pitch: 1, volume: 1 }
  };
  return byLang[lang] || defaults;
}

function getPreferredSpeechVoice(lang) {
  if (!("speechSynthesis" in window)) return null;
  const cacheKey = getVoiceLangCode(lang);
  if (assistantVoiceCache.has(cacheKey)) return assistantVoiceCache.get(cacheKey);

  const voices = window.speechSynthesis.getVoices() || [];
  if (!voices.length) return null;

  const langCode = getVoiceLangCode(lang).toLowerCase();
  const shortLang = langCode.split("-")[0];

  const candidates = voices.filter((voice) => (voice.lang || "").toLowerCase().startsWith(shortLang));
  const ranked = [...candidates].sort((a, b) => {
    const score = (voice) => {
      const name = (voice.name || "").toLowerCase();
      let value = 0;
      if ((voice.lang || "").toLowerCase() === langCode) value += 5;
      if (name.includes("natural")) value += 4;
      if (name.includes("neural")) value += 4;
      if (name.includes("google")) value += 3;
      if (name.includes("microsoft")) value += 3;
      if (!voice.localService) value += 2;
      return value;
    };
    return score(b) - score(a);
  });
  const picked = ranked[0] || voices[0] || null;

  assistantVoiceCache.set(cacheKey, picked);
  return picked;
}

function splitSpeechChunks(text) {
  const cleaned = String(text || "").replace(/\s+/g, " ").trim();
  if (!cleaned) return [];
  if (cleaned.length <= 180) return [cleaned];
  const chunks = [];
  let current = "";
  cleaned.split(/(?<=[\.\!\?،؛,:])\s+/).forEach((part) => {
    const next = current ? `${current} ${part}` : part;
    if (next.length > 180 && current) {
      chunks.push(current.trim());
      current = part;
    } else {
      current = next;
    }
  });
  if (current.trim()) chunks.push(current.trim());
  return chunks;
}

function getVoiceUnsupportedMessage(lang) {
  const messages = {
    ar: "المتصفح الحالي لا يدعم الإدخال الصوتي.",
    en: "Your current browser does not support voice input."
  };
  return messages[lang] || messages.en;
}

function getVoicePermissionMessage(lang) {
  const messages = {
    ar: "تعذّر بدء المحادثة الصوتية. تأكد من السماح بالمايكروفون ثم حاول مرة ثانية.",
    en: "Unable to start voice chat. Please allow microphone access and try again."
  };
  return messages[lang] || messages.en;
}

function loadAssistantProfile() {
  try {
    const raw = localStorage.getItem(ASSISTANT_PROFILE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.name || !parsed?.email) return null;
    return parsed;
  } catch (_err) {
    return null;
  }
}

function saveAssistantProfile(profile) {
  localStorage.setItem(ASSISTANT_PROFILE_KEY, JSON.stringify(profile));
}

function loadMicPermissionFlag() {
  return localStorage.getItem(ASSISTANT_MIC_PERMISSION_KEY) === "1";
}

function setMicPermissionFlag(granted) {
  assistantState.micPermissionGranted = !!granted;
  localStorage.setItem(ASSISTANT_MIC_PERMISSION_KEY, granted ? "1" : "0");
}

function loadAssistantHistory() {
  // Start with a fresh chat after each page load.
  return [];
}

function saveAssistantHistory() {
  // Intentionally no persistence: chat resets on refresh.
  void ASSISTANT_HISTORY_KEY;
}

const ASSISTANT_RESPONSE_TEXT = {
  ar: {
    greeting: "أهلًا وسهلًا! يسعدني أساعدك. خبرني شو بدك تعرف عن أي صفحة أو محتوى داخل الموقع.",
    wellbeing: "الحمدلله تمام! شكرًا لسؤالك. كيف بقدر أخدمك بخصوص الموقع؟",
    thanks: "على الرحب والسعة! إذا حابب، بكمل معك بأي استفسار ثاني داخل الموقع.",
    goodbye: "يسعدني مساعدتك! إذا احتجت أي شيء لاحقًا أنا موجود.",
    capabilities: "أكيد! بقدر أساعدك بكل ما يخص الموقع: الصفحات، المحتوى، الخدمات، السياسات، والتواصل.",
    identity: "أنا المساعد الذكي لموقع Loving Homes، ومهمتي أساعدك بكل المعلومات الموجودة داخل الموقع.",
    booking: "للحجز: ادخل صفحة الحجز، عبّي البيانات، وفريقنا يتواصل معك لتأكيد التفاصيل.",
    packages: "لدينا باقات يومية وكلاسيكية ومميزة. الباقة المميزة مناسبة إذا بدك أعلى مستوى راحة وخدمات إضافية.",
    services: "خدماتنا تشمل إقامة فاخرة، عناية ونظافة، متابعة صحية، نقل آمن، وبرامج نشاط يومية.",
    facilities: "المرافق تشمل غرف خاصة، منطقة لعب داخلية، حديقة خارجية، صالون عناية، ومراقبة 24/7.",
    contact: "تقدر تتواصل معنا من صفحة التواصل، أو ترسل طلب حجز مباشرة وسنرد عليك بسرعة.",
    policies: "تفاصيل الإلغاء والاسترجاع ومتطلبات التطعيم موجودة بوضوح في صفحة السياسات.",
    outOfScope: "بعتذر، أقدر أساعد فقط بالمعلومات الموجودة داخل موقع Loving Homes.",
    fallback: "أكيد. بقدر أساعدك بأي شيء داخل الموقع. اكتب سؤالك بشكل أدق وأنا معك."
  },
  en: {
    greeting: "Welcome! I am happy to help. Ask me anything about any page or content on this website.",
    wellbeing: "I am doing great, thanks for asking. How can I help you with the website?",
    thanks: "You're welcome! I am here if you need anything else about the website.",
    goodbye: "Glad I could help. I am here whenever you need me again.",
    capabilities: "Sure. I can help with all website pages and content, including services, policies, and contact details.",
    identity: "I am the Loving Homes website assistant, and I help with information available inside this website.",
    booking: "For booking: open the Booking page, submit the form, and our team will contact you to confirm details.",
    packages: "We offer Daily, Classic, and Premium packages. Premium is best if you want the highest comfort and extras.",
    services: "Our services include premium boarding, grooming, healthcare support, secure transport, and daily activities.",
    facilities: "Facilities include private rooms, indoor play zone, outdoor park, grooming salon, and 24/7 monitoring.",
    contact: "You can contact us from the Contact page, or send a booking request and our team will respond quickly.",
    policies: "Cancellation, refund, and vaccination requirements are clearly listed on the Policies page.",
    outOfScope: "Sorry, I can only help with information available inside the Loving Homes website.",
    fallback: "Sure. I can help with anything inside this website. Ask your question with a bit more detail."
  },
  zh: {
    booking: "预订方式：进入预订页面并提交表单，我们的团队会尽快联系您确认细节。",
    packages: "我们有每日、经典和高级套餐。若您需要更高舒适度与附加服务，推荐高级套餐。",
    services: "我们的服务包括豪华寄养、美容护理、健康支持、安全接送和每日活动。",
    facilities: "设施包括独立房间、室内游乐区、户外公园、美容沙龙和 24/7 监控。",
    contact: "您可通过联系页面联系我们，或直接提交预订申请，我们会尽快回复。",
    policies: "取消、退款和疫苗要求等信息可在政策页面查看。",
    outOfScope: "抱歉，我只能回答 Loving Homes 网站内的信息。",
    fallback: "我可以帮助您了解预订、套餐、服务、设施、政策和联系方式。请具体提问。"
  },
  tr: {
    booking: "Rezervasyon için Rezervasyon sayfasına gidip formu doldurun; ekibimiz detayları onaylamak için size döner.",
    packages: "Günlük, Klasik ve Premium paketlerimiz var. En yüksek konfor ve ek hizmetler için Premium önerilir.",
    services: "Hizmetlerimiz: premium konaklama, bakım, sağlık desteği, güvenli ulaşım ve günlük aktiviteler.",
    facilities: "Tesislerimizde özel odalar, kapalı oyun alanı, açık park, bakım salonu ve 7/24 takip bulunur.",
    contact: "İletişim sayfasından bize ulaşabilir veya doğrudan rezervasyon talebi gönderebilirsiniz.",
    policies: "İptal, iade ve aşı gereksinimleri Politika sayfasında yer alır.",
    outOfScope: "Üzgünüm, sadece Loving Homes web sitesindeki bilgiler hakkında yardımcı olabilirim.",
    fallback: "Rezervasyon, paketler, hizmetler, tesisler, politikalar veya iletişim hakkında yardımcı olabilirim."
  },
  es: {
    booking: "Para reservar: entra en la página de reservas, completa el formulario y nuestro equipo te contactará.",
    packages: "Ofrecemos paquetes Diario, Clásico y Premium. Premium es ideal si deseas mayor confort y extras.",
    services: "Nuestros servicios incluyen hospedaje premium, grooming, soporte de salud, transporte seguro y actividades diarias.",
    facilities: "Las instalaciones incluyen habitaciones privadas, zona de juego interior, parque exterior, salón de grooming y monitoreo 24/7.",
    contact: "Puedes contactarnos desde la página de contacto o enviar una solicitud de reserva.",
    policies: "Las políticas de cancelación, reembolso y vacunación están en la página de políticas.",
    outOfScope: "Lo siento, solo puedo ayudar con información dentro del sitio de Loving Homes.",
    fallback: "Puedo ayudarte con reservas, paquetes, servicios, instalaciones, políticas o contacto."
  },
  fr: {
    booking: "Pour réserver : ouvrez la page Réservation, envoyez le formulaire et notre équipe vous contactera rapidement.",
    packages: "Nous proposons les forfaits Daily, Classic et Premium. Premium est idéal pour plus de confort et d'options.",
    services: "Nos services incluent hébergement premium, toilettage, suivi santé, transport sécurisé et activités quotidiennes.",
    facilities: "Les installations incluent chambres privées, zone de jeu intérieure, parc extérieur, salon de toilettage et surveillance 24/7.",
    contact: "Vous pouvez nous contacter via la page Contact ou envoyer une demande de réservation.",
    policies: "Les conditions d'annulation, remboursement et vaccination sont sur la page Politiques.",
    outOfScope: "Désolé, je peux aider uniquement avec les informations du site Loving Homes.",
    fallback: "Je peux vous aider sur la réservation, les forfaits, les services, les installations, les politiques et le contact."
  },
  ja: {
    booking: "予約は予約ページでフォームを送信してください。チームが詳細確認のためご連絡します。",
    packages: "デイリー、クラシック、プレミアムのプランがあります。より高い快適性ならプレミアムがおすすめです。",
    services: "サービスには高級宿泊、グルーミング、健康サポート、安全送迎、日々のアクティビティが含まれます。",
    facilities: "施設には個室、屋内プレイゾーン、屋外パーク、グルーミングサロン、24時間監視があります。",
    contact: "お問い合わせページ、または予約リクエストページからご連絡いただけます。",
    policies: "キャンセル・返金・ワクチン要件はポリシーページで確認できます。",
    outOfScope: "申し訳ありません。Loving Homes サイト内の情報のみご案内できます。",
    fallback: "予約、プラン、サービス、施設、ポリシー、お問い合わせについてご案内できます。"
  },
  de: {
    booking: "Für Buchungen: Öffnen Sie die Buchungsseite, senden Sie das Formular, und unser Team meldet sich zur Bestätigung.",
    packages: "Wir bieten Daily-, Classic- und Premium-Pakete. Premium passt am besten für maximalen Komfort und Extras.",
    services: "Unsere Leistungen umfassen Premium-Unterbringung, Pflege, Gesundheitsunterstützung, sicheren Transport und tägliche Aktivitäten.",
    facilities: "Zu den Einrichtungen gehören Privatzimmer, Indoor-Spielbereich, Outdoor-Park, Pflegesalon und 24/7-Überwachung.",
    contact: "Sie können uns über die Kontaktseite erreichen oder direkt eine Buchungsanfrage senden.",
    policies: "Storno-, Rückerstattungs- und Impfanforderungen finden Sie auf der Richtlinien-Seite.",
    outOfScope: "Entschuldigung, ich kann nur zu Informationen innerhalb der Loving Homes Website helfen.",
    fallback: "Ich kann bei Buchung, Paketen, Leistungen, Einrichtungen, Richtlinien und Kontakt helfen."
  }
};

const ASSISTANT_TOPIC_LINKS = {
  booking: [{ href: "booking.html", labelKey: "booking" }],
  packages: [{ href: "packages.html", labelKey: "packages" }],
  services: [{ href: "services.html", labelKey: "services" }],
  facilities: [{ href: "facilities.html", labelKey: "facilities" }],
  contact: [{ href: "contact.html", labelKey: "contact" }],
  policies: [{ href: "policies.html", labelKey: "policies" }]
};

const ASSISTANT_INTENT_LEXICON = {
  booking: [
    "حجز", "احجز", "احجزلي", "ابغى احجز", "بدي احجز", "كيف احجز", "طريقة الحجز", "موعد الحجز",
    "book", "booking", "reserve", "reservation", "book now", "request booking",
    "预订", "予約", "rezervasyon", "rezerv", "reserva", "reservar", "buchung", "buchen"
  ],
  packages: [
    "باقه", "الباقه", "الباقات", "افضل باقه", "شو افضل باقه", "اسعار", "السعر", "تكلفه", "كم السعر",
    "package", "packages", "pricing", "price", "cost", "best package", "plan",
    "套餐", "パッケージ", "paket", "paketler", "paquete", "forfait", "preise", "pakete"
  ],
  services: [
    "خدمه", "الخدمات", "شو الخدمات", "العنايه", "تنظيف", "نقل", "دعم صحي", "تدريب",
    "service", "services", "grooming", "transport", "healthcare", "care", "activity programs",
    "服务", "サービス", "hizmet", "servicio", "services offerts", "leistungen"
  ],
  facilities: [
    "مرافق", "المرافق", "الغرف", "غرف", "منطقه لعب", "حديقه", "صالون", "مراقبه", "مكان الاقامه",
    "facility", "facilities", "rooms", "private room", "play zone", "outdoor park", "monitoring",
    "设施", "施設", "tesis", "instalaciones", "installations", "einrichtungen"
  ],
  contact: [
    "تواصل", "اتواصل", "الاتصال", "كيف اوصل", "رقم", "بريد", "ايميل", "العنوان", "اتصال",
    "contact", "phone", "email", "address", "call", "reach you",
    "联系", "お問い合わせ", "iletisim", "contacto", "contactez", "kontakt"
  ],
  policies: [
    "سياسه", "السياسات", "الالغاء", "الغاء", "استرجاع", "تطعيم", "شروط", "قوانين",
    "policy", "policies", "cancel", "cancellation", "refund", "vaccination", "terms",
    "政策", "ポリシー", "politik", "politicas", "politiques", "richtlinien"
  ],
  greeting: [
    "مرحبا", "اهلا", "هلا", "السلام عليكم", "هاي", "صباح الخير", "مساء الخير",
    "hi", "hello", "hey", "good morning", "good evening",
    "你好", "こんにちは", "merhaba", "hola", "bonjour", "hallo"
  ],
  wellbeing: [
    "كيفك", "كيف الحال", "شلونك", "اخبارك", "عامل ايه",
    "how are you", "how are u", "hows it going", "you good",
    "你好吗", "お元気", "nasilsin", "que tal", "ca va", "wie gehts"
  ],
  thanks: [
    "شكرا", "يسلمو", "مشكور", "يعطيك العافيه",
    "thanks", "thank you", "thx",
    "谢谢", "ありがとう", "tesekkur", "gracias", "merci", "danke"
  ],
  goodbye: [
    "مع السلامه", "سلام", "باي", "الى اللقاء",
    "bye", "goodbye", "see you", "later",
    "再见", "さようなら", "gorusuruz", "adios", "au revoir", "tschuss"
  ],
  capabilities: [
    "شو بتقدر", "شو تساعد", "كيف تساعدني", "ماذا تستطيع", "شو ممكن",
    "what can you", "how can you help", "capabilities", "help me with",
    "能做什么", "何ができる", "ne yapabilirsin", "que puedes", "que pouvez", "was kannst du"
  ],
  identity: [
    "مين انت", "من انت", "شو انت",
    "who are you", "what are you",
    "你是谁", "あなたは誰", "sen kimsin", "quien eres", "qui es tu", "wer bist du"
  ],
  outOfScope: [
    "الطقس", "اخبار", "سياسه", "وظيفه", "برمجه", "حل واجب", "بيتكوين",
    "weather", "news", "politics", "stocks", "crypto", "bitcoin", "programming", "homework", "recipe", "movie", "music"
  ]
};

const ASSISTANT_INTENT_PRIORITY = [
  "booking",
  "packages",
  "services",
  "facilities",
  "contact",
  "policies",
  "wellbeing",
  "thanks",
  "goodbye",
  "capabilities",
  "identity",
  "greeting",
  "outOfScope"
];

function getAssistantLinkLabel(lang, key) {
  const labels = {
    ar: {
      booking: "صفحة الحجز",
      packages: "صفحة الباقات",
      services: "صفحة الخدمات",
      facilities: "صفحة المرافق",
      contact: "صفحة التواصل",
      policies: "صفحة السياسات"
    },
    en: {
      booking: "Booking Page",
      packages: "Packages Page",
      services: "Services Page",
      facilities: "Facilities Page",
      contact: "Contact Page",
      policies: "Policies Page"
    }
  };
  const lookup = labels[lang] || labels.en;
  return lookup[key] || key;
}

function detectAssistantIntent(question) {
  const raw = String(question || "").toLowerCase().trim();
  const normalized = raw
    .replace(/[أإآ]/g, "ا")
    .replace(/[ة]/g, "ه")
    .replace(/[ى]/g, "ي")
    .replace(/[ؤ]/g, "و")
    .replace(/[ئ]/g, "ي")
    .replace(/ـ/g, "")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();

  const tokenSet = new Set(normalized.split(" ").filter(Boolean));
  const tokenVariants = Array.from(tokenSet).map((token) => ({
    raw: token,
    bare: token.replace(/^ال/, "")
  }));
  const phraseText = ` ${normalized} `;
  const scores = {};

  const normalizeTerm = (value) => String(value || "")
    .toLowerCase()
    .replace(/[أإآ]/g, "ا")
    .replace(/[ة]/g, "ه")
    .replace(/[ى]/g, "ي")
    .replace(/[ؤ]/g, "و")
    .replace(/[ئ]/g, "ي")
    .replace(/ـ/g, "")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();

  const scoreTerm = (term) => {
    const tRaw = normalizeTerm(term);
    const tBare = tRaw.replace(/^ال/, "");
    const t = tRaw;
    if (!t) return 0;
    if (t.includes(" ")) return phraseText.includes(` ${t} `) ? 5 : 0;
    if (tokenSet.has(t)) return 4;

    for (const token of tokenVariants) {
      if (token.bare && tBare && (token.bare === tBare || token.raw === tBare || token.bare === t)) {
        return 4;
      }
      if (t.length >= 3 && (
        token.raw.startsWith(t) ||
        t.startsWith(token.raw) ||
        token.raw.includes(t) ||
        token.bare.startsWith(tBare) ||
        tBare.startsWith(token.bare) ||
        token.bare.includes(tBare)
      )) {
        return 2;
      }
    }
    return 0;
  };

  for (const [intent, terms] of Object.entries(ASSISTANT_INTENT_LEXICON)) {
    let sum = 0;
    terms.forEach((term) => { sum += scoreTerm(term); });
    if (sum > 0) scores[intent] = sum;
  }

  const bestIntent = ASSISTANT_INTENT_PRIORITY.reduce((best, intent) => {
    const current = scores[intent] || 0;
    const previous = scores[best] || 0;
    return current > previous ? intent : best;
  }, "fallback");

  const bestScore = scores[bestIntent] || 0;
  if (bestScore >= 4) {
    if (bestIntent === "outOfScope") return { intent: "outOfScope", inScope: false };
    return { intent: bestIntent, inScope: true };
  }

  if ((scores.outOfScope || 0) > 0) return { intent: "outOfScope", inScope: false };
  return { intent: "fallback", inScope: true };
}

function getAssistantReplyPayload(question, lang) {
  const locale = ASSISTANT_RESPONSE_TEXT[lang] || ASSISTANT_RESPONSE_TEXT.en;
  const { intent } = detectAssistantIntent(question);
  const resolveText = (key) => locale[key] || ASSISTANT_RESPONSE_TEXT.en[key] || locale.fallback || ASSISTANT_RESPONSE_TEXT.en.fallback;

  if (intent === "outOfScope") {
    return { text: resolveText("outOfScope"), links: [] };
  }

  if (["greeting", "wellbeing", "thanks", "goodbye", "capabilities", "identity"].includes(intent)) {
    return { text: resolveText(intent), links: [] };
  }

  if (intent in ASSISTANT_TOPIC_LINKS) {
    const links = ASSISTANT_TOPIC_LINKS[intent].map((item) => ({
      href: item.href,
      label: getAssistantLinkLabel(lang, item.labelKey)
    }));
    return {
      text: resolveText(intent),
      links
    };
  }

  return { text: resolveText("fallback"), links: [] };
}

function appendAssistantMessage(role, message, links = []) {
  const messages = document.getElementById("lh-assistant-messages");
  if (!messages) return;

  const row = document.createElement("div");
  row.className = `lh-assistant-row ${role === "user" ? "is-user" : "is-bot"}`;

  const bubble = document.createElement("div");
  bubble.className = `lh-assistant-bubble ${role === "user" ? "is-user" : "is-bot"}`;
  bubble.textContent = message;
  row.appendChild(bubble);

  if (role === "bot" && Array.isArray(links) && links.length) {
    const linksWrap = document.createElement("div");
    linksWrap.className = "lh-assistant-links";
    links.forEach((item) => {
      if (!item?.href || !item?.label) return;
      const anchor = document.createElement("a");
      anchor.href = item.href;
      anchor.textContent = item.label;
      linksWrap.appendChild(anchor);
    });
    bubble.appendChild(linksWrap);
  }

  messages.appendChild(row);
  messages.scrollTop = messages.scrollHeight;
}

function setAssistantStatus(message = "") {
  const status = document.getElementById("lh-assistant-status");
  if (!status) return;
  status.textContent = message;
  status.hidden = !message;
}

function setAssistantVoiceButtonLabels(copy) {
  const voiceBtn = document.getElementById("lh-assistant-voice-inline");
  if (voiceBtn) {
    const isListening = assistantState.isListening;
    voiceBtn.innerHTML = isListening
      ? '<span class="lh-voice-icon" aria-hidden="true">■</span>'
      : '<span class="lh-voice-icon" aria-hidden="true">🎤</span>';
    voiceBtn.setAttribute("aria-label", isListening ? copy.micStop : copy.micStart);
    voiceBtn.setAttribute("title", isListening ? copy.micStop : copy.micStart);
    voiceBtn.classList.toggle("is-listening", isListening);
  }
}

function speakAssistantText(text) {
  if (!assistantState.isVoiceMode || !("speechSynthesis" in window)) return;
  const chunks = splitSpeechChunks(text);
  if (!chunks.length) return;

  const lang = assistantState.currentLang;
  const langCode = getVoiceLangCode(lang);
  const settings = getVoiceSettings(lang);
  const selectedVoice = getPreferredSpeechVoice(lang);

  window.speechSynthesis.cancel();

  const speakChunk = (index) => {
    if (index >= chunks.length) return;
    const utterance = new SpeechSynthesisUtterance(chunks[index]);
    utterance.lang = langCode;
    utterance.rate = settings.rate;
    utterance.pitch = settings.pitch;
    utterance.volume = settings.volume;
    if (selectedVoice) utterance.voice = selectedVoice;
    utterance.onend = () => speakChunk(index + 1);
    window.speechSynthesis.speak(utterance);
  };

  speakChunk(0);
}

async function handleAssistantQuestion(question, lang) {
  if (!assistantState.sessionReady || assistantState.pending) return;
  const copy = getAssistantCopy(lang);
  assistantState.pending = true;
  appendAssistantMessage("user", question);

  assistantState.history.push({ role: "user", content: question, ts: Date.now() });
  saveAssistantHistory();
  setAssistantStatus(copy.thinking);
  await new Promise((resolve) => setTimeout(resolve, 220));
  const result = getAssistantReplyPayload(question, lang);
  setAssistantStatus("");
  assistantState.pending = false;

  appendAssistantMessage("bot", result.text, result.links || []);
  assistantState.history.push({ role: "assistant", content: result.text, ts: Date.now() });
  saveAssistantHistory();
  speakAssistantText(result.text);
}

function hydrateAssistantHistoryToUI() {
  const messages = document.getElementById("lh-assistant-messages");
  if (!messages) return;
  messages.innerHTML = "";
  assistantState.history.forEach((item) => {
    appendAssistantMessage(item.role === "assistant" ? "bot" : "user", item.content);
  });
}

function validateAssistantProfile(name, email) {
  if (!name || !email) return "required";
  const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  if (!isValidEmail) return "invalidEmail";
  return "";
}

function getSpeechRecognitionCtor() {
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

function stopVoiceRecognition() {
  if (!assistantState.recognition) return;
  assistantState.isListening = false;
  assistantState.recognition.stop();
}

async function ensureMicrophonePermission() {
  if (assistantState.micPermissionGranted) return true;

  try {
    if (navigator.permissions?.query) {
      const status = await navigator.permissions.query({ name: "microphone" });
      if (status.state === "granted") {
        setMicPermissionFlag(true);
        return true;
      }
    }
  } catch (_err) {
    // Continue to explicit getUserMedia request.
  }

  if (!navigator.mediaDevices?.getUserMedia) return true;
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    stream.getTracks().forEach((track) => track.stop());
    setMicPermissionFlag(true);
    return true;
  } catch (_err) {
    setAssistantStatus(getVoicePermissionMessage(assistantState.currentLang));
    return false;
  }
}

async function startVoiceRecognition() {
  const SpeechCtor = getSpeechRecognitionCtor();
  const copy = getAssistantCopy(assistantState.currentLang);
  if (!SpeechCtor) {
    setAssistantStatus(getVoiceUnsupportedMessage(assistantState.currentLang));
    return;
  }

  const hasPermission = await ensureMicrophonePermission();
  if (!hasPermission) return;

  if (!assistantState.recognition) {
    const recognition = new SpeechCtor();
    recognition.lang = getVoiceLangCode(assistantState.currentLang);
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    assistantState.recognition = recognition;

    recognition.addEventListener("result", (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript?.trim() || "";
      if (!transcript) return;
      const input = document.getElementById("lh-assistant-input");
      if (input) input.value = transcript;
      handleAssistantQuestion(transcript, assistantState.currentLang).finally(() => {
        const latestInput = document.getElementById("lh-assistant-input");
        if (latestInput) latestInput.value = "";
      });
    });

    recognition.addEventListener("end", () => {
      assistantState.isListening = false;
      const langCopy = getAssistantCopy(assistantState.currentLang);
      setAssistantStatus("");
      setAssistantVoiceButtonLabels(langCopy);
    });

    recognition.addEventListener("error", () => {
      assistantState.isListening = false;
      setAssistantStatus(getVoicePermissionMessage(assistantState.currentLang));
      setAssistantVoiceButtonLabels(getAssistantCopy(assistantState.currentLang));
    });
  } else {
    assistantState.recognition.lang = getVoiceLangCode(assistantState.currentLang);
  }

  assistantState.isListening = true;
  setAssistantStatus(copy.listening);
  setAssistantVoiceButtonLabels(copy);
  try {
    assistantState.recognition.start();
  } catch (_err) {
    assistantState.isListening = false;
    setAssistantStatus(getVoicePermissionMessage(assistantState.currentLang));
    setAssistantVoiceButtonLabels(getAssistantCopy(assistantState.currentLang));
  }
}

function updateAssistantLanguage(lang) {
  const copy = getAssistantCopy(lang);
  assistantState.currentLang = lang;

  const panelTitle = document.getElementById("lh-assistant-title");
  const panelSubtitle = document.getElementById("lh-assistant-subtitle");
  const input = document.getElementById("lh-assistant-input");
  const sendBtn = document.getElementById("lh-assistant-send");
  const toggleBtn = document.getElementById("lh-assistant-toggle");
  const closeBtn = document.getElementById("lh-assistant-close");
  const onboardingTitle = document.getElementById("lh-assistant-onboarding-title");
  const onboardingHint = document.getElementById("lh-assistant-onboarding-hint");
  const nameLabel = document.getElementById("lh-assistant-name-label");
  const emailLabel = document.getElementById("lh-assistant-email-label");
  const startBtn = document.getElementById("lh-assistant-start");
  const scopeNotice = document.getElementById("lh-assistant-scope");
  const privacyNotice = document.getElementById("lh-assistant-privacy");

  if (panelTitle) panelTitle.textContent = copy.title;
  if (panelSubtitle) panelSubtitle.textContent = copy.subtitle;
  if (input) input.placeholder = copy.inputPlaceholder;
  if (sendBtn) sendBtn.textContent = copy.send;
  if (toggleBtn) toggleBtn.setAttribute("aria-label", copy.openLabel);
  if (closeBtn) closeBtn.setAttribute("aria-label", copy.closeLabel);
  if (onboardingTitle) onboardingTitle.textContent = copy.onboardingTitle;
  if (onboardingHint) onboardingHint.textContent = copy.onboardingHint;
  if (nameLabel) nameLabel.textContent = copy.nameLabel;
  if (emailLabel) emailLabel.textContent = copy.emailLabel;
  if (startBtn) startBtn.textContent = copy.startChat;
  if (scopeNotice) scopeNotice.textContent = copy.scopeNotice;
  if (privacyNotice) privacyNotice.textContent = copy.privacyNotice;

  document.querySelectorAll(".lh-assistant-quick").forEach((btn) => {
    const key = btn.getAttribute("data-key");
    if (key && copy.quick?.[key]) btn.textContent = copy.quick[key];
  });

  setAssistantVoiceButtonLabels(copy);

  if (!assistantState.hasGreeting) {
    appendAssistantMessage("bot", copy.greeting);
    assistantState.hasGreeting = true;
    assistantState.history.push({ role: "assistant", content: copy.greeting, ts: Date.now() });
    saveAssistantHistory();
  }

  if (assistantState.recognition) {
    assistantState.recognition.lang = getVoiceLangCode(lang);
  }
}

function initSmartAssistant(lang) {
  if (!assistantState.initialized) {
    const assistantRoot = document.createElement("div");
    assistantRoot.id = "lh-assistant";
    assistantRoot.innerHTML = `
      <button id="lh-assistant-toggle" class="lh-assistant-toggle" type="button">
        <svg class="lh-assistant-toggle-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path d="M12 3.7a7.8 7.8 0 0 0-7.8 7.8c0 2.15.87 4.12 2.29 5.55v3.25l3.36-1.94A7.78 7.78 0 0 0 12 19.3a7.8 7.8 0 0 0 0-15.6Z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"></path>
          <circle cx="9.35" cy="11.5" r="1.05" fill="currentColor"></circle>
          <circle cx="12" cy="11.5" r="1.05" fill="currentColor"></circle>
          <circle cx="14.65" cy="11.5" r="1.05" fill="currentColor"></circle>
        </svg>
      </button>
      <section id="lh-assistant-panel" class="lh-assistant-panel" hidden>
        <header class="lh-assistant-header">
          <div>
            <h3 id="lh-assistant-title"></h3>
            <p id="lh-assistant-subtitle"></p>
          </div>
          <button id="lh-assistant-close" class="lh-assistant-close" type="button">×</button>
        </header>
        <div id="lh-assistant-onboarding" class="lh-assistant-onboarding">
          <h4 id="lh-assistant-onboarding-title"></h4>
          <p id="lh-assistant-onboarding-hint"></p>
          <form id="lh-assistant-profile-form" class="lh-assistant-profile-form">
            <label id="lh-assistant-name-label" for="lh-assistant-name"></label>
            <input id="lh-assistant-name" type="text" autocomplete="name" />
            <label id="lh-assistant-email-label" for="lh-assistant-email"></label>
            <input id="lh-assistant-email" type="email" autocomplete="email" />
            <button id="lh-assistant-start" type="submit"></button>
          </form>
          <p id="lh-assistant-onboarding-error" class="lh-assistant-status" hidden></p>
          <p id="lh-assistant-scope" class="lh-assistant-note"></p>
          <p id="lh-assistant-privacy" class="lh-assistant-note"></p>
        </div>
        <div id="lh-assistant-chat" hidden>
          <div id="lh-assistant-messages" class="lh-assistant-messages"></div>
          <div id="lh-assistant-status" class="lh-assistant-status" hidden></div>
          <div class="lh-assistant-quick-wrap">
            <button class="lh-assistant-quick" type="button" data-key="booking"></button>
            <button class="lh-assistant-quick" type="button" data-key="packages"></button>
            <button class="lh-assistant-quick" type="button" data-key="contact"></button>
          </div>
          <form id="lh-assistant-form" class="lh-assistant-form">
            <input id="lh-assistant-input" type="text" autocomplete="off" />
            <button id="lh-assistant-voice-inline" class="lh-assistant-voice-inline" type="button"></button>
            <button id="lh-assistant-send" type="submit"></button>
          </form>
        </div>
      </section>
    `;
    document.body.appendChild(assistantRoot);

    const toggleBtn = document.getElementById("lh-assistant-toggle");
    const panel = document.getElementById("lh-assistant-panel");
    const closeBtn = document.getElementById("lh-assistant-close");
    const form = document.getElementById("lh-assistant-form");
    const input = document.getElementById("lh-assistant-input");
    const onboarding = document.getElementById("lh-assistant-onboarding");
    const chat = document.getElementById("lh-assistant-chat");
    const profileForm = document.getElementById("lh-assistant-profile-form");
    const nameInput = document.getElementById("lh-assistant-name");
    const emailInput = document.getElementById("lh-assistant-email");
    const onboardingError = document.getElementById("lh-assistant-onboarding-error");
    const voiceInlineBtn = document.getElementById("lh-assistant-voice-inline");

    assistantState.micPermissionGranted = loadMicPermissionFlag();

    const setAssistantPanelOpen = (isOpen) => {
      assistantState.open = !!isOpen;
      if (panel) {
        panel.hidden = !assistantState.open;
        panel.setAttribute("aria-hidden", assistantState.open ? "false" : "true");
      }
      assistantRoot.classList.toggle("is-open", assistantState.open);
      if (!assistantState.open) assistantState.lastClosedAt = Date.now();
      if (assistantState.open) {
        if (assistantState.sessionReady) {
          input?.focus();
        } else {
          nameInput?.focus();
        }
      } else if (assistantState.isListening) {
        stopVoiceRecognition();
      }
    };

    const closeAssistantPanel = () => {
      setAssistantPanelOpen(false);
      if (panel) {
        panel.hidden = true;
        panel.setAttribute("aria-hidden", "true");
      }
      assistantRoot.classList.remove("is-open");
    };

    const profile = loadAssistantProfile();
    if (profile?.name && profile?.email) {
      assistantState.sessionReady = true;
      if (onboarding) onboarding.hidden = true;
      if (chat) chat.hidden = false;
      assistantState.history = loadAssistantHistory();
      hydrateAssistantHistoryToUI();
      assistantState.hasGreeting = assistantState.history.some((item) => item.role === "assistant");
    } else {
      assistantState.sessionReady = false;
      if (onboarding) onboarding.hidden = false;
      if (chat) chat.hidden = true;
      if (nameInput) nameInput.value = profile?.name || "";
      if (emailInput) emailInput.value = profile?.email || "";
    }

    toggleBtn?.addEventListener("click", () => {
      if (Date.now() - assistantState.lastClosedAt < 260) return;
      setAssistantPanelOpen(!assistantState.open);
    });

    closeBtn?.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      closeAssistantPanel();
    });

    closeBtn?.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      event.stopPropagation();
      closeAssistantPanel();
    });

    closeBtn?.addEventListener("touchstart", (event) => {
      event.preventDefault();
      event.stopPropagation();
      closeAssistantPanel();
    }, { passive: false });

    assistantRoot.addEventListener("click", (event) => {
      if (event.target.closest("#lh-assistant-close")) {
        event.preventDefault();
        event.stopPropagation();
        closeAssistantPanel();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && assistantState.open) {
        closeAssistantPanel();
      }
    });

    document.querySelectorAll(".lh-assistant-quick").forEach((btn) => {
      btn.addEventListener("click", async () => {
        if (!assistantState.sessionReady) return;
        const key = btn.getAttribute("data-key");
        const copy = getAssistantCopy(assistantState.currentLang);
        const question = key && copy.quick?.[key] ? copy.quick[key] : "";
        if (!question) return;
        await handleAssistantQuestion(question, assistantState.currentLang);
      });
    });

    profileForm?.addEventListener("submit", (event) => {
      event.preventDefault();
      const copy = getAssistantCopy(assistantState.currentLang);
      const name = (nameInput?.value || "").trim();
      const email = (emailInput?.value || "").trim();
      const validationError = validateAssistantProfile(name, email);
      if (validationError) {
        if (onboardingError) {
          onboardingError.hidden = false;
          onboardingError.textContent = copy[validationError] || copy.requiredError;
        }
        return;
      }

      saveAssistantProfile({ name, email });
      assistantState.sessionReady = true;
      if (onboarding) onboarding.hidden = true;
      if (chat) chat.hidden = false;
      if (onboardingError) {
        onboardingError.hidden = true;
        onboardingError.textContent = "";
      }
      setAssistantStatus("");
      input?.focus();
      if (!assistantState.hasGreeting) updateAssistantLanguage(assistantState.currentLang);
    });

    form?.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (!input || !assistantState.sessionReady) return;
      const question = input.value.trim();
      if (!question) return;
      await handleAssistantQuestion(question, assistantState.currentLang);
      input.value = "";
    });

    voiceInlineBtn?.addEventListener("click", async () => {
      if (!assistantState.sessionReady) return;
      if (!assistantState.isVoiceMode) {
        assistantState.isVoiceMode = true;
      }
      setAssistantVoiceButtonLabels(getAssistantCopy(assistantState.currentLang));
      if (assistantState.isListening) {
        stopVoiceRecognition();
      } else {
        await startVoiceRecognition();
      }
    });

    assistantState.initialized = true;
  }

  updateAssistantLanguage(lang);
}

function applyLanguage(lang) {
  const safeLang = LANGUAGE_META[lang] ? lang : DEFAULT_LANG;
  applyDocumentLanguage(safeLang);
  renderHeader(safeLang);
  renderFooter(safeLang);
  translatePageContent(safeLang);
  applyPageTitle(safeLang);
  initSmartAssistant(safeLang);
  document.dispatchEvent(new Event("lh:language-applied"));
}

function shouldHandlePageTransitionClick(event, anchor) {
  if (!anchor) return false;
  if (event.defaultPrevented) return false;
  if (event.button !== 0) return false;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return false;
  if (anchor.hasAttribute("download")) return false;
  const rel = (anchor.getAttribute("rel") || "").toLowerCase();
  if (rel.includes("external")) return false;
  const target = (anchor.getAttribute("target") || "").toLowerCase();
  if (target && target !== "_self") return false;

  const href = anchor.getAttribute("href") || "";
  if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) return false;

  const url = new URL(anchor.href, window.location.href);
  const isSameOrigin = url.origin === window.location.origin;
  if (!isSameOrigin) return false;
  const isSamePath = url.pathname === window.location.pathname;
  if (isSamePath && url.search === window.location.search) return false;
  return true;
}

function initPageTransitions() {
  const transitionLayer = document.createElement("div");
  transitionLayer.id = "page-transition-overlay";
  transitionLayer.setAttribute("aria-hidden", "true");
  document.body.appendChild(transitionLayer);

  document.body.classList.add("page-transition-ready", "page-pre-enter");
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      document.body.classList.remove("page-pre-enter");
    });
  });

  let leaving = false;
  document.addEventListener("click", (event) => {
    const anchor = event.target.closest("a[href]");
    if (!shouldHandlePageTransitionClick(event, anchor)) return;
    if (leaving) return;

    event.preventDefault();
    leaving = true;
    document.body.classList.add("page-leaving");
    transitionLayer.classList.add("show");
    const destination = anchor.href;
    playNavigationClickSound(520).finally(() => {
      setTimeout(() => {
        window.location.assign(destination);
      }, 40);
    });
  });
}

function initUISounds() {
  const hoverSelector = ".nav-links a, .btn, button[type='submit'], input[type='submit']";
  const clickSelector = ".btn, button, input[type='submit'], input[type='button'], .lang-switch";

  document.addEventListener("mouseover", (event) => {
    const target = event.target.closest(hoverSelector);
    if (!target) return;
    const from = event.relatedTarget;
    if (from && target.contains(from)) return;
    playSound("buttonHover");
  });

  document.addEventListener("click", (event) => {
    if (event.target.closest("#lh-assistant")) return;
    if (event.target.closest(clickSelector)) {
      playSound("buttonClick");
    }
  });
}

function initReveal() {
  const elements = document.querySelectorAll(".reveal");
  if (!elements.length) return;
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.16 }
  );

  elements.forEach((el) => observer.observe(el));
}

function initFAQ() {
  document.querySelectorAll(".faq-question").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = btn.closest(".faq-item");
      const willOpen = !item.classList.contains("open");
      item.classList.toggle("open");
      if (willOpen) playSound("faqOpen");
    });
  });
}

function initForms() {
  document.querySelectorAll("[data-success-target]").forEach((form) => {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const targetId = form.getAttribute("data-success-target");
      const message = document.getElementById(targetId);
      if (message) message.style.display = "block";
      if (targetId === "booking-success") {
        playSound("bookingSuccess");
      }
      form.reset();
      form.dispatchEvent(new Event("input"));
      form.dispatchEvent(new Event("change"));
    });
  });
}

function initBookingSummary() {
  const form = document.getElementById("booking-form");
  if (!form) return;

  const packageInput = document.getElementById("package");
  const startInput = document.getElementById("start-date");
  const stayDaysInput = document.getElementById("stay-days");
  const endInput = document.getElementById("end-date");
  const dayPriceEl = document.getElementById("summary-price-day");
  const daysEl = document.getElementById("summary-days");
  const subtotalEl = document.getElementById("summary-subtotal");
  const taxEl = document.getElementById("summary-tax");
  const totalEl = document.getElementById("summary-total");
  const hintEl = document.getElementById("summary-hint");
  const summaryValues = document.getElementById("booking-summary-values");

  if (!packageInput || !startInput || !daysEl || !taxEl || !totalEl || !hintEl) {
    return;
  }

  const summaryText = (key) => {
    const lang = getCurrentLang();
    return BOOKING_SUMMARY_TEXTS[lang]?.[key] || BOOKING_SUMMARY_TEXTS.en[key];
  };

  const formatMoney = (value) =>
    new Intl.NumberFormat(document.documentElement.lang || "en", {
      style: "currency",
      currency: BOOKING_CURRENCY,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(value);

  const clearSummary = () => {
    if (dayPriceEl) dayPriceEl.textContent = "-";
    daysEl.textContent = "-";
    if (subtotalEl) subtotalEl.textContent = "-";
    taxEl.textContent = "-";
    totalEl.textContent = "-";
    if (summaryValues) summaryValues.classList.add("is-hidden");
  };

  const updateSummary = () => {
    if (endInput && startInput.value) {
      endInput.min = startInput.value;
    } else if (endInput) {
      endInput.removeAttribute("min");
    }

    const selectedPackage = packageInput.value;
    const startDate = startInput.value ? new Date(`${startInput.value}T00:00:00`) : null;
    const dayPrice = BOOKING_PACKAGE_PRICES[selectedPackage];
    let selectedDays = null;

    if (stayDaysInput) {
      const daysFromInput = Number.parseInt(stayDaysInput.value, 10);
      selectedDays = Number.isFinite(daysFromInput) ? daysFromInput : null;
    } else if (startDate && endInput?.value) {
      const endDate = new Date(`${endInput.value}T00:00:00`);
      const msPerDay = 1000 * 60 * 60 * 24;
      const diffDays = Math.round((endDate.getTime() - startDate.getTime()) / msPerDay);
      selectedDays = diffDays;
    }

    if (!selectedPackage || !startDate || !dayPrice || !selectedDays) {
      clearSummary();
      hintEl.textContent = summaryText("selectDates");
      return;
    }

    if (selectedDays <= 0) {
      clearSummary();
      hintEl.textContent = summaryText("invalidRange");
      return;
    }

    const subtotal = dayPrice * selectedDays;
    const tax = subtotal * BOOKING_TAX_RATE;
    const finalTotal = subtotal + tax;

    if (dayPriceEl) dayPriceEl.textContent = formatMoney(dayPrice);
    daysEl.textContent = `${selectedDays}`;
    if (subtotalEl) subtotalEl.textContent = formatMoney(subtotal);
    taxEl.textContent = formatMoney(tax);
    totalEl.textContent = formatMoney(finalTotal);
    hintEl.textContent = summaryText("estimated");
    if (summaryValues) summaryValues.classList.remove("is-hidden");
  };

  form.addEventListener("input", updateSummary);
  form.addEventListener("change", updateSummary);
  document.addEventListener("lh:language-applied", updateSummary);
  updateSummary();
}

function initWelcomeTone() {
  if ((document.body.dataset.page || "") !== "home") return;
  if (sessionStorage.getItem(WELCOME_SESSION_KEY) === "1") return;

  let played = false;
  const playOnce = () => {
    if (played) return;
    played = true;
    sessionStorage.setItem(WELCOME_SESSION_KEY, "1");
    playSound("welcomeTone");
  };

  document.addEventListener("pointerdown", playOnce, { once: true });
  document.addEventListener("keydown", playOnce, { once: true });
  setTimeout(playOnce, 900);
}

document.addEventListener("DOMContentLoaded", () => {
  initPageTransitions();
  if ("speechSynthesis" in window && "onvoiceschanged" in window.speechSynthesis) {
    window.speechSynthesis.onvoiceschanged = () => {
      assistantVoiceCache.clear();
    };
  }
  loadTranslationCache();
  applyLanguage(getCurrentLang());
  initUISounds();
  initReveal();
  initFAQ();
  initForms();
  initBookingSummary();
  initWelcomeTone();
});
