import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useMemo, useState } from 'react';
import Icon from '../components/Icons';
import { useDrawer } from '../components/DrawerProvider';
import { useToast } from '../contexts/ToastContext';
import { api, type Product } from '../lib/api';

export const Route = createFileRoute('/products')({ component: ProductsPage });

const CATEGORIES: { id: Product['category']; label: string; accent: string }[] = [
  { id: 'toilet', label: "Tualet qog'ozi", accent: '#20a477' },
  { id: 'napkin', label: 'Salfetka', accent: '#3e74a2' },
  { id: 'towel', label: "Qog'oz sochiq", accent: '#a87935' },
  { id: 'office', label: "Ofis qog'ozi", accent: '#567b6d' },
  { id: 'other', label: 'Boshqa', accent: '#8c9690' },
];

const fmtSum = (n: number) =>
  new Intl.NumberFormat('uz-UZ', { maximumFractionDigits: 0 }).format(n);

function ProductsPage() {
  const { openDrawer, closeDrawer } = useDrawer();
  const { showToast } = useToast();
  const [items, setItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | Product['category']>('all');
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const loadData = async () => {
    try {
      setLoading(true);
      const data = await api.products.getAll();
      setItems(data);
    } catch (err: any) {
      showToast(err.message || 'Mahsulotlarni yuklashda xatolik', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((p) => {
      const okCat = filter === 'all' || p.category === filter;
      const okQ = !q || p.name.toLowerCase().includes(q);
      return okCat && okQ;
    });
  }, [items, query, filter]);

  const handleSave = async (data: { name: string; category: Product['category']; price: number }) => {
    try {
      const created = await api.products.create(data);
      setItems((prev) => [created, ...prev]);
      closeDrawer();
      showToast("Mahsulot muvaffaqiyatli qo'shildi!", 'success');
    } catch (err: any) {
      showToast(err.message || 'Saqlashda xatolik', 'error');
    }
  };

  const removeProduct = async (id: string) => {
    try {
      await api.products.delete(id);
      setItems((prev) => prev.filter((p) => p.id !== id));
      setConfirmId(null);
      showToast("Mahsulot o'chirildi", 'info');
    } catch (err: any) {
      showToast(err.message || "O'chirishda xatolik", 'error');
    }
  };

  const openCreate = () => {
    openDrawer(
      <ProductForm onSave={handleSave} />,
      'Yangi mahsulot',
    );
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#eef3ec] font-[Inter,ui-sans-serif,system-ui,sans-serif]">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-[#20a477]/25 blur-[90px]" />
        <div className="absolute right-[-6rem] top-40 h-80 w-80 rounded-full bg-[#3e74a2]/20 blur-[100px]" />
      </div>

      <div className="relative z-10 mx-auto max-w-5xl px-4 pb-32 pt-6 md:px-8 md:pb-10">
        <header className="rounded-3xl border border-white/70 bg-white/80 p-5 shadow-[0_20px_40px_-18px_rgba(20,60,45,.25)] backdrop-blur-xl md:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-[10px] font-bold tracking-[0.18em] text-[#a88a50]">MAHSULOTLAR</p>
              <h1 className="mt-1 text-[22px] font-semibold tracking-tight text-[#192820] md:text-[26px]">
                Sizning mahsulotlaringiz
              </h1>
              <p className="mt-1 text-[12px] text-[#7a867f]">
                Tualet qog'ozi, salfetka, sochiq va boshqalar
              </p>
            </div>
            <button
              onClick={openCreate}
              className="tap flex items-center gap-2 rounded-2xl bg-gradient-to-br from-[#1d5a48] to-[#0e3b2f] px-4 py-2.5 text-[12px] font-semibold text-white shadow-[0_14px_30px_-14px_rgba(18,60,50,.7)]"
            >
              <Icon name="plus" size={15} />
              Qo'shish
            </button>
          </div>

          <div className="mt-4 inline-flex items-center gap-2 rounded-2xl bg-gradient-to-br from-[#eaf7f1] to-[#d7efe4] px-4 py-2.5">
            <span className="text-[10px] uppercase tracking-[0.1em] text-[#4f7d6b]">
              Jami
            </span>
            <strong className="text-[16px] text-[#0f4b39]">{items.length} ta</strong>
          </div>
        </header>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <div className="flex h-11 min-w-[200px] flex-1 items-center rounded-2xl border border-white/80 bg-white/80 px-3 shadow-[inset_0_1px_rgba(255,255,255,.9)] focus-within:border-[#19916a] focus-within:ring-2 focus-within:ring-[#19916a]/20">
            <Icon name="search" size={16} className="text-[#849087]" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Mahsulot qidirish..."
              className="ml-2 min-w-0 flex-1 bg-transparent text-[13px] text-[#25342d] outline-none placeholder:text-[#a0aaa4]"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            <FilterChip active={filter === 'all'} onClick={() => setFilter('all')}>
              Barchasi
            </FilterChip>
            {CATEGORIES.map((c) => (
              <FilterChip
                key={c.id}
                active={filter === c.id}
                accent={c.accent}
                onClick={() => setFilter(c.id)}
              >
                {c.label}
              </FilterChip>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="mt-4 rounded-3xl border border-white/70 bg-white/60 p-12 text-center text-[13px] text-[#87928c]">
            Mahsulotlar yuklanmoqda...
          </div>
        ) : filtered.length === 0 ? (
          <div className="mt-4 grid place-items-center rounded-3xl border border-dashed border-[#dfe5de] bg-white/80 p-10 text-center backdrop-blur-md">
            <div className="grid h-14 w-14 place-items-center rounded-2xl bg-[#eaf5ef] text-[#18855f]">
              <Icon name="box" size={26} />
            </div>
            <p className="mt-3 text-[13px] font-semibold text-[#192820]">
              {items.length === 0 ? "Hozircha mahsulot yo'q" : 'Hech narsa topilmadi'}
            </p>
            <p className="mt-1 max-w-[260px] text-[11px] text-[#87928c]">
              {items.length === 0
                ? "Birinchi mahsulotni qo'shish uchun «Qo'shish» tugmasini bosing."
                : "Boshqa so'z yoki kategoriya bilan urinib ko'ring."}
            </p>
            {items.length === 0 && (
              <button
                onClick={openCreate}
                className="tap mt-4 flex items-center gap-2 rounded-2xl bg-gradient-to-br from-[#1d5a48] to-[#0e3b2f] px-4 py-2.5 text-[12px] font-semibold text-white shadow-[0_14px_30px_-14px_rgba(18,60,50,.7)]"
              >
                <Icon name="plus" size={15} />
                Mahsulot qo'shish
              </button>
            )}
          </div>
        ) : (
          <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((p) => {
              const cat = CATEGORIES.find((c) => c.id === p.category) || CATEGORIES[0];
              return (
                <li
                  key={p.id}
                  className="group relative flex flex-col rounded-2xl border border-white/70 bg-white/80 p-4 shadow-[0_12px_26px_-16px_rgba(20,60,45,.3)] backdrop-blur-md"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span
                      className="grid h-11 w-11 place-items-center rounded-xl"
                      style={{ background: `${cat.accent}22`, color: cat.accent }}
                    >
                      <Icon name="recycle" size={19} />
                    </span>
                    <button
                      onClick={() => setConfirmId(p.id)}
                      aria-label="O'chirish"
                      className="grid h-8 w-8 place-items-center rounded-full bg-white/70 text-[#a26b62] shadow-[inset_0_1px_rgba(255,255,255,.9)] transition hover:bg-[#fdecea] active:scale-90"
                    >
                      <Icon name="close" size={14} />
                    </button>
                  </div>
                  <h3 className="mt-3 line-clamp-2 min-h-[2.4em] text-[13px] font-semibold text-[#192820]">
                    {p.name}
                  </h3>
                  <p className="mt-1 text-[10.5px] text-[#87928c]">{cat.label}</p>

                  <div className="mt-3">
                    <span className="block text-[10px] text-[#87928c]">Narx</span>
                    <strong className="block text-[15px] text-[#14503d]">
                      {fmtSum(p.price)}{' '}
                      <span className="text-[10px] font-normal text-[#7a867f]">so'm</span>
                    </strong>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {confirmId && (
        <ConfirmDialog
          title="Mahsulotni o'chirish?"
          message="Bu amalni qaytarib bo'lmaydi. Mahsulot butunlay o'chiriladi."
          onCancel={() => setConfirmId(null)}
          onConfirm={() => removeProduct(confirmId)}
        />
      )}
    </div>
  );
}

function FilterChip({
  active,
  accent,
  onClick,
  children,
}: {
  active: boolean;
  accent?: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={[
        'tap flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-medium',
        active
          ? 'border-transparent text-white'
          : 'border-white/70 bg-white/70 text-[#4d5c54] hover:bg-white',
      ].join(' ')}
      style={
        active
          ? {
              background: `linear-gradient(135deg, ${accent ?? '#20a477'}, ${accent ?? '#20a477'}cc)`,
              boxShadow: `0 8px 18px -10px ${accent ?? '#20a477'}`,
            }
          : undefined
      }
    >
      {children}
    </button>
  );
}

function ProductForm({ onSave }: { onSave: (p: { name: string; category: Product['category']; price: number }) => void }) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<Product['category']>('toilet');
  const [price, setPrice] = useState('');
  const [touched, setTouched] = useState(false);

  const priceNum = Number(price.replace(/\s/g, '').replace(',', '.')) || 0;
  const valid = name.trim().length >= 2 && priceNum > 0;

  const submit = () => {
    setTouched(true);
    if (!valid) return;
    onSave({
      name: name.trim(),
      category,
      price: priceNum,
    });
  };

  return (
    <div className="space-y-4 pb-2 font-[Inter,ui-sans-serif,system-ui,sans-serif]">
      <label className="block">
        <span className="block text-[10px] font-semibold uppercase tracking-[0.1em] text-[#4d5c54]">
          Nomi
        </span>
        <div
          className={[
            'mt-1.5 flex h-12 items-center rounded-2xl border bg-white/90 px-3.5 shadow-[inset_0_1px_rgba(255,255,255,.9)]',
            touched && name.trim().length < 2
              ? 'border-[#d86a64] ring-2 ring-[#d86a64]/20'
              : 'border-white/80 focus-within:border-[#19916a] focus-within:ring-2 focus-within:ring-[#19916a]/20',
          ].join(' ')}
        >
          <Icon name="box" size={16} className="text-[#7a867f]" />
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Masalan, Tualet qog'ozi «Soft»"
            className="ml-2 min-w-0 flex-1 bg-transparent text-[13px] text-[#14261f] outline-none placeholder:text-[#a0aaa4]"
            autoFocus
          />
        </div>
      </label>

      <div>
        <span className="block text-[10px] font-semibold uppercase tracking-[0.1em] text-[#4d5c54]">
          Kategoriya
        </span>
        <div className="mt-1.5 flex flex-wrap gap-2">
          {CATEGORIES.map((c) => {
            const active = c.id === category;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setCategory(c.id)}
                className={[
                  'tap flex items-center gap-1.5 rounded-2xl border px-3 py-1.5 text-[12px] font-medium',
                  active ? 'border-transparent text-white' : 'border-white/70 bg-white/70 text-[#3a4a42]',
                ].join(' ')}
                style={
                  active
                    ? {
                        background: `linear-gradient(135deg, ${c.accent}, ${c.accent}cc)`,
                        boxShadow: `0 8px 18px -10px ${c.accent}`,
                      }
                    : undefined
                }
              >
                {c.label}
              </button>
            );
          })}
        </div>
      </div>

      <label className="block">
        <span className="block text-[10px] font-semibold uppercase tracking-[0.1em] text-[#4d5c54]">
          Narxi
        </span>
        <div
          className={[
            'mt-1.5 flex h-12 items-center rounded-2xl border bg-white/90 px-3.5 shadow-[inset_0_1px_rgba(255,255,255,.9)]',
            touched && priceNum <= 0
              ? 'border-[#d86a64] ring-2 ring-[#d86a64]/20'
              : 'border-white/80 focus-within:border-[#19916a] focus-within:ring-2 focus-within:ring-[#19916a]/20',
          ].join(' ')}
        >
          <input
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            inputMode="numeric"
            placeholder="0"
            className="min-w-0 flex-1 bg-transparent text-[16px] font-semibold text-[#14261f] outline-none placeholder:text-[#a0aaa4]"
          />
          <span className="ml-1 text-[11px] text-[#7a867f]">so'm</span>
        </div>
      </label>

      <button
        type="button"
        onClick={submit}
        disabled={!valid}
        className="tap flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-br from-[#1d5a48] to-[#0e3b2f] text-[13px] font-semibold text-white shadow-[inset_0_1px_rgba(255,255,255,.15),0_14px_30px_-14px_rgba(18,60,50,.7)] hover:from-[#226a54] hover:to-[#11473a] disabled:opacity-40"
      >
        <Icon name="check" size={17} />
        Saqlash
      </button>
    </div>
  );
}

function ConfirmDialog({
  title,
  message,
  onCancel,
  onConfirm,
}: {
  title: string;
  message: string;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <div className="fixed inset-0 z-[120] grid place-items-center bg-[#081c16]/55 p-4 backdrop-blur-md">
      <div className="w-full max-w-[360px] rounded-3xl border border-white/60 bg-white/95 p-5 shadow-[0_30px_70px_-20px_rgba(10,40,30,.5)] backdrop-blur-xl">
        <h3 className="text-[15px] font-semibold text-[#192820]">{title}</h3>
        <p className="mt-1.5 text-[12px] text-[#7a867f]">{message}</p>
        <div className="mt-5 grid grid-cols-2 gap-2.5">
          <button
            onClick={onCancel}
            className="tap h-11 rounded-2xl border border-[#dfe5de] bg-white text-[12px] font-semibold text-[#4d5c54]"
          >
            Bekor qilish
          </button>
          <button
            onClick={onConfirm}
            className="tap h-11 rounded-2xl bg-gradient-to-br from-[#d86a64] to-[#b84a45] text-[12px] font-semibold text-white shadow-[0_14px_30px_-14px_rgba(184,74,69,.7)]"
          >
            O'chirish
          </button>
        </div>
      </div>
    </div>
  );
}
