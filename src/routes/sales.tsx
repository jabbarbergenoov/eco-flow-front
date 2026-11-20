import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useMemo, useState } from 'react';
import Icon from '../components/Icons';
import { useDrawer } from '../components/DrawerProvider';
import { useToast } from '../contexts/ToastContext';
import { api, type Product, type Sale } from '../lib/api';

export const Route = createFileRoute('/sales')({ component: SalesPage });

type SaleKind = 'sale' | 'debt';

const fmtSum = (n: number) =>
  new Intl.NumberFormat('uz-UZ', { maximumFractionDigits: 0 }).format(n);

const fmtDate = (iso: string) =>
  new Intl.DateTimeFormat('uz-UZ', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso));

function SalesPage() {
  const { openDrawer, closeDrawer } = useDrawer();
  const { showToast } = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<SaleKind>('sale');
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const loadData = async () => {
    try {
      setLoading(true);
      const [prods, s] = await Promise.all([
        api.products.getAll(),
        api.sales.getAll(),
      ]);
      setProducts(prods);
      setSales(s);
    } catch (err: any) {
      showToast(err.message || "Ma'lumotlarni yuklashda xatolik", 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const list = useMemo(
    () => sales.filter((s) => s.kind === tab),
    [sales, tab],
  );

  const stats = useMemo(() => {
    const saleTotal = sales.filter((s) => s.kind === 'sale').reduce((a, s) => a + s.total, 0);
    const debtTotal = sales.filter((s) => s.kind === 'debt').reduce((a, s) => a + s.total, 0);
    const saleCount = sales.filter((s) => s.kind === 'sale').length;
    const debtCount = sales.filter((s) => s.kind === 'debt').length;
    return { saleTotal, debtTotal, saleCount, debtCount };
  }, [sales]);

  const handleCreate = async (data: Parameters<typeof api.sales.create>[0]) => {
    try {
      const created = await api.sales.create(data);
      setSales((prev) => [created, ...prev]);
      closeDrawer();
      showToast(
        data.kind === 'debt' ? "Qarzga sotuv qo'shildi!" : "Sotuv qo'shildi!",
        'success'
      );
    } catch (err: any) {
      showToast(err.message || 'Saqlashda xatolik', 'error');
    }
  };

  const openCreate = (kind: SaleKind) => {
    if (products.length === 0) {
      openDrawer(
        <div className="space-y-3 pb-2 text-center">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#fbf3e3] text-[#a87935]">
            <Icon name="box" size={26} />
          </div>
          <p className="text-[13px] font-semibold text-[#192820]">
            Mahsulotlar mavjud emas
          </p>
          <p className="text-[11px] text-[#87928c]">
            Sotuv qo'shishdan oldin «Mahsulotlar» bo'limida kamida bitta mahsulot yarating.
          </p>
        </div>,
        'Sotuv qo\'shish',
      );
      return;
    }
    openDrawer(
      <SaleForm
        kind={kind}
        products={products}
        onSave={handleCreate}
      />,
      kind === 'sale' ? 'Oddiy sotuv' : 'Qarzga sotuv',
    );
  };

  const removeSale = async (id: string) => {
    try {
      await api.sales.delete(id);
      setSales((prev) => prev.filter((s) => s.id !== id));
      setConfirmId(null);
      showToast("Yozuv o'chirildi", 'info');
    } catch (err: any) {
      showToast(err.message || "O'chirishda xatolik", 'error');
    }
  };

  const markPaid = async (id: string) => {
    try {
      const updated = await api.sales.markPaid(id);
      setSales((prev) =>
        prev.map((s) => (s.id === id ? updated : s)),
      );
      showToast("Qarz to'landi deb belgilandi!", 'success');
    } catch (err: any) {
      showToast(err.message || 'Xatolik yuz berdi', 'error');
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#eef3ec] font-[Inter,ui-sans-serif,system-ui,sans-serif]">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-[#20a477]/25 blur-[90px]" />
        <div className="absolute right-[-6rem] top-40 h-80 w-80 rounded-full bg-[#c8a96a]/25 blur-[100px]" />
      </div>

      <div className="relative z-10 mx-auto max-w-5xl px-4 pb-32 pt-6 md:px-8 md:pb-10">
        <header className="rounded-3xl border border-white/70 bg-white/80 p-5 shadow-[0_20px_40px_-18px_rgba(20,60,45,.25)] backdrop-blur-xl md:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-[10px] font-bold tracking-[0.18em] text-[#a88a50]">SOTUV</p>
              <h1 className="mt-1 text-[22px] font-semibold tracking-tight text-[#192820] md:text-[26px]">
                Sotuvlar va qarzlar
              </h1>
              <p className="mt-1 text-[12px] text-[#7a867f]">
                Oddiy sotuv va qarzga sotuvni alohida yuritish
              </p>
            </div>
            <button
              onClick={() => openCreate(tab)}
              className="tap flex items-center gap-2 rounded-2xl bg-gradient-to-br from-[#1d5a48] to-[#0e3b2f] px-4 py-2.5 text-[12px] font-semibold text-white shadow-[0_14px_30px_-14px_rgba(18,60,50,.7)]"
            >
              <Icon name="plus" size={15} />
              Qo'shish
            </button>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-gradient-to-br from-[#eaf7f1] to-[#d7efe4] px-4 py-3">
              <span className="block text-[10px] uppercase tracking-[0.1em] text-[#4f7d6b]">
                Oddiy sotuv
              </span>
              <strong className="mt-1 block text-[16px] text-[#0f4b39]">
                {fmtSum(stats.saleTotal)} so'm
              </strong>
              <span className="mt-0.5 block text-[10px] text-[#4f7d6b]">
                {stats.saleCount} ta yozuv
              </span>
            </div>
            <div className="rounded-2xl bg-gradient-to-br from-[#fbf3e3] to-[#f2e2bf] px-4 py-3">
              <span className="block text-[10px] uppercase tracking-[0.1em] text-[#8a6b35]">
                Qarz
              </span>
              <strong className="mt-1 block text-[16px] text-[#6f5019]">
                {fmtSum(stats.debtTotal)} so'm
              </strong>
              <span className="mt-0.5 block text-[10px] text-[#8a6b35]">
                {stats.debtCount} ta yozuv
              </span>
            </div>
          </div>
        </header>

        <div className="mt-4 flex gap-1.5 rounded-2xl border border-white/70 bg-white/60 p-1 shadow-[inset_0_1px_rgba(255,255,255,.9)] backdrop-blur-md">
          <TabButton
            active={tab === 'sale'}
            onClick={() => setTab('sale')}
            icon="cart"
            label="Oddiy sotuv"
            count={stats.saleCount}
          />
          <TabButton
            active={tab === 'debt'}
            onClick={() => setTab('debt')}
            icon="credit"
            label="Qarz"
            count={stats.debtCount}
            accent="#c8a96a"
          />
        </div>

        {loading ? (
          <div className="mt-4 rounded-3xl border border-white/70 bg-white/60 p-12 text-center text-[13px] text-[#87928c]">
            Sotuvlar yuklanmoqda...
          </div>
        ) : list.length === 0 ? (
          <div className="mt-4 grid place-items-center rounded-3xl border border-dashed border-[#dfe5de] bg-white/80 p-10 text-center backdrop-blur-md">
            <div className="grid h-14 w-14 place-items-center rounded-2xl bg-[#eaf5ef] text-[#18855f]">
              <Icon name={tab === 'sale' ? 'cart' : 'credit'} size={26} />
            </div>
            <p className="mt-3 text-[13px] font-semibold text-[#192820]">
              {tab === 'sale' ? "Hozircha sotuv yo'q" : "Hozircha qarz yo'q"}
            </p>
            <p className="mt-1 max-w-[260px] text-[11px] text-[#87928c]">
              {tab === 'sale'
                ? "Birinchi sotuvni qo'shish uchun «Qo'shish» tugmasini bosing."
                : "Qarzga sotilgan mahsulotlar shu yerda ko'rinadi."}
            </p>
            <button
              onClick={() => openCreate(tab)}
              className="tap mt-4 flex items-center gap-2 rounded-2xl bg-gradient-to-br from-[#1d5a48] to-[#0e3b2f] px-4 py-2.5 text-[12px] font-semibold text-white shadow-[0_14px_30px_-14px_rgba(18,60,50,.7)]"
            >
              <Icon name="plus" size={15} />
              {tab === 'sale' ? "Sotuv qo'shish" : "Qarz qo'shish"}
            </button>
          </div>
        ) : (
          <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {list.map((s) => {
              const isDebt = s.kind === 'debt';
              return (
                <li
                  key={s.id}
                  className="flex flex-col rounded-2xl border border-white/70 bg-white/80 p-4 shadow-[0_12px_26px_-16px_rgba(20,60,45,.3)] backdrop-blur-md"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className={[
                          'grid h-10 w-10 flex-none place-items-center rounded-xl',
                          isDebt
                            ? 'bg-[#fbf3e3] text-[#a87935]'
                            : 'bg-[#eaf5ef] text-[#18855f]',
                        ].join(' ')}
                      >
                        <Icon name={isDebt ? 'credit' : 'cart'} size={18} />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-semibold text-[#192820]">
                          {s.clientName}
                        </p>
                        <p className="mt-0.5 flex items-center gap-1 text-[10.5px] text-[#87928c]">
                          <Icon name="calendar" size={11} />
                          {fmtDate(s.createdAt)}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => setConfirmId(s.id)}
                      aria-label="O'chirish"
                      className="grid h-8 w-8 flex-none place-items-center rounded-full bg-white/70 text-[#a26b62] shadow-[inset_0_1px_rgba(255,255,255,.9)] transition hover:bg-[#fdecea] active:scale-90"
                    >
                      <Icon name="close" size={14} />
                    </button>
                  </div>

                  <div className="mt-3 space-y-1.5 rounded-xl bg-white/60 p-3 text-[11px]">
                    <div className="flex justify-between">
                      <span className="text-[#87928c]">Mahsulot</span>
                      <span className="truncate pl-2 font-medium text-[#25342d]">
                        {s.productName}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#87928c]">Narx</span>
                      <span className="font-medium text-[#25342d]">
                        {fmtSum(s.price)} so'm
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#87928c]">Soni</span>
                      <span className="font-medium text-[#25342d]">{s.qty} dona</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#87928c]">Telefon</span>
                      <a
                        href={`tel:${s.clientPhone}`}
                        className="font-medium text-[#157957] underline-offset-2 hover:underline"
                      >
                        {s.clientPhone}
                      </a>
                    </div>
                  </div>

                  <div className="mt-3 flex items-end justify-between">
                    <div>
                      <span className="block text-[10px] text-[#87928c]">
                        {isDebt ? 'Qarz summasi' : 'Sotuv summasi'}
                      </span>
                      <strong
                        className={[
                          'block text-[16px]',
                          isDebt ? 'text-[#6f5019]' : 'text-[#14503d]',
                        ].join(' ')}
                      >
                        {fmtSum(s.total)}{' '}
                        <span className="text-[10px] font-normal text-[#7a867f]">so'm</span>
                      </strong>
                    </div>
                    {isDebt && (
                      <button
                        onClick={() => markPaid(s.id)}
                        className="tap flex items-center gap-1.5 rounded-xl border border-[#19916a]/40 bg-[#eaf7f1] px-3 py-1.5 text-[11px] font-semibold text-[#14503d] shadow-[inset_0_1px_rgba(255,255,255,.9)]"
                      >
                        <Icon name="check" size={13} />
                        To'landi
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {confirmId && (
        <ConfirmDialog
          title="Yozuvni o'chirish?"
          message="Bu amalni qaytarib bo'lmaydi."
          onCancel={() => setConfirmId(null)}
          onConfirm={() => removeSale(confirmId)}
        />
      )}
    </div>
  );
}

function TabButton({
  active,
  onClick,
  icon,
  label,
  count,
  accent = '#20a477',
}: {
  active: boolean;
  onClick: () => void;
  icon: 'cart' | 'credit';
  label: string;
  count: number;
  accent?: string;
}) {
  return (
    <button
      onClick={onClick}
      className={[
        'tap flex flex-1 items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-[12px] font-semibold',
        active ? 'text-white' : 'text-[#4d5c54] hover:bg-white/60',
      ].join(' ')}
      style={
        active
          ? {
              background: `linear-gradient(135deg, ${accent}, ${accent}cc)`,
              boxShadow: `0 10px 22px -12px ${accent}`,
            }
          : undefined
      }
    >
      <Icon name={icon} size={15} />
      {label}
      <span
        className={[
          'ml-1 rounded-full px-1.5 py-0.5 text-[10px] font-bold',
          active ? 'bg-white/25 text-white' : 'bg-[#eef0ee] text-[#68726c]',
        ].join(' ')}
      >
        {count}
      </span>
    </button>
  );
}

function SaleForm({
  kind,
  products,
  onSave,
}: {
  kind: SaleKind;
  products: Product[];
  onSave: (s: {
    kind: SaleKind;
    clientName: string;
    clientPhone: string;
    productId: string;
    productName: string;
    price: number;
    qty: number;
    total: number;
  }) => void;
}) {
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [productId, setProductId] = useState<string>(products[0]?.id ?? '');
  const [qty, setQty] = useState('1');
  const [touched, setTouched] = useState(false);

  const selected = products.find((p) => p.id === productId);
  const priceNum = selected?.price ?? 0;
  const qtyNum = Math.max(1, Number(qty.replace(/\D/g, '')) || 1);
  const total = priceNum * qtyNum;

  const phoneDigits = clientPhone.replace(/\D/g, '');
  const valid =
    clientName.trim().length >= 2 &&
    phoneDigits.length >= 7 &&
    !!selected &&
    qtyNum > 0;

  const submit = () => {
    setTouched(true);
    if (!valid || !selected) return;
    onSave({
      kind,
      clientName: clientName.trim(),
      clientPhone: clientPhone.trim(),
      productId: selected.id,
      productName: selected.name,
      price: selected.price,
      qty: qtyNum,
      total,
    });
  };

  return (
    <div className="space-y-4 pb-2 font-[Inter,ui-sans-serif,system-ui,sans-serif]">
      <div
        className={[
          'flex items-center gap-2 rounded-2xl px-3 py-2 text-[11px] font-semibold',
          kind === 'debt'
            ? 'bg-[#fbf3e3] text-[#8a6b35]'
            : 'bg-[#eaf7f1] text-[#14503d]',
        ].join(' ')}
      >
        <Icon name={kind === 'debt' ? 'credit' : 'cart'} size={14} />
        {kind === 'debt' ? "Qarzga sotuv" : 'Oddiy sotuv'}
      </div>

      <label className="block">
        <span className="block text-[10px] font-semibold uppercase tracking-[0.1em] text-[#4d5c54]">
          Mijoz ismi
        </span>
        <div
          className={[
            'mt-1.5 flex h-12 items-center rounded-2xl border bg-white/90 px-3.5 shadow-[inset_0_1px_rgba(255,255,255,.9)]',
            touched && clientName.trim().length < 2
              ? 'border-[#d86a64] ring-2 ring-[#d86a64]/20'
              : 'border-white/80 focus-within:border-[#19916a] focus-within:ring-2 focus-within:ring-[#19916a]/20',
          ].join(' ')}
        >
          <Icon name="users" size={16} className="text-[#7a867f]" />
          <input
            value={clientName}
            onChange={(e) => setClientName(e.target.value)}
            placeholder="Masalan, Aziz Karimov"
            className="ml-2 min-w-0 flex-1 bg-transparent text-[13px] text-[#14261f] outline-none placeholder:text-[#a0aaa4]"
            autoFocus
          />
        </div>
      </label>

      <label className="block">
        <span className="block text-[10px] font-semibold uppercase tracking-[0.1em] text-[#4d5c54]">
          Telefon raqami
        </span>
        <div
          className={[
            'mt-1.5 flex h-12 items-center rounded-2xl border bg-white/90 px-3.5 shadow-[inset_0_1px_rgba(255,255,255,.9)]',
            touched && phoneDigits.length < 7
              ? 'border-[#d86a64] ring-2 ring-[#d86a64]/20'
              : 'border-white/80 focus-within:border-[#19916a] focus-within:ring-2 focus-within:ring-[#19916a]/20',
          ].join(' ')}
        >
          <span className="text-[12px] font-medium text-[#7a867f]">+998</span>
          <input
            value={clientPhone}
            onChange={(e) => setClientPhone(e.target.value)}
            inputMode="tel"
            placeholder="90 123 45 67"
            className="ml-2 min-w-0 flex-1 bg-transparent text-[13px] text-[#14261f] outline-none placeholder:text-[#a0aaa4]"
          />
        </div>
      </label>

      <div>
        <span className="block text-[10px] font-semibold uppercase tracking-[0.1em] text-[#4d5c54]">
          Mahsulot
        </span>
        <div className="mt-1.5 grid max-h-[220px] grid-cols-1 gap-1.5 overflow-y-auto pr-1">
          {products.map((p) => {
            const active = p.id === productId;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setProductId(p.id)}
                className={[
                  'tap flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left',
                  active
                    ? 'border-[#19916a] bg-[#eaf7f1]'
                    : 'border-white/70 bg-white/70 hover:bg-white',
                ].join(' ')}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <span
                    className={[
                      'grid h-8 w-8 flex-none place-items-center rounded-lg',
                      active ? 'bg-[#19916a] text-white' : 'bg-[#eaf5ef] text-[#18855f]',
                    ].join(' ')}
                  >
                    <Icon name="box" size={14} />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-[12px] font-semibold text-[#192820]">
                      {p.name}
                    </span>
                    <span className="block text-[10px] text-[#87928c]">
                      {fmtSum(p.price)} so'm
                    </span>
                  </span>
                </span>
                {active && <Icon name="check" size={16} className="text-[#19916a]" />}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <label className="block">
          <span className="block text-[10px] font-semibold uppercase tracking-[0.1em] text-[#4d5c54]">
            Narx
          </span>
          <div className="mt-1.5 flex h-12 items-center rounded-2xl border border-white/80 bg-[#f6f8f5] px-3.5">
            <input
              value={fmtSum(priceNum)}
              readOnly
              className="min-w-0 flex-1 bg-transparent text-[14px] font-semibold text-[#7a867f] outline-none"
            />
            <span className="ml-1 text-[11px] text-[#7a867f]">so'm</span>
          </div>
        </label>

        <label className="block">
          <span className="block text-[10px] font-semibold uppercase tracking-[0.1em] text-[#4d5c54]">
            Soni
          </span>
          <div className="mt-1.5 flex h-12 items-center rounded-2xl border border-white/80 bg-white/90 px-3.5 shadow-[inset_0_1px_rgba(255,255,255,.9)] focus-within:border-[#19916a] focus-within:ring-2 focus-within:ring-[#19916a]/20">
            <button
              type="button"
              onClick={() => setQty(String(Math.max(1, qtyNum - 1)))}
              className="tap grid h-7 w-7 place-items-center rounded-lg bg-[#eef3ec] text-[#4d5c54]"
              aria-label="Kamaytirish"
            >
              −
            </button>
            <input
              value={qty}
              onChange={(e) => setQty(e.target.value)}
              inputMode="numeric"
              className="min-w-0 flex-1 bg-transparent text-center text-[14px] font-semibold text-[#14261f] outline-none"
            />
            <button
              type="button"
              onClick={() => setQty(String(qtyNum + 1))}
              className="tap grid h-7 w-7 place-items-center rounded-lg bg-[#eef3ec] text-[#4d5c54]"
              aria-label="Ko'paytirish"
            >
              +
            </button>
          </div>
        </label>
      </div>

      <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[linear-gradient(160deg,rgba(20,63,53,.92),rgba(11,41,34,.96))] p-4 text-white shadow-[inset_0_1px_rgba(255,255,255,.15)]">
        <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-[#49bd91]/25 blur-2xl" />
        <div className="flex items-end justify-between">
          <div>
            <span className="block text-[10px] font-medium uppercase tracking-[0.12em] text-[#a6c2b8]">
              Jami summa
            </span>
            <strong className="mt-1 block text-[26px] font-semibold leading-none tracking-tight">
              {fmtSum(total)}{' '}
              <span className="text-[14px] font-normal text-[#9fd8c0]">so'm</span>
            </strong>
            <span className="mt-1.5 block text-[10.5px] text-[#9bb5ac]">
              {fmtSum(priceNum)} × {qtyNum} dona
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
