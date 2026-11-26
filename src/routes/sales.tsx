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
  const [payingDebt, setPayingDebt] = useState<Sale | null>(null);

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
    const directSaleTotal = sales.filter((s) => s.kind === 'sale').reduce((a, s) => a + s.total, 0);
    const debtPaidTotal = sales.filter((s) => s.kind === 'debt').reduce((a, s) => a + (s.paidAmount || 0), 0);
    const debtRemainingTotal = sales.filter((s) => s.kind === 'debt').reduce((a, s) => a + Math.max(0, s.total - (s.paidAmount || 0)), 0);
    const saleCount = sales.filter((s) => s.kind === 'sale').length;
    const debtCount = sales.filter((s) => s.kind === 'debt').length;

    return {
      saleTotal: directSaleTotal + debtPaidTotal,
      directSaleTotal,
      debtPaidTotal,
      debtTotal: debtRemainingTotal,
      saleCount,
      debtCount,
    };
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

  const handlePayDebt = async (id: string, amount?: number) => {
    try {
      const updated = await api.sales.markPaid(id, amount);
      setSales((prev) => prev.map((s) => (s.id === id ? updated : s)));
      setPayingDebt(null);

      if (updated.kind === 'sale') {
        showToast("Qarz to'liq to'landi va oddiy sotuvga o'tkazildi!", 'success');
      } else {
        const remaining = Math.max(0, updated.total - (updated.paidAmount || 0));
        showToast(`To'lov qabul qilindi! Qoldiq qarz: ${fmtSum(remaining)} so'm`, 'success');
      }
    } catch (err: any) {
      showToast(err.message || "To'lovni saqlashda xatolik", 'error');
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
                Oddiy sotuv va qarzga sotuvni alohida yuritish hamda qarzni bo'lib to'lash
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
                Kassaga tushgan
              </span>
              <strong className="mt-1 block text-[16px] text-[#0f4b39]">
                {fmtSum(stats.saleTotal)} so'm
              </strong>
              <span className="mt-0.5 block text-[10px] text-[#4f7d6b]">
                {stats.saleCount} ta to'liq sotuv
                {stats.debtPaidTotal > 0 && ` • Qarzdan: ${fmtSum(stats.debtPaidTotal)}`}
              </span>
            </div>
            <div className="rounded-2xl bg-gradient-to-br from-[#fbf3e3] to-[#f2e2bf] px-4 py-3">
              <span className="block text-[10px] uppercase tracking-[0.1em] text-[#8a6b35]">
                Qarz (qoldiq)
              </span>
              <strong className="mt-1 block text-[16px] text-[#6f5019]">
                {fmtSum(stats.debtTotal)} so'm
              </strong>
              <span className="mt-0.5 block text-[10px] text-[#8a6b35]">
                {stats.debtCount} ta faol qarz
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
              {tab === 'sale' ? "Hozircha sotuv yo'q" : "Hozircha faol qarz yo'q"}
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
              const paidAmount = s.paidAmount || 0;
              const remainingDebt = Math.max(0, s.total - paidAmount);
              const isPartiallyPaid = isDebt && paidAmount > 0;
              const paidPercent =
                isDebt && s.total > 0
                  ? Math.min(100, Math.round((paidAmount / s.total) * 100))
                  : 100;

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
                        <div className="flex items-center gap-2">
                          <p className="truncate text-[13px] font-semibold text-[#192820]">
                            {s.clientName}
                          </p>
                          {isDebt && (
                            <span
                              className={[
                                'rounded-full px-2 py-0.5 text-[9.5px] font-semibold',
                                isPartiallyPaid
                                  ? 'bg-[#fef3c7] text-[#92400e]'
                                  : 'bg-[#fee2e2] text-[#991b1b]',
                              ].join(' ')}
                            >
                              {isPartiallyPaid
                                ? `Qisman: ${paidPercent}%`
                                : "To'lanmagan"}
                            </span>
                          )}
                        </div>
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

                    {isDebt && (
                      <div className="border-t border-[#e2e8e3] pt-1.5">
                        <div className="flex justify-between text-[#87928c]">
                          <span>Jami qiymat</span>
                          <span>{fmtSum(s.total)} so'm</span>
                        </div>
                        {paidAmount > 0 && (
                          <div className="flex justify-between text-[#157957]">
                            <span>To'langan</span>
                            <span className="font-medium">+{fmtSum(paidAmount)} so'm</span>
                          </div>
                        )}
                        {/* Progress bar */}
                        {paidAmount > 0 && (
                          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#e5e9e4]">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-[#20a477] to-[#157957]"
                              style={{ width: `${paidPercent}%` }}
                            />
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="mt-3 flex items-end justify-between">
                    <div>
                      <span className="block text-[10px] text-[#87928c]">
                        {isDebt ? 'Qoldiq qarz' : 'Sotuv summasi'}
                      </span>
                      <strong
                        className={[
                          'block text-[16px]',
                          isDebt ? 'text-[#6f5019]' : 'text-[#14503d]',
                        ].join(' ')}
                      >
                        {fmtSum(isDebt ? remainingDebt : s.total)}{' '}
                        <span className="text-[10px] font-normal text-[#7a867f]">so'm</span>
                      </strong>
                    </div>
                    {isDebt && (
                      <button
                        onClick={() => setPayingDebt(s)}
                        className="tap flex items-center gap-1.5 rounded-xl border border-[#19916a]/40 bg-[#eaf7f1] px-3.5 py-2 text-[11px] font-semibold text-[#14503d] shadow-[inset_0_1px_rgba(255,255,255,.9)] transition hover:bg-[#d8efe4]"
                      >
                        <Icon name="credit" size={13} />
                        To'lov qilish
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

      {payingDebt && (
        <PayDebtDialog
          sale={payingDebt}
          onCancel={() => setPayingDebt(null)}
          onConfirm={(amount) => handlePayDebt(payingDebt.id, amount)}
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
    paidAmount?: number;
  }) => void;
}) {
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [productId, setProductId] = useState<string>(products[0]?.id ?? '');
  const [qty, setQty] = useState('1');
  const [initialPaid, setInitialPaid] = useState('');
  const [touched, setTouched] = useState(false);

  const selected = products.find((p) => p.id === productId);
  const priceNum = selected?.price ?? 0;
  const qtyNum = Math.max(1, Number(qty.replace(/\D/g, '')) || 1);
  const total = priceNum * qtyNum;
  const initialPaidNum = Math.min(total, Math.max(0, Number(initialPaid.replace(/\D/g, '')) || 0));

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
      paidAmount: kind === 'debt' ? initialPaidNum : total,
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

      {kind === 'debt' && (
        <label className="block">
          <div className="flex items-center justify-between">
            <span className="block text-[10px] font-semibold uppercase tracking-[0.1em] text-[#4d5c54]">
              Dastlabki to'lov (ixtiyoriy)
            </span>
            {initialPaidNum > 0 && (
              <span className="text-[10px] font-medium text-[#157957]">
                Qoldiq qarz: {fmtSum(Math.max(0, total - initialPaidNum))} so'm
              </span>
            )}
          </div>
          <div className="mt-1.5 flex h-12 items-center rounded-2xl border border-white/80 bg-white/90 px-3.5 shadow-[inset_0_1px_rgba(255,255,255,.9)] focus-within:border-[#19916a] focus-within:ring-2 focus-within:ring-[#19916a]/20">
            <Icon name="wallet" size={16} className="text-[#7a867f]" />
            <input
              value={initialPaid}
              onChange={(e) => setInitialPaid(e.target.value)}
              inputMode="numeric"
              placeholder="Masalan: 200 000 (agar hozir to'lagan bo'lsa)"
              className="ml-2 min-w-0 flex-1 bg-transparent text-[13px] text-[#14261f] outline-none placeholder:text-[#a0aaa4]"
            />
            {initialPaid && (
              <span className="text-[11px] text-[#7a867f]">so'm</span>
            )}
          </div>
        </label>
      )}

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

function PayDebtDialog({
  sale,
  onCancel,
  onConfirm,
}: {
  sale: Sale;
  onCancel: () => void;
  onConfirm: (amount?: number) => void;
}) {
  const currentPaid = sale.paidAmount || 0;
  const remaining = Math.max(0, sale.total - currentPaid);

  const [amountStr, setAmountStr] = useState('');
  const amountNum = Math.max(0, Number(amountStr) || 0);
  const isFullPay = amountNum >= remaining && amountNum > 0;
  const remainingAfter = Math.max(0, remaining - amountNum);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (amountNum <= 0) return;
    onConfirm(amountNum);
  };

  return (
    <div className="fixed inset-0 z-[120] grid place-items-center bg-[#081c16]/55 p-4 backdrop-blur-md">
      <div className="w-full max-w-[420px] rounded-3xl border border-white/60 bg-white/95 p-5 shadow-[0_30px_70px_-20px_rgba(10,40,30,.5)] backdrop-blur-xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-xl bg-[#fbf3e3] text-[#a87935]">
                <Icon name="credit" size={16} />
              </span>
              <div>
                <h3 className="text-[16px] font-bold text-[#192820]">Qarzni to'lash</h3>
                <p className="text-[11px] text-[#7a867f]">Qarzni to'liq yoki qisman to'lash</p>
              </div>
            </div>
          </div>
          <button
            onClick={onCancel}
            aria-label="Yopish"
            className="grid h-7 w-7 place-items-center rounded-full bg-white/70 text-[#7a867f] transition hover:bg-slate-100"
          >
            <Icon name="close" size={14} />
          </button>
        </div>

        {/* Customer & Product Card */}
        <div className="mt-4 space-y-1.5 rounded-2xl bg-[#f4f7f3] p-3 text-[11.5px]">
          <div className="flex justify-between">
            <span className="text-[#7a867f]">Mijoz:</span>
            <span className="font-semibold text-[#192820]">{sale.clientName} ({sale.clientPhone})</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#7a867f]">Mahsulot:</span>
            <span className="font-medium text-[#25342d]">{sale.productName} ({sale.qty} dona)</span>
          </div>
          <div className="mt-2 flex justify-between border-t border-[#e2e8e3] pt-2 text-[#7a867f]">
            <span>Jami summa:</span>
            <span>{fmtSum(sale.total)} so'm</span>
          </div>
          {currentPaid > 0 && (
            <div className="flex justify-between text-[#157957]">
              <span>Avval to'langan:</span>
              <span className="font-medium">+{fmtSum(currentPaid)} so'm</span>
            </div>
          )}
          <div className="flex justify-between text-[13px] font-bold text-[#a87935]">
            <span>Hozirgi qoldiq qarz:</span>
            <span>{fmtSum(remaining)} so'm</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          <label className="block">
            <span className="block text-[11px] font-semibold text-[#4d5c54]">
              To'lanayotgan summa
            </span>
            <div className="mt-1 flex h-12 items-center rounded-2xl border border-[#dfe5de] bg-white px-3.5 shadow-inner focus-within:border-[#19916a] focus-within:ring-2 focus-within:ring-[#19916a]/20">
              <input
                value={amountStr ? fmtSum(Number(amountStr)) : ''}
                onChange={(e) => {
                  const digits = e.target.value.replace(/\D/g, '');
                  const num = Number(digits) || 0;
                  if (num > remaining) {
                    setAmountStr(String(remaining));
                  } else {
                    setAmountStr(digits ? String(num) : '');
                  }
                }}
                inputMode="numeric"
                autoFocus
                placeholder={`0 (qoldiq: ${fmtSum(remaining)})`}
                className="min-w-0 flex-1 bg-transparent text-[16px] font-bold text-[#14261f] outline-none"
              />
              <span className="text-[12px] font-medium text-[#7a867f]">so'm</span>
            </div>
          </label>

          {/* Quick buttons */}
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setAmountStr(String(remaining))}
              className="tap rounded-xl bg-[#eaf7f1] px-2.5 py-1 text-[11px] font-semibold text-[#14503d] hover:bg-[#d8efe4]"
            >
              To'liq to'lash ({fmtSum(remaining)})
            </button>
            {remaining >= 100000 && (
              <button
                type="button"
                onClick={() => setAmountStr(String(Math.min(remaining, Math.round(remaining / 2))))}
                className="tap rounded-xl bg-white border border-[#dfe5de] px-2.5 py-1 text-[11px] font-medium text-[#4d5c54] hover:bg-[#f4f7f3]"
              >
                50% ({fmtSum(Math.round(remaining / 2))})
              </button>
            )}
            {remaining >= 100000 && (
              <button
                type="button"
                onClick={() => setAmountStr(String(Math.min(remaining, 100000)))}
                className="tap rounded-xl bg-white border border-[#dfe5de] px-2.5 py-1 text-[11px] font-medium text-[#4d5c54] hover:bg-[#f4f7f3]"
              >
                100 000
              </button>
            )}
            {remaining >= 200000 && (
              <button
                type="button"
                onClick={() => setAmountStr(String(Math.min(remaining, 200000)))}
                className="tap rounded-xl bg-white border border-[#dfe5de] px-2.5 py-1 text-[11px] font-medium text-[#4d5c54] hover:bg-[#f4f7f3]"
              >
                200 000
              </button>
            )}
          </div>

          {/* Result preview banner */}
          <div
            className={[
              'rounded-xl p-2.5 text-[11px]',
              isFullPay
                ? 'bg-[#eaf7f1] text-[#14503d]'
                : amountNum > 0
                ? 'bg-[#fbf3e3] text-[#8a6b35]'
                : 'bg-[#f6f8f5] text-[#7a867f]',
            ].join(' ')}
          >
            {isFullPay ? (
              <div className="flex items-center gap-1.5 font-semibold">
                <Icon name="check" size={14} className="text-[#19916a]" />
                <span>Qarz to'liq yopiladi va «Oddiy sotuv»ga o'tkaziladi</span>
              </div>
            ) : amountNum > 0 ? (
              <div>
                <span>To'lovdan keyin qoladigan qarz: </span>
                <strong className="font-semibold text-[#6f5019]">{fmtSum(remainingAfter)} so'm</strong>
              </div>
            ) : (
              <span>To'lov summasini kiriting yoki yuqoridagi tugmalardan birini bosing</span>
            )}
          </div>

          <div className="mt-5 grid grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              onClick={onCancel}
              className="tap h-11 rounded-2xl border border-[#dfe5de] bg-white text-[12px] font-semibold text-[#4d5c54]"
            >
              Bekor qilish
            </button>
            <button
              type="submit"
              disabled={amountNum <= 0}
              className="tap flex h-11 items-center justify-center gap-1.5 rounded-2xl bg-gradient-to-br from-[#1d5a48] to-[#0e3b2f] text-[12px] font-semibold text-white shadow-[0_14px_30px_-14px_rgba(18,60,50,.7)] disabled:opacity-40"
            >
              <Icon name="check" size={15} />
              {amountNum > 0 ? `${fmtSum(amountNum)} so'm to'lash` : "To'lovni qabul qilish"}
            </button>
          </div>
        </form>
      </div>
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
