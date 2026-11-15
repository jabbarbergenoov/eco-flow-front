import { useMemo, useState } from 'react';
import Icon from './Icons';

export type PaperType = 'office' | 'cardboard' | 'newsprint' | 'kraft' | 'glossy';

export const PAPER_TYPES: { id: PaperType; label: string; pricePerTon: number; accent: string }[] = [
  { id: 'office', label: "Ofis qog'ozi A4", pricePerTon: 1600, accent: '#20a477' },
  { id: 'cardboard', label: 'Karton', pricePerTon: 900, accent: '#c8a96a' },
  { id: 'newsprint', label: "Gazeta qog'ozi", pricePerTon: 1100, accent: '#567b6d' },
  { id: 'kraft', label: "Kraft qog'oz", pricePerTon: 1350, accent: '#a87935' },
  { id: 'glossy', label: "Yaltiroq qog'oz", pricePerTon: 1800, accent: '#3e74a2' },
];

export type Receipt = {
  id: string;
  type: PaperType;
  label: string;
  pricePerTon: number;
  kg: number;
  total: number;
  date: string;
};

const fmt = (n: number) => new Intl.NumberFormat('uz-UZ').format(Math.round(n));

export function ReceivePaperForm({
  onSubmit,
  onDone,
}: {
  onSubmit: (r: Receipt) => void;
  onDone?: () => void;
}) {
  const [type, setType] = useState<PaperType>('office');
  const [kg, setKg] = useState('');
  const selected = PAPER_TYPES.find((p) => p.id === type)!;
  const kgNum = Number(kg.replace(',', '.')) || 0;
  const total = useMemo(() => (kgNum / 1000) * selected.pricePerTon, [kgNum, selected.pricePerTon]);

  const submit = () => {
    if (!kgNum || kgNum <= 0) return;
    onSubmit({
      id: crypto.randomUUID(),
      type: selected.id,
      label: selected.label,
      pricePerTon: selected.pricePerTon,
      kg: kgNum,
      total: (kgNum / 1000) * selected.pricePerTon,
      date: new Date().toISOString(),
    });
    setKg('');
    onDone?.();
  };

  return (
    <div className="space-y-4 pb-2">
      <div className="flex flex-wrap gap-2">
        {PAPER_TYPES.map((p) => {
          const active = p.id === type;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => setType(p.id)}
              className={[
                'tap flex items-center gap-2 rounded-2xl border px-3 py-2 text-[12px] font-medium',
                active ? 'border-transparent text-white' : 'border-white/70 bg-white/70 text-[#3a4a42] hover:bg-white',
              ].join(' ')}
              style={active ? {
                background: `linear-gradient(135deg, ${p.accent}, ${p.accent}cc)`,
                boxShadow: `inset 0 1px rgba(255,255,255,.4), 0 12px 24px -12px ${p.accent}`,
              } : undefined}
            >
              <span
                className="grid h-6 w-6 place-items-center rounded-lg"
                style={{
                  background: active ? 'rgba(255,255,255,.25)' : `${p.accent}22`,
                  color: active ? '#fff' : p.accent,
                }}
              >
                <Icon name="recycle" size={13} />
              </span>
              <span className="flex flex-col items-start leading-tight">
                <span>{p.label}</span>
                <span className="text-[9.5px] font-normal" style={{ opacity: active ? .85 : .7 }}>
                  ${p.pricePerTon}/t
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <label className="block">
        <span className="block text-[10px] font-semibold uppercase tracking-[0.1em] text-[#4d5c54]">
          Vazni
        </span>
        <div className="tap mt-1.5 flex h-14 items-center rounded-2xl border border-white/80 bg-white/85 px-4 shadow-[inset_0_1px_rgba(255,255,255,.9),0_6px_16px_-10px_rgba(20,60,45,.2)] focus-within:border-[#19916a] focus-within:ring-2 focus-within:ring-[#19916a]/20">
          <Icon name="box" size={18} className="text-[#7a867f]" />
          <input
            value={kg}
            onChange={(e) => setKg(e.target.value)}
            inputMode="decimal"
            placeholder="0"
            autoFocus
            className="ml-3 min-w-0 flex-1 bg-transparent text-[20px] font-semibold tracking-tight text-[#14261f] placeholder:text-[#a0aaa4]"
          />
          <span className="text-[13px] font-medium text-[#7a867f]">kg</span>
        </div>
      </label>

      <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[linear-gradient(160deg,rgba(20,63,53,.92),rgba(11,41,34,.96))] p-4 text-white shadow-[inset_0_1px_rgba(255,255,255,.15)]">
        <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-[#49bd91]/25 blur-2xl" />
        <div className="flex items-end justify-between">
          <div>
            <span className="block text-[10px] font-medium uppercase tracking-[0.12em] text-[#a6c2b8]">
              Hisoblangan summa
            </span>
            <strong className="mt-1 block text-[26px] font-semibold leading-none tracking-tight">
              {fmt(total)} <span className="text-[14px] font-normal text-[#9fd8c0]">$</span>
            </strong>
            <span className="mt-1.5 block text-[10.5px] text-[#9bb5ac]">
              {fmt(kgNum)} kg × ${selected.pricePerTon}/t
            </span>
          </div>
          <div className="grid h-11 w-11 place-items-center rounded-xl bg-white/10 text-[#64d1aa] shadow-[inset_0_1px_rgba(255,255,255,.15)]">
            <Icon name="wallet" size={20} />
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={submit}
        disabled={!kgNum || kgNum <= 0}
        className="tap flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-br from-[#1d5a48] to-[#0e3b2f] text-[13px] font-semibold text-white shadow-[inset_0_1px_rgba(255,255,255,.15),0_14px_30px_-14px_rgba(18,60,50,.7)] hover:from-[#226a54] hover:to-[#11473a] disabled:opacity-40"
      >
        <Icon name="plus" size={17} />
        Qabul qilish
      </button>
    </div>
  );
}