import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

export type Lang = 'uz' | 'ru' | 'en';
const PREFS_KEY = 'verdant.prefs.v1';

function getRaw(): Lang {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return 'uz';
    return (JSON.parse(raw) as { language?: Lang }).language ?? 'uz';
  } catch {
    return 'uz';
  }
}

/* ---- Translations ---- */
const T = {
  uz: {
    // Nav
    papers: "Qog'ozlar",
    products: 'Mahsulot',
    sales: 'Sotuv',
    warehouse: 'Ombor',
    reports: 'Hisobot',
    settings: 'Sozlamalar',
    // Settings page
    settingsTitle: "Sozlamalar va ma'lumotlar",
    settingsSubtitle: "Kompaniya, afzalliklar va zaxira nusxalarni boshqarish",
    company: 'Kompaniya',
    companyInfo: "Asosiy ma'lumotlar",
    companyName: 'Kompaniya nomi',
    phone: 'Telefon',
    address: 'Manzil',
    preferences: 'Afzalliklar',
    prefsSub: "Ilova ko'rinishi va bildirishnomalar",
    language: 'Til',
    theme: 'Mavzu',
    themeLight: "Yorug'",
    themeDark: "Qorong'i",
    themeSystem: 'Tizim',
    currency: 'Valyuta',
    notifyDebt: 'Qarz eslatmalari',
    notifyDebtHint: "Muddati o'tgan qarzlar haqida",
    notifyDaily: 'Kunlik hisobot',
    notifyDailyHint: 'Har kuni ertalab umumiy statistika',
    data: "Ma'lumotlar",
    dataSize: 'Joriy hajmlar',
    backup: 'Zaxira nusxa',
    backupSub: 'Eksport va import',
    exportBtn: 'Eksport (JSON)',
    exportHint: "Barcha ma'lumotlar bitta faylda",
    importBtn: 'Import (JSON)',
    importHint: 'Zaxirani tiklash',
    danger: 'Xavfli hudud',
    dangerSub: "Qaytarib bo'lmaydigan amal",
    dangerDesc:
      "Barcha mahsulotlar, sotuvlar, hisobotlar va sozlamalar butunlay o'chiriladi.",
    deleteAll: "Hammasini o'chirish",
    confirmTitle: "Hammasini o'chirish?",
    confirmDesc: "Bu amalni qaytarib bo'lmaydi. Barcha ma'lumotlar butunlay o'chiriladi.",
    cancel: 'Bekor qilish',
    delete: "O'chirish",
    toastExport: 'Zaxira nusxa yuklandi',
    toastImport: 'Zaxira tiklandi',
    toastImportErr: "Faylni o'qib bo'lmadi",
    toastDeleted: "Barcha ma'lumotlar o'chirildi",
    // Notifications
    notifDebtTitle: 'Qarz eslatmasi',
    notifDebtBody: 'Muddati o\'tgan qarzlar mavjud. Tekshiring.',
    notifDailyTitle: 'Kunlik hisobot tayyor',
    notifDailyBody: "Bugungi statistikangizni ko'ring.",
    notifSaved: 'Sozlamalar saqlandi ✓',
    // Home
    paperRecv: "Qog'oz qabul qilish",
    todayPapers: "Bugungi qog'ozlar",
    totalWeight: 'Jami vazn',
    totalAmount: 'Jami summa',
    received: 'Qabul qilinganlar',
    newBtn: 'Yangi',
  },
  ru: {
    papers: 'Бумаги',
    products: 'Товар',
    sales: 'Продажи',
    warehouse: 'Склад',
    reports: 'Отчёты',
    settings: 'Настройки',
    settingsTitle: 'Настройки и данные',
    settingsSubtitle: 'Управление компанией, предпочтениями и резервными копиями',
    company: 'Компания',
    companyInfo: 'Основные данные',
    companyName: 'Название компании',
    phone: 'Телефон',
    address: 'Адрес',
    preferences: 'Предпочтения',
    prefsSub: 'Внешний вид приложения и уведомления',
    language: 'Язык',
    theme: 'Тема',
    themeLight: 'Светлая',
    themeDark: 'Тёмная',
    themeSystem: 'Системная',
    currency: 'Валюта',
    notifyDebt: 'Напоминания о долгах',
    notifyDebtHint: 'О просроченных задолженностях',
    notifyDaily: 'Ежедневный отчёт',
    notifyDailyHint: 'Общая статистика каждое утро',
    data: 'Данные',
    dataSize: 'Текущие объёмы',
    backup: 'Резервная копия',
    backupSub: 'Экспорт и импорт',
    exportBtn: 'Экспорт (JSON)',
    exportHint: 'Все данные в одном файле',
    importBtn: 'Импорт (JSON)',
    importHint: 'Восстановить резервную копию',
    danger: 'Опасная зона',
    dangerSub: 'Необратимое действие',
    dangerDesc: 'Все товары, продажи, отчёты и настройки будут полностью удалены.',
    deleteAll: 'Удалить всё',
    confirmTitle: 'Удалить всё?',
    confirmDesc: 'Это действие нельзя отменить. Все данные будут безвозвратно удалены.',
    cancel: 'Отмена',
    delete: 'Удалить',
    toastExport: 'Резервная копия скачана',
    toastImport: 'Данные восстановлены',
    toastImportErr: 'Не удалось прочитать файл',
    toastDeleted: 'Все данные удалены',
    notifDebtTitle: 'Напоминание о долге',
    notifDebtBody: 'Есть просроченные задолженности. Проверьте.',
    notifDailyTitle: 'Ежедневный отчёт готов',
    notifDailyBody: 'Посмотрите статистику за сегодня.',
    notifSaved: 'Настройки сохранены ✓',
    paperRecv: 'Приём бумаги',
    todayPapers: 'Бумаги сегодня',
    totalWeight: 'Общий вес',
    totalAmount: 'Общая сумма',
    received: 'Принятые',
    newBtn: 'Новый',
  },
  en: {
    papers: 'Papers',
    products: 'Products',
    sales: 'Sales',
    warehouse: 'Warehouse',
    reports: 'Reports',
    settings: 'Settings',
    settingsTitle: 'Settings & Data',
    settingsSubtitle: 'Manage company info, preferences and backups',
    company: 'Company',
    companyInfo: 'Basic information',
    companyName: 'Company name',
    phone: 'Phone',
    address: 'Address',
    preferences: 'Preferences',
    prefsSub: 'App appearance and notifications',
    language: 'Language',
    theme: 'Theme',
    themeLight: 'Light',
    themeDark: 'Dark',
    themeSystem: 'System',
    currency: 'Currency',
    notifyDebt: 'Debt reminders',
    notifyDebtHint: 'About overdue debts',
    notifyDaily: 'Daily report',
    notifyDailyHint: 'General stats every morning',
    data: 'Data',
    dataSize: 'Current volumes',
    backup: 'Backup',
    backupSub: 'Export and import',
    exportBtn: 'Export (JSON)',
    exportHint: 'All data in one file',
    importBtn: 'Import (JSON)',
    importHint: 'Restore backup',
    danger: 'Danger zone',
    dangerSub: 'Irreversible action',
    dangerDesc: 'All products, sales, reports and settings will be permanently deleted.',
    deleteAll: 'Delete everything',
    confirmTitle: 'Delete everything?',
    confirmDesc: 'This action cannot be undone. All data will be permanently deleted.',
    cancel: 'Cancel',
    delete: 'Delete',
    toastExport: 'Backup downloaded',
    toastImport: 'Data restored',
    toastImportErr: 'Could not read file',
    toastDeleted: 'All data deleted',
    notifDebtTitle: 'Debt reminder',
    notifDebtBody: 'There are overdue debts. Please check.',
    notifDailyTitle: 'Daily report ready',
    notifDailyBody: 'View today\'s statistics.',
    notifSaved: 'Settings saved ✓',
    paperRecv: 'Paper reception',
    todayPapers: "Today's papers",
    totalWeight: 'Total weight',
    totalAmount: 'Total amount',
    received: 'Received',
    newBtn: 'New',
  },
} as const;

export type TranslationKey = keyof (typeof T)['uz'];

type LangCtx = {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: TranslationKey) => string;
};

const Ctx = createContext<LangCtx>({
  lang: 'uz',
  setLang: () => {},
  t: (k) => k,
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(getRaw);

  const setLang = (l: Lang) => {
    setLangState(l);
    try {
      const raw = localStorage.getItem(PREFS_KEY);
      const prefs = raw ? JSON.parse(raw) : {};
      localStorage.setItem(PREFS_KEY, JSON.stringify({ ...prefs, language: l }));
    } catch {}
  };

  // Sync when storage changes
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === PREFS_KEY) setLangState(getRaw());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const t = (key: TranslationKey): string => (T[lang] as Record<string, string>)[key] ?? key;

  return <Ctx.Provider value={{ lang, setLang, t }}>{children}</Ctx.Provider>;
}

export const useLang = () => useContext(Ctx);
