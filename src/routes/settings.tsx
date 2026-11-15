import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useRef, useState } from 'react';
import Icon from '../components/Icons';
import { useTheme, type Theme } from '../contexts/ThemeContext';
import { useLang, type Lang } from '../contexts/LanguageContext';
import { useToast } from '../contexts/ToastContext';

export const Route = createFileRoute('/settings')({ component: SettingsPage });

/* ---------- Типы и ключи ---------- */
type Company = { name: string; phone: string; address: string };
type Prefs = {
  language: Lang;
  theme: Theme;
  currency: 'UZS' | 'USD';
  notifyDebt: boolean;
  notifyDaily: boolean;
};

const COMPANY_KEY = 'verdant.company.v1';
const PREFS_KEY = 'verdant.prefs.v1';
const ALL_KEYS = [
  'verdant.products.v2',
  'verdant.sales.v1',
  'verdant.warehouse.batches.v1',
  'verdant.warehouse.workers.v1',
  COMPANY_KEY,
  PREFS_KEY,
];

const defaultCompany: Company = { name: 'Verdant MChJ', phone: '+998 90 000 00 00', address: "Toshkent sh., Chilonzor tumani" };
const defaultPrefs: Prefs = { language: 'uz', theme: 'system', currency: 'UZS', notifyDebt: true, notifyDaily: false };

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

/* ---------- Основная страница ---------- */
function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const { lang, setLang, t } = useLang();
  const { showToast } = useToast();

  const [company, setCompany] = useState<Company>(defaultCompany);
  const [prefs, setPrefs] = useState<Prefs>(defaultPrefs);
  const [confirmReset, setConfirmReset] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setCompany(load(COMPANY_KEY, defaultCompany));
    const p = load(PREFS_KEY, defaultPrefs);
    setPrefs(p);
  }, []);

  useEffect(() => {
    localStorage.setItem(COMPANY_KEY, JSON.stringify(company));
  }, [company]);

  // Sync prefs to localStorage + providers whenever prefs change
  useEffect(() => {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  }, [prefs]);

  const handleTheme = (v: string) => {
    const t = v as Theme;
    setPrefs((p) => ({ ...p, theme: t }));
    setTheme(t);
  };

  const handleLang = (v: string) => {
    const l = v as Lang;
    setPrefs((p) => ({ ...p, language: l }));
    setLang(l);
    showToast(t('notifSaved'), 'success', '✓');
  };

  const handleNotifyDebt = (v: boolean) => {
    setPrefs((p) => ({ ...p, notifyDebt: v }));
    if (v) {
      showToast(t('notifDebtTitle') + ': ' + t('notifDebtBody'), 'info', '🔔');
    }
  };

  const handleNotifyDaily = (v: boolean) => {
    setPrefs((p) => ({ ...p, notifyDaily: v }));
    if (v) {
      showToast(t('notifDailyTitle') + ': ' + t('notifDailyBody'), 'info', '📊');
    }
  };

  const exportAll = () => {
    const data: Record<string, unknown> = {};
    ALL_KEYS.forEach((k) => {
      const raw = localStorage.getItem(k);
      if (raw) {
        try { data[k] = JSON.parse(raw); } catch { data[k] = raw; }
      }
    });
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `verdant-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(t('toastExport'), 'success', '💾');
  };

  const importAll = async (file: File) => {
    try {
      const text = await file.text();
      const data = JSON.parse(text) as Record<string, unknown>;
      Object.entries(data).forEach(([k, v]) => {
        if (ALL_KEYS.includes(k)) {
          localStorage.setItem(k, JSON.stringify(v));
        }
      });
      setCompany(load(COMPANY_KEY, defaultCompany));
      const p = load(PREFS_KEY, defaultPrefs);
      setPrefs(p);
      setTheme(p.theme);
      setLang(p.language);
      showToast(t('toastImport'), 'success', '✅');
    } catch {
      showToast(t('toastImportErr'), 'error', '❌');
    }
  };

  const resetAll = () => {
    ALL_KEYS.forEach((k) => localStorage.removeItem(k));
    setCompany(defaultCompany);
    setPrefs(defaultPrefs);
    setTheme('system');
    setLang('uz');
    setConfirmReset(false);
    showToast(t('toastDeleted'), 'warn', '🗑️');
  };

  const stats = [
    { key: 'verdant.products.v2', label: t('products'), icon: 'box' as const },
    { key: 'verdant.sales.v1', label: t('sales'), icon: 'cart' as const },
    { key: 'verdant.warehouse.batches.v1', label: t('warehouse'), icon: 'factory' as const },
    { key: 'verdant.warehouse.workers.v1', label: t('warehouse'), icon: 'users' as const },
  ].map((s) => {
    const raw = localStorage.getItem(s.key);
    let count = 0;
    try { count = raw ? JSON.parse(raw).length : 0; } catch {}
    return { ...s, count };
  });

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#eef3ec] font-[Inter,ui-sans-serif,system-ui,sans-serif]">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-[#20a477]/25 blur-[90px]" />
        <div className="absolute right-[-6rem] top-40 h-80 w-80 rounded-full bg-[#3e74a2]/20 blur-[100px]" />
      </div>

      <div className="relative z-10 mx-auto max-w-4xl px-4 pb-32 pt-6 md:px-8 md:pb-10">
        <header className="rounded-3xl border border-white/70 bg-white/80 p-5 shadow-[0_20px_40px_-18px_rgba(20,60,45,.25)] backdrop-blur-xl md:p-6">
          <p className="text-[10px] font-bold tracking-[0.18em] text-[#a88a50]">SOZLAMALAR</p>
          <h1 className="mt-1 text-[22px] font-semibold tracking-tight text-[#192820] md:text-[26px]">
            {t('settingsTitle')}
          </h1>
          <p className="mt-1 text-[12px] text-[#7a867f]">
            {t('settingsSubtitle')}
          </p>
        </header>

        {/* Kompaniya */}
        <Section icon="factory" title={t('company')} subtitle={t('companyInfo')}>
          <div className="space-y-3">
            <Field
              label={t('companyName')}
              value={company.name}
              onChange={(v) => setCompany({ ...company, name: v })}
              placeholder="Masalan, Verdant MChJ"
              icon="recycle"
            />
            <Field
              label={t('phone')}
              value={company.phone}
              onChange={(v) => setCompany({ ...company, phone: v })}
              placeholder="+998 90 000 00 00"
              icon="users"
            />
            <Field
              label={t('address')}
              value={company.address}
              onChange={(v) => setCompany({ ...company, address: v })}
              placeholder="Toshkent sh."
              icon="warehouse"
            />
          </div>
        </Section>

        {/* Afzalliklar */}
        <Section icon="settings" title={t('preferences')} subtitle={t('prefsSub')}>
          <div className="space-y-3">
            <ChipsRow
              label={t('language')}
              options={[
                ['uz', "O'zbek"],
                ['ru', 'Русский'],
                ['en', 'English'],
              ]}
              value={lang}
              onChange={handleLang}
            />
            <ChipsRow
              label={t('theme')}
              options={[
                ['light', t('themeLight')],
                ['dark', t('themeDark')],
                ['system', t('themeSystem')],
              ]}
              value={theme}
              onChange={handleTheme}
            />
            <ChipsRow
              label={t('currency')}
              options={[
                ['UZS', "So'm"],
                ['USD', 'Dollar'],
              ]}
              value={prefs.currency}
              onChange={(v) => setPrefs({ ...prefs, currency: v as Prefs['currency'] })}
            />
            <Toggle
              label={t('notifyDebt')}
              hint={t('notifyDebtHint')}
              checked={prefs.notifyDebt}
              onChange={handleNotifyDebt}
            />
            <Toggle
              label={t('notifyDaily')}
              hint={t('notifyDailyHint')}
              checked={prefs.notifyDaily}
              onChange={handleNotifyDaily}
            />
          </div>
        </Section>

        {/* Ma'lumotlar */}
        <Section icon="wallet" title={t('data')} subtitle={t('dataSize')}>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {stats.map((s) => (
              <div key={s.key} className="rounded-2xl bg-white/60 p-3 shadow-[inset_0_1px_rgba(255,255,255,.9)]">
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#eaf5ef] text-[#18855f]">
                  <Icon name={s.icon} size={15} />
                </span>
                <strong className="mt-2 block text-[15px] text-[#192820]">{s.count}</strong>
                <span className="block text-[10px] text-[#87928c]">{s.label}</span>
              </div>
            ))}
          </div>
        </Section>

        {/* Zaxira */}
        <Section icon="download" title={t('backup')} subtitle={t('backupSub')}>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <button
              onClick={exportAll}
              className="tap flex items-center gap-2 rounded-2xl border border-[#dfe5de] bg-white/70 px-4 py-3 text-left"
            >
              <span className="grid h-9 w-9 flex-none place-items-center rounded-xl bg-[#eaf7f1] text-[#14503d]">
                <Icon name="download" size={16} />
              </span>
              <span>
                <strong className="block text-[12px] text-[#192820]">{t('exportBtn')}</strong>
                <span className="block text-[10px] text-[#87928c]">{t('exportHint')}</span>
              </span>
            </button>
            <button
              onClick={() => fileRef.current?.click()}
              className="tap flex items-center gap-2 rounded-2xl border border-[#dfe5de] bg-white/70 px-4 py-3 text-left"
            >
              <span className="grid h-9 w-9 flex-none place-items-center rounded-xl bg-[#ebf2f8] text-[#224a68]">
                <Icon name="arrow" size={16} className="rotate-90" />
              </span>
              <span>
                <strong className="block text-[12px] text-[#192820]">{t('importBtn')}</strong>
                <span className="block text-[10px] text-[#87928c]">{t('importHint')}</span>
              </span>
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) importAll(f);
                e.currentTarget.value = '';
              }}
            />
          </div>
        </Section>

        {/* Xavfli zona */}
        <Section icon="logout" title={t('danger')} subtitle={t('dangerSub')} tone="danger">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="max-w-sm text-[11px] text-[#7a867f]">
              {t('dangerDesc')}
            </p>
            <button
              onClick={() => setConfirmReset(true)}
              className="tap flex items-center gap-2 rounded-2xl bg-gradient-to-br from-[#d86a64] to-[#b84a45] px-4 py-2.5 text-[12px] font-semibold text-white shadow-[0_14px_30px_-14px_rgba(184,74,69,.7)]"
            >
              <Icon name="close" size={14} />
              {t('deleteAll')}
            </button>
          </div>
        </Section>

        <p className="mt-6 text-center text-[10px] text-[#87928c]">
          Verdant · v1.0 · {new Date().getFullYear()}
        </p>
      </div>

      {confirmReset && (
        <div className="fixed inset-0 z-[120] grid place-items-center bg-[#081c16]/55 p-4 backdrop-blur-md">
          <div className="w-full max-w-[360px] rounded-3xl border border-white/60 bg-white/95 p-5 shadow-[0_30px_70px_-20px_rgba(10,40,30,.5)] backdrop-blur-xl">
            <h3 className="text-[15px] font-semibold text-[#192820]">{t('confirmTitle')}</h3>
            <p className="mt-1.5 text-[12px] text-[#7a867f]">
              {t('confirmDesc')}
            </p>
            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <button onClick={() => setConfirmReset(false)} className="tap h-11 rounded-2xl border border-[#dfe5de] bg-white text-[12px] font-semibold text-[#4d5c54]">
                {t('cancel')}
              </button>
              <button onClick={resetAll} className="tap h-11 rounded-2xl bg-gradient-to-br from-[#d86a64] to-[#b84a45] text-[12px] font-semibold text-white shadow-[0_14px_30px_-14px_rgba(184,74,69,.7)]">
                {t('delete')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------- Мелкие UI ---------- */
function Section({
  icon,
  title,
  subtitle,
  tone,
  children,
}: {
  icon: 'factory' | 'settings' | 'wallet' | 'download' | 'logout';
  title: string;
  subtitle: string;
  tone?: 'danger';
  children: React.ReactNode;
}) {
  return (
    <section
      className={[
        'mt-4 rounded-3xl border p-4 shadow-[0_20px_40px_-18px_rgba(20,60,45,.25)] backdrop-blur-xl md:p-5',
        tone === 'danger'
          ? 'border-[#f0d0cd] bg-white/80'
          : 'border-white/70 bg-white/80',
      ].join(' ')}
    >
      <div className="mb-3 flex items-center gap-2.5">
        <span
          className={[
            'grid h-9 w-9 flex-none place-items-center rounded-xl',
            tone === 'danger' ? 'bg-[#fdecea] text-[#b84a45]' : 'bg-[#eaf5ef] text-[#18855f]',
          ].join(' ')}
        >
          <Icon name={icon} size={16} />
        </span>
        <div>
          <h2 className="text-[13px] font-semibold text-[#192820]">{title}</h2>
          <p className="text-[10px] text-[#87928c]">{subtitle}</p>
        </div>
      </div>
      {children}
    </section>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  icon,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  icon: 'recycle' | 'users' | 'warehouse';
}) {
  return (
    <label className="block">
      <span className="block text-[10px] font-semibold uppercase tracking-[0.1em] text-[#4d5c54]">
        {label}
      </span>
      <div className="mt-1.5 flex h-11 items-center rounded-2xl border border-white/80 bg-white/90 px-3.5 shadow-[inset_0_1px_rgba(255,255,255,.9)] focus-within:border-[#19916a] focus-within:ring-2 focus-within:ring-[#19916a]/20">
        <Icon name={icon} size={15} className="text-[#7a867f]" />
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="ml-2 min-w-0 flex-1 bg-transparent text-[12px] text-[#14261f] outline-none placeholder:text-[#a0aaa4]"
        />
      </div>
    </label>
  );
}

function ChipsRow({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: [string, string][];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <span className="block text-[10px] font-semibold uppercase tracking-[0.1em] text-[#4d5c54]">
        {label}
      </span>
      <div className="mt-1.5 flex flex-wrap gap-1.5">
        {options.map(([k, l]) => {
          const active = k === value;
          return (
            <button
              key={k}
              onClick={() => onChange(k)}
              className={[
                'tap rounded-xl border px-3 py-1.5 text-[11px] font-medium',
                active
                  ? 'border-transparent bg-[linear-gradient(135deg,#1d5a48,#0e3b2f)] text-white shadow-[0_8px_18px_-10px_rgba(18,60,50,.7)]'
                  : 'border-white/70 bg-white/70 text-[#3a4a42] hover:bg-white',
              ].join(' ')}
            >
              {l}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Toggle({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  hint: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl bg-white/60 px-3 py-2.5">
      <div className="min-w-0">
        <p className="text-[12px] font-medium text-[#192820]">{label}</p>
        <p className="text-[10px] text-[#87928c]">{hint}</p>
      </div>
      <button
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={[
          'relative h-6 w-11 flex-none rounded-full transition-colors duration-200',
          checked ? 'bg-[#19916a]' : 'bg-[#dfe5de]',
        ].join(' ')}
      >
        <span
          className={[
            'absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-md transition-transform duration-200',
            checked ? 'translate-x-[22px]' : 'translate-x-0.5',
          ].join(' ')}
        />
      </button>
    </div>
  );
}
