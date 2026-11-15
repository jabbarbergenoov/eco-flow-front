import { createFileRoute } from '@tanstack/react-router';
import { useMemo, useState } from 'react';
import Icon from '../components/Icons';

export const Route = createFileRoute('/reports')({ component: ReportsPage });

type Period = '7d' | '30d' | '90d';

/* ---------- Мок-данные ---------- */
const REVENUE_SERIES: Record<Period, { label: string; sales: number; debt: number }[]> = {
  '7d': [
    { label: 'Du', sales: 820, debt: 140 },
    { label: 'Se', sales: 960, debt: 210 },
    { label: 'Ch', sales: 780, debt: 90 },
    { label: 'Pa', sales: 1180, debt: 260 },
    { label: 'Ju', sales: 1340, debt: 180 },
    { label: 'Sh', sales: 1520, debt: 320 },
    { label: 'Ya', sales: 990, debt: 120 },
  ],
  '30d': [
    { label: '1', sales: 620, debt: 80 },
    { label: '5', sales: 940, debt: 190 },
    { label: '10', sales: 1180, debt: 220 },
    { label: '15', sales: 1060, debt: 140 },
    { label: '20', sales: 1420, debt: 300 },
    { label: '25', sales: 1660, debt: 260 },
    { label: '30', sales: 1280, debt: 180 },
  ],
  '90d': [
    { label: 'Apr', sales: 4200, debt: 620 },
    { label: 'May', sales: 5100, debt: 880 },
    { label: 'Iyun', sales: 4800, debt: 540 },
    { label: 'Iyul', sales: 6100, debt: 920 },
    { label: 'Avg', sales: 6800, debt: 780 },
    { label: 'Sen', sales: 7400, debt: 640 },
  ],
};

const CATEGORY_SPLIT = [
  { label: "Tualet qog'ozi", value: 42, color: '#20a477' },
  { label: 'Salfetka', value: 24, color: '#3e74a2' },
  { label: "Qog'oz sochiq", value: 18, color: '#c8a96a' },
  { label: "Ofis qog'ozi", value: 11, color: '#567b6d' },
  { label: 'Boshqa', value: 5, color: '#cbd8d1' },
];

const PRODUCTION_BARS = [
  { label: 'Du', value: 62 },
  { label: 'Se', value: 78 },
  { label: 'Ch', value: 54 },
  { label: 'Pa', value: 88 },
  { label: 'Ju', value: 96 },
  { label: 'Sh', value: 72 },
  { label: 'Ya', value: 58 },
];

const TOP_PRODUCTS = [
  { name: "Tualet qog'ozi «Soft 3»", qty: 1240, total: 14_880_000, accent: '#20a477' },
  { name: 'Salfetka «Eco Dry»', qty: 960, total: 8_160_000, accent: '#3e74a2' },
  { name: "Qog'oz sochiq «Kraft»", qty: 410, total: 8_610_000, accent: '#a87935' },
  { name: "Ofis qog'ozi A4", qty: 620, total: 6_820_000, accent: '#567b6d' },
  { name: 'Karton qadoq', qty: 380, total: 3_420_000, accent: '#8c9690' },
];

const TOP_CLIENTS = [
  { name: 'Aziz Karimov', phone: '+998 90 123 45 67', total: 6_400_000, count: 12 },
  { name: 'Bekzod Rasulov', phone: '+998 91 222 88 10', total: 4_850_000, count: 9 },
  { name: 'Dilshod Usmonov', phone: '+998 93 456 77 12', total: 3_920_000, count: 7 },
  { name: 'Malika Yusupova', phone: '+998 94 101 20 30', total: 2_780_000, count: 5 },
  { name: 'Sarvar Toirov', phone: '+998 97 500 60 70', total: 1_940_000, count: 4 },
];

const WORKERS = [
  { name: 'Aziz', blocks: 320, pay: 128_000 },
  { name: 'Bekzod', blocks: 280, pay: 112_000 },
  { name: 'Dilshod', blocks: 260, pay: 104_000 },
];

const fmt = (n: number) => new Intl.NumberFormat('uz-UZ').format(n);
const fmtShort = (n: number) => {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(0)}k`;
  return String(n);
};

/* ---------- Компоненты графиков ---------- */

function AreaChart({
  data,
}: {
  data: { label: string; sales: number; debt: number }[];
}) {
  const w = 520;
  const h = 220;
  const pad = { l: 36, r: 12, t: 14, b: 28 };
  const innerW = w - pad.l - pad.r;
  const innerH = h - pad.t - pad.b;

  const max = Math.max(...data.map((d) => d.sales + d.debt)) * 1.1;
  const stepX = innerW / Math.max(1, data.length - 1);
  const y = (v: number) => pad.t + innerH - (v / max) * innerH;

  const salesPts = data.map((d, i) => [pad.l + i * stepX, y(d.sales)] as const);
  const debtPts = data.map((d, i) => [pad.l + i * stepX, y(d.sales + d.debt)] as const);

  const smooth = (pts: readonly (readonly [number, number])[]) => {
    if (pts.length < 2) return '';
    let d = `M ${pts[0][0]} ${pts[0][1]}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const [x1, y1] = pts[i];
      const [x2, y2] = pts[i + 1];
      const mx = (x1 + x2) / 2;
      d += ` C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`;
    }
    return d;
  };

  const salesLine = smooth(salesPts);
  const debtLine = smooth(debtPts);
  const salesArea = `${salesLine} L ${pad.l + innerW} ${pad.t + innerH} L ${pad.l} ${pad.t + innerH} Z`;
  const debtArea = `${debtLine} L ${pad.l + innerW} ${pad.t + innerH} L ${pad.l} ${pad.t + innerH} Z`;

  const gridLines = [0, 0.25, 0.5, 0.75, 1].map((t) => pad.t + innerH * t);

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-[220px] w-full">
      <defs>
        <linearGradient id="salesArea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#20a477" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#20a477" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="debtArea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#c8a96a" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#c8a96a" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="salesStroke" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#20a477" />
          <stop offset="100%" stopColor="#49bd91" />
        </linearGradient>
        <linearGradient id="debtStroke" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#a87935" />
          <stop offset="100%" stopColor="#e2c88c" />
        </linearGradient>
      </defs>

      {gridLines.map((gy, i) => (
        <line
          key={i}
          x1={pad.l}
          x2={w - pad.r}
          y1={gy}
          y2={gy}
          stroke="#e6ece6"
          strokeDasharray="3 5"
        />
      ))}

      <path d={debtArea} fill="url(#debtArea)" />
      <path d={salesArea} fill="url(#salesArea)" />
      <path d={debtLine} stroke="url(#debtStroke)" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <path d={salesLine} stroke="url(#salesStroke)" strokeWidth="2.5" fill="none" strokeLinecap="round" />

      {salesPts.map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r="3.5" fill="#fff" stroke="#20a477" strokeWidth="2" />
      ))}

      {data.map((d, i) => (
        <text
          key={d.label}
          x={pad.l + i * stepX}
          y={h - 8}
          textAnchor="middle"
          fontSize="10"
          fill="#87928c"
        >
          {d.label}
        </text>
      ))}
    </svg>
  );
}

function BarsChart({ data }: { data: { label: string; value: number }[] }) {
  const max = Math.max(...data.map((d) => d.value)) * 1.15;
  return (
    <div className="flex h-[180px] items-end gap-2 px-1">
      {data.map((d) => {
        const pct = (d.value / max) * 100;
        return (
          <div key={d.label} className="group flex flex-1 flex-col items-center gap-1.5">
            <div className="relative flex w-full flex-1 items-end">
              <div
                className="w-full rounded-t-lg bg-[linear-gradient(180deg,#49bd91,#1d7d5c)] shadow-[inset_0_1px_rgba(255,255,255,.4)] transition-all duration-300 group-hover:brightness-110"
                style={{ height: `${pct}%` }}
              />
            </div>
            <span className="text-[9px] text-[#87928c]">{d.label}</span>
          </div>
        );
      })}
    </div>
  );
}

function Donut({
  data,
}: {
  data: { label: string; value: number; color: string }[];
}) {
  const total = data.reduce((s, d) => s + d.value, 0);
  let acc = 0;
  const r = 56;
  const c = 2 * Math.PI * r;

  return (
    <div className="flex items-center gap-5">
      <div className="relative h-[140px] w-[140px] flex-none">
        <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90">
          <circle cx="70" cy="70" r={r} fill="none" stroke="#eef3ec" strokeWidth="18" />
          {data.map((d) => {
            const len = (d.value / total) * c;
            const off = -acc;
            acc += len;
            return (
              <circle
                key={d.label}
                cx="70"
                cy="70"
                r={r}
                fill="none"
                stroke={d.color}
                strokeWidth="18"
                strokeDasharray={`${len} ${c - len}`}
                strokeDashoffset={off}
                strokeLinecap="butt"
              />
            );
          })}
        </svg>
        <div className="absolute inset-0 grid place-items-center text-center">
          <div>
            <strong className="block text-[18px] font-semibold text-[#192820]">{total}%</strong>
            <span className="text-[9px] text-[#87928c]">ulush</span>
          </div>
        </div>
      </div>
      <ul className="min-w-0 flex-1 space-y-1.5">
        {data.map((d) => (
          <li key={d.label} className="flex items-center gap-2 text-[11px]">
            <span className="h-2 w-2 flex-none rounded-full" style={{ background: d.color }} />
            <span className="flex-1 truncate text-[#25342d]">{d.label}</span>
            <span className="font-semibold text-[#14503d]">{d.value}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ---------- Главная ---------- */

function ReportsPage() {
  const [period, setPeriod] = useState<Period>('7d');
  const series = REVENUE_SERIES[period];

  const totals = useMemo(() => {
    const sales = series.reduce((s, d) => s + d.sales, 0);
    const debt = series.reduce((s, d) => s + d.debt, 0);
    return { sales, debt, total: sales + debt };
  }, [series]);

  const maxTop = Math.max(...TOP_PRODUCTS.map((p) => p.total));
  const maxClients = Math.max(...TOP_CLIENTS.map((c) => c.total));
  const maxWorkers = Math.max(...WORKERS.map((w) => w.pay));

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#eef3ec] font-[Inter,ui-sans-serif,system-ui,sans-serif]">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-[#20a477]/25 blur-[90px]" />
        <div className="absolute right-[-6rem] top-40 h-80 w-80 rounded-full bg-[#3e74a2]/20 blur-[100px]" />
        <div className="absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-[#c8a96a]/15 blur-[100px]" />
      </div>

      <div className="relative z-10 mx-auto max-w-6xl px-4 pb-32 pt-6 md:px-8 md:pb-10">
        {/* Header */}
        <header className="rounded-3xl border border-white/70 bg-white/80 p-5 shadow-[0_20px_40px_-18px_rgba(20,60,45,.25)] backdrop-blur-xl md:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-[10px] font-bold tracking-[0.18em] text-[#a88a50]">HISOBOTLAR</p>
              <h1 className="mt-1 text-[22px] font-semibold tracking-tight text-[#192820] md:text-[26px]">
                Analitika va statistika
              </h1>
              <p className="mt-1 text-[12px] text-[#7a867f]">
                Sotuv, qarz, ishlab chiqarish va mijozlar bo'yicha umumiy ko'rinish
              </p>
            </div>
            <div className="flex items-center gap-1.5 rounded-2xl border border-white/70 bg-white/60 p-1 shadow-[inset_0_1px_rgba(255,255,255,.9)]">
              {(
                [
                  ['7d', '7 kun'],
                  ['30d', '30 kun'],
                  ['90d', '90 kun'],
                ] as [Period, string][]
              ).map(([p, l]) => (
                <button
                  key={p}
                  onClick={() => setPeriod(p)}
                  className={[
                    'tap rounded-xl px-3 py-1.5 text-[11px] font-semibold',
                    period === p
                      ? 'bg-[linear-gradient(135deg,#1d5a48,#0e3b2f)] text-white shadow-[0_10px_22px_-12px_rgba(18,60,50,.7)]'
                      : 'text-[#4d5c54] hover:bg-white/60',
                  ].join(' ')}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>
        </header>

        {/* KPI */}
        <section className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <KPI
            label="Umumiy tushum"
            value={`${fmt(totals.total)} so'm`}
            delta="+12.4%"
            tone="green"
            icon="wallet"
          />
          <KPI
            label="Oddiy sotuv"
            value={`${fmt(totals.sales)} so'm`}
            delta="+8.1%"
            tone="blue"
            icon="cart"
          />
          <KPI
            label="Qarz"
            value={`${fmt(totals.debt)} so'm`}
            delta="-3.2%"
            tone="gold"
            icon="credit"
          />
          <KPI
            label="Sof foyda"
            value={`${fmt(Math.round(totals.total * 0.38))} so'm`}
            delta="+18.6%"
            tone="green"
            icon="chart"
          />
        </section>

        {/* Основной график + Donut */}
        <section className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="rounded-3xl border border-white/70 bg-white/80 p-4 shadow-[0_20px_40px_-18px_rgba(20,60,45,.25)] backdrop-blur-xl md:p-5 lg:col-span-2">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-[13px] font-semibold text-[#192820]">Daromad dinamikasi</h2>
                <p className="mt-0.5 text-[10px] text-[#87928c]">Sotuv va qarz taqsimoti</p>
              </div>
              <div className="flex items-center gap-3 text-[10px]">
                <Legend color="#20a477" label="Sotuv" />
                <Legend color="#c8a96a" label="Qarz" />
              </div>
            </div>
            <AreaChart data={series} />
          </div>

          <div className="rounded-3xl border border-white/70 bg-white/80 p-4 shadow-[0_20px_40px_-18px_rgba(20,60,45,.25)] backdrop-blur-xl md:p-5">
            <div className="mb-3">
              <h2 className="text-[13px] font-semibold text-[#192820]">Kategoriya ulushi</h2>
              <p className="mt-0.5 text-[10px] text-[#87928c]">Mahsulot turlari bo'yicha</p>
            </div>
            <Donut data={CATEGORY_SPLIT} />
          </div>
        </section>

        {/* Bars + Workers */}
        <section className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="rounded-3xl border border-white/70 bg-white/80 p-4 shadow-[0_20px_40px_-18px_rgba(20,60,45,.25)] backdrop-blur-xl md:p-5 lg:col-span-2">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h2 className="text-[13px] font-semibold text-[#192820]">Kunlik ishlab chiqarish</h2>
                <p className="mt-0.5 text-[10px] text-[#87928c]">Bloklar soni (hafta)</p>
              </div>
              <span className="rounded-full bg-[#eaf7f1] px-2 py-0.5 text-[10px] font-semibold text-[#14503d]">
                +14%
              </span>
            </div>
            <BarsChart data={PRODUCTION_BARS} />
          </div>

          
        </section>

        {/* Top products + clients */}
        <section className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="rounded-3xl border border-white/70 bg-white/80 p-4 shadow-[0_20px_40px_-18px_rgba(20,60,45,.25)] backdrop-blur-xl md:p-5">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h2 className="text-[13px] font-semibold text-[#192820]">Eng ko'p sotilgan</h2>
                <p className="mt-0.5 text-[10px] text-[#87928c]">Mahsulotlar</p>
              </div>
              <Icon name="box" size={16} className="text-[#7a867f]" />
            </div>
            <ul className="space-y-3">
              {TOP_PRODUCTS.map((p) => (
                <li key={p.name}>
                  <div className="flex items-center gap-2">
                    <span
                      className="grid h-7 w-7 flex-none place-items-center rounded-lg"
                      style={{ background: `${p.accent}22`, color: p.accent }}
                    >
                      <Icon name="recycle" size={13} />
                    </span>
                    <span className="truncate text-[11px] font-medium text-[#25342d]">{p.name}</span>
                    <span className="ml-auto whitespace-nowrap text-[10px] text-[#87928c]">
                      {fmt(p.qty)} dona
                    </span>
                  </div>
                  <div className="mt-1 flex items-center gap-2">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#eef3ec]">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${(p.total / maxTop) * 100}%`,
                          background: `linear-gradient(90deg, ${p.accent}, ${p.accent}99)`,
                        }}
                      />
                    </div>
                    <span className="w-16 text-right text-[10px] font-semibold text-[#14503d]">
                      {fmtShort(p.total)}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-3xl border border-white/70 bg-white/80 p-4 shadow-[0_20px_40px_-18px_rgba(20,60,45,.25)] backdrop-blur-xl md:p-5">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h2 className="text-[13px] font-semibold text-[#192820]">Top mijozlar</h2>
                <p className="mt-0.5 text-[10px] text-[#87928c]">Summasi bo'yicha</p>
              </div>
              <Icon name="users" size={16} className="text-[#7a867f]" />
            </div>
            <ul className="space-y-3">
              {TOP_CLIENTS.map((c, i) => (
                <li key={c.name} className="flex items-center gap-2">
                  <span
                    className={[
                      'grid h-7 w-7 flex-none place-items-center rounded-lg text-[10px] font-bold',
                      i === 0
                        ? 'bg-[#fbf3e3] text-[#8a6b35]'
                        : i === 1
                          ? 'bg-[#ebf2f8] text-[#224a68]'
                          : 'bg-[#eaf5ef] text-[#18855f]',
                    ].join(' ')}
                  >
                    {i + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[11px] font-medium text-[#25342d]">{c.name}</p>
                    <p className="text-[9.5px] text-[#87928c]">{c.phone}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[11px] font-semibold text-[#14503d]">{fmtShort(c.total)}</p>
                    <p className="text-[9.5px] text-[#87928c]">{c.count} ta</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5 text-[#5f6d65]">
      <span className="h-2 w-2 rounded-full" style={{ background: color }} />
      {label}
    </span>
  );
}

function KPI({
  label,
  value,
  delta,
  tone,
  icon,
}: {
  label: string;
  value: string;
  delta: string;
  tone: 'green' | 'gold' | 'blue';
  icon: 'wallet' | 'cart' | 'credit' | 'chart';
}) {
  const tones: Record<string, { card: string; ic: string }> = {
    green: { card: 'from-[#eaf7f1] to-[#d7efe4]', ic: 'text-[#0f4b39]' },
    gold: { card: 'from-[#fbf3e3] to-[#f2e2bf]', ic: 'text-[#6f5019]' },
    blue: { card: 'from-[#ebf2f8] to-[#dbe7f1]', ic: 'text-[#224a68]' },
  };
  const up = delta.startsWith('+');
  return (
    <div
      className={`relative overflow-hidden rounded-2xl bg-gradient-to-br p-4 shadow-[inset_0_1px_rgba(255,255,255,.7)] ${tones[tone].card}`}
    >
      <div className="flex items-start justify-between">
        <span className={`text-[10px] uppercase tracking-[0.1em] opacity-80 ${tones[tone].ic}`}>
          {label}
        </span>
        <span className={`grid h-7 w-7 place-items-center rounded-lg bg-white/60 ${tones[tone].ic}`}>
          <Icon name={icon} size={14} />
        </span>
      </div>
      <strong className={`mt-2 block text-[18px] font-semibold ${tones[tone].ic}`}>{value}</strong>
      <span
        className={[
          'mt-1 inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[9.5px] font-semibold',
          up ? 'bg-white/70 text-[#0f4b39]' : 'bg-white/70 text-[#b84a45]',
        ].join(' ')}
      >
        {up ? '▲' : '▼'} {delta}
      </span>
    </div>
  );
}