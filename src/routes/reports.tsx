import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useMemo, useState } from 'react';
import Icon from '../components/Icons';
import { api, type ReportSummary, type TopProduct, type TopClient, type WorkerStat } from '../lib/api';

export const Route = createFileRoute('/reports')({ component: ReportsPage });

type Period = '7d' | '30d' | '90d';

const CATEGORY_SPLIT = [
  { label: "Tualet qog'ozi", value: 42, color: '#20a477' },
  { label: 'Salfetka', value: 24, color: '#3e74a2' },
  { label: "Qog'oz sochiq", value: 18, color: '#c8a96a' },
  { label: "Ofis qog'ozi", value: 11, color: '#567b6d' },
  { label: 'Boshqa', value: 5, color: '#cbd8d1' },
];

const fmt = (n: number) => new Intl.NumberFormat('uz-UZ').format(Math.round(n));
const fmtShort = (n: number) => {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(0)}k`;
  return String(Math.round(n));
};

/* ---------- Komponentlar ---------- */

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

  const max = Math.max(100, ...data.map((d) => d.sales + d.debt)) * 1.1;
  const stepX = innerW / Math.max(1, data.length - 1);
  const y = (v: number) => pad.t + innerH - (v / max) * innerH;

  const salesPts = data.map((d, i) => [pad.l + i * stepX, y(d.sales)] as const);
  const debtPts = data.map((d, i) => [pad.l + i * stepX, y(d.sales + d.debt)] as const);

  const smooth = (pts: readonly (readonly [number, number])[]) => {
    if (pts.length === 0) return '';
    if (pts.length === 1) return `M ${pts[0][0]} ${pts[0][1]} L ${pad.l + innerW} ${pts[0][1]}`;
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
  const salesArea = data.length > 0 ? `${salesLine} L ${pad.l + innerW} ${pad.t + innerH} L ${pad.l} ${pad.t + innerH} Z` : '';
  const debtArea = data.length > 0 ? `${debtLine} L ${pad.l + innerW} ${pad.t + innerH} L ${pad.l} ${pad.t + innerH} Z` : '';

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

      {debtArea && <path d={debtArea} fill="url(#debtArea)" />}
      {salesArea && <path d={salesArea} fill="url(#salesArea)" />}
      {debtLine && <path d={debtLine} stroke="url(#debtStroke)" strokeWidth="2.2" fill="none" strokeLinecap="round" />}
      {salesLine && <path d={salesLine} stroke="url(#salesStroke)" strokeWidth="2.5" fill="none" strokeLinecap="round" />}

      {salesPts.map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r="3.5" fill="#fff" stroke="#20a477" strokeWidth="2" />
      ))}

      {data.map((d, i) => (
        <text
          key={d.label + i}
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
            const len = total > 0 ? (d.value / total) * c : 0;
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

/* ---------- Asosiy sahifa ---------- */

function ReportsPage() {
  const [period, setPeriod] = useState<Period>('7d');
  const [summary, setSummary] = useState<ReportSummary | null>(null);
  const [series, setSeries] = useState<{ label: string; sales: number; debt: number }[]>([]);
  const [topProducts, setTopProducts] = useState<TopProduct[]>([]);
  const [topClients, setTopClients] = useState<TopClient[]>([]);
  const [workers, setWorkers] = useState<WorkerStat[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const fetchData = async () => {
      try {
        setLoading(true);
        const [sum, rev, prods, clients, wStats] = await Promise.all([
          api.reports.getSummary(period),
          api.reports.getRevenueSeries(period),
          api.reports.getTopProducts(5),
          api.reports.getTopClients(5),
          api.reports.getWorkersStats(),
        ]);
        if (!active) return;
        setSummary(sum);
        // Transform series data to chart format
        const chartSeries = rev.map((item) => ({
          label: item.date.slice(5),
          sales: item.revenue,
          debt: 0,
        }));
        setSeries(chartSeries.length > 0 ? chartSeries : [
          { label: 'Du', sales: 0, debt: 0 },
          { label: 'Se', sales: 0, debt: 0 },
          { label: 'Ch', sales: 0, debt: 0 },
          { label: 'Pa', sales: 0, debt: 0 },
          { label: 'Ju', sales: 0, debt: 0 },
          { label: 'Sh', sales: 0, debt: 0 },
          { label: 'Ya', sales: 0, debt: 0 },
        ]);
        setTopProducts(prods);
        setTopClients(clients);
        setWorkers(wStats);
      } catch (err) {
        console.error('Reports fetch error', err);
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchData();
    return () => {
      active = false;
    };
  }, [period]);

  const maxTop = useMemo(() => Math.max(1, ...topProducts.map((p) => p.totalRevenue)), [topProducts]);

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
            value={`${fmt(summary?.revenue ?? 0)} so'm`}
            delta="+12.4%"
            tone="green"
            icon="wallet"
          />
          <KPI
            label="Oddiy sotuv"
            value={`${summary?.salesCount ?? 0} ta`}
            delta="+8.1%"
            tone="blue"
            icon="cart"
          />
          <KPI
            label="Qarz summasi"
            value={`${fmt(summary?.debt ?? 0)} so'm`}
            delta={`${summary?.debtCount ?? 0} ta qarz`}
            tone="gold"
            icon="credit"
          />
          <KPI
            label="Sof foyda"
            value={`${fmt(summary?.profit ?? 0)} so'm`}
            delta={summary?.profit && summary.profit >= 0 ? '+Foyda' : '-Zarar'}
            tone="green"
            icon="chart"
          />
        </section>

        {/* Asosiy grafik + Donut */}
        <section className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="rounded-3xl border border-white/70 bg-white/80 p-4 shadow-[0_20px_40px_-18px_rgba(20,60,45,.25)] backdrop-blur-xl md:p-5 lg:col-span-2">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-[13px] font-semibold text-[#192820]">Daromad dinamikasi</h2>
                <p className="mt-0.5 text-[10px] text-[#87928c]">Kunlar bo'yicha tushum</p>
              </div>
              <div className="flex items-center gap-3 text-[10px]">
                <Legend color="#20a477" label="Tushum" />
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

        {/* Ishchilar statistikasi */}
        {workers.length > 0 && (
          <section className="mt-4 rounded-3xl border border-white/70 bg-white/80 p-4 shadow-[0_20px_40px_-18px_rgba(20,60,45,.25)] backdrop-blur-xl md:p-5">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h2 className="text-[13px] font-semibold text-[#192820]">Ishchilar samaradorligi</h2>
                <p className="mt-0.5 text-[10px] text-[#87928c]">Bloklar va ishlab topilgan summa</p>
              </div>
              <Icon name="users" size={16} className="text-[#7a867f]" />
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {workers.map((w) => (
                <div key={w.workerId} className="flex items-center justify-between rounded-2xl bg-[#eef3ec]/60 p-3">
                  <div>
                    <strong className="block text-[13px] text-[#192820]">{w.name}</strong>
                    <span className="text-[10.5px] text-[#87928c]">{w.totalBlocks} blok tayyorlagan</span>
                  </div>
                  <div className="text-right">
                    <strong className="block text-[13px] text-[#14503d]">{fmt(w.totalEarned)} so'm</strong>
                    <span className="text-[10px] text-[#87928c]">{w.batchCount} partiya</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Top mahsulotlar + mijozlar */}
        <section className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="rounded-3xl border border-white/70 bg-white/80 p-4 shadow-[0_20px_40px_-18px_rgba(20,60,45,.25)] backdrop-blur-xl md:p-5">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h2 className="text-[13px] font-semibold text-[#192820]">Eng ko'p sotilgan</h2>
                <p className="mt-0.5 text-[10px] text-[#87928c]">Mahsulotlar</p>
              </div>
              <Icon name="box" size={16} className="text-[#7a867f]" />
            </div>
            {topProducts.length === 0 ? (
              <p className="py-6 text-center text-[11px] text-[#87928c]">Hozircha sotuvlar yo'q</p>
            ) : (
              <ul className="space-y-3">
                {topProducts.map((p) => (
                  <li key={p.productId}>
                    <div className="flex items-center gap-2">
                      <span className="grid h-7 w-7 flex-none place-items-center rounded-lg bg-[#20a477]/15 text-[#20a477]">
                        <Icon name="recycle" size={13} />
                      </span>
                      <span className="truncate text-[11px] font-medium text-[#25342d]">{p.productName}</span>
                      <span className="ml-auto whitespace-nowrap text-[10px] text-[#87928c]">
                        {fmt(p.totalQty)} dona
                      </span>
                    </div>
                    <div className="mt-1 flex items-center gap-2">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#eef3ec]">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#20a477] to-[#49bd91]"
                          style={{
                            width: `${(p.totalRevenue / maxTop) * 100}%`,
                          }}
                        />
                      </div>
                      <span className="w-16 text-right text-[10px] font-semibold text-[#14503d]">
                        {fmtShort(p.totalRevenue)}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-3xl border border-white/70 bg-white/80 p-4 shadow-[0_20px_40px_-18px_rgba(20,60,45,.25)] backdrop-blur-xl md:p-5">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h2 className="text-[13px] font-semibold text-[#192820]">Top mijozlar</h2>
                <p className="mt-0.5 text-[10px] text-[#87928c]">Summasi bo'yicha</p>
              </div>
              <Icon name="users" size={16} className="text-[#7a867f]" />
            </div>
            {topClients.length === 0 ? (
              <p className="py-6 text-center text-[11px] text-[#87928c]">Hozircha mijozlar yo'q</p>
            ) : (
              <ul className="space-y-3">
                {topClients.map((c, i) => (
                  <li key={c.clientName + i} className="flex items-center gap-2">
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
                      <p className="truncate text-[11px] font-medium text-[#25342d]">{c.clientName}</p>
                      <p className="text-[9.5px] text-[#87928c]">{c.clientPhone}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[11px] font-semibold text-[#14503d]">{fmtShort(c.totalSpent)}</p>
                      <p className="text-[9.5px] text-[#87928c]">{c.ordersCount} ta</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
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
        {delta}
      </span>
    </div>
  );
}
