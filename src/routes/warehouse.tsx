import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useMemo, useState } from 'react';
import Icon from '../components/Icons';
import { useDrawer } from '../components/DrawerProvider';
import { useToast } from '../contexts/ToastContext';
import { api, type Product, type Worker, type Batch } from '../lib/api';

export const Route = createFileRoute('/warehouse')({ component: WarehousePage });

const fmtSum = (n: number) =>
  new Intl.NumberFormat('uz-UZ', { maximumFractionDigits: 0 }).format(n);
const fmtDate = (iso: string) =>
  new Intl.DateTimeFormat('uz-UZ', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(
    new Date(iso),
  );
const todayKey = () => new Date().toISOString().slice(0, 10);

function WarehousePage() {
  const { openDrawer, closeDrawer } = useDrawer();
  const { showToast } = useToast();
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(true);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const loadData = async () => {
    try {
      setLoading(true);
      const [w, p, b] = await Promise.all([
        api.warehouse.getWorkers(),
        api.products.getAll(),
        api.warehouse.getBatches(),
      ]);
      setWorkers(w);
      setProducts(p);
      setBatches(b);
    } catch (err: any) {
      showToast(err.message || 'Yuklashda xatolik', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const totals = useMemo(() => {
    const blocks = batches.reduce((s, b) => s + b.blocks, 0);
    const revenue = batches.reduce((s, b) => s + b.blocks * b.pricePerBlock, 0);
    const payroll = batches.reduce(
      (s, b) => s + (b.workers || []).reduce((x, w) => x + w.rate * w.blocks, 0),
      0,
    );
    const materials = batches.reduce((s, b) => s + b.materials, 0);
    return { blocks, revenue, payroll, materials, profit: revenue - payroll - materials };
  }, [batches]);

  const handleSaveBatch = async (batchData: Parameters<typeof api.warehouse.createBatch>[0]) => {
    try {
      const created = await api.warehouse.createBatch(batchData);
      setBatches((prev) => [created, ...prev]);
      closeDrawer();
      showToast("Ishlab chiqarish saqlandi!", 'success');
    } catch (err: any) {
      showToast(err.message || 'Saqlashda xatolik', 'error');
    }
  };

  const handleCreateWorker = async (w: { name: string; ratePerBlock: number }) => {
    try {
      const created = await api.warehouse.createWorker(w);
      setWorkers((prev) => [...prev, created]);
      showToast("Yangi ishchi qo'shildi", 'success');
      return created;
    } catch (err: any) {
      showToast(err.message || "Ishchi qo'shishda xatolik", 'error');
      throw err;
    }
  };

  const handleDeleteWorker = async (id: string) => {
    try {
      await api.warehouse.deleteWorker(id);
      setWorkers((prev) => prev.filter((w) => w.id !== id));
      showToast("Ishchi o'chirildi", 'info');
    } catch (err: any) {
      showToast(err.message || "O'chirishda xatolik", 'error');
    }
  };

  const openCreate = () => {
    openDrawer(
      <BatchForm
        products={products}
        workers={workers}
        onSaveBatch={handleSaveBatch}
        onCreateWorker={handleCreateWorker}
        onDeleteWorker={handleDeleteWorker}
      />,
      "Kunlik ishlab chiqarish",
    );
  };

  const removeBatch = async (id: string) => {
    try {
      await api.warehouse.deleteBatch(id);
      setBatches((prev) => prev.filter((b) => b.id !== id));
      setConfirmId(null);
      showToast("Yozuv o'chirildi", 'info');
    } catch (err: any) {
      showToast(err.message || "O'chirishda xatolik", 'error');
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
              <p className="text-[10px] font-bold tracking-[0.18em] text-[#a88a50]">OMBOR</p>
              <h1 className="mt-1 text-[22px] font-semibold tracking-tight text-[#192820] md:text-[26px]">
                Kunlik ishlab chiqarish
              </h1>
              <p className="mt-1 text-[12px] text-[#7a867f]">
                Mahsulotni tanlang, ishchilarga blok taqsimlang va kunlik hisobni yuriting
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

          <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
            <Stat label="Bloklar" value={`${fmtSum(totals.blocks)} ta`} tone="green" />
            <Stat label="Tushum" value={`${fmtSum(totals.revenue)} so'm`} tone="blue" />
            <Stat label="Ish haqi" value={`${fmtSum(totals.payroll)} so'm`} tone="gold" />
            <Stat
              label="Foyda"
              value={`${fmtSum(totals.profit)} so'm`}
              tone={totals.profit >= 0 ? 'green' : 'red'}
            />
          </div>
        </header>

        {loading ? (
          <div className="mt-4 rounded-3xl border border-white/70 bg-white/60 p-12 text-center text-[13px] text-[#87928c]">
            Ishlab chiqarish ma'lumotlari yuklanmoqda...
          </div>
        ) : batches.length === 0 ? (
          <div className="mt-4 grid place-items-center rounded-3xl border border-dashed border-[#dfe5de] bg-white/80 p-10 text-center backdrop-blur-md">
            <div className="grid h-14 w-14 place-items-center rounded-2xl bg-[#eaf5ef] text-[#18855f]">
              <Icon name="factory" size={26} />
            </div>
            <p className="mt-3 text-[13px] font-semibold text-[#192820]">Hozircha yozuv yo'q</p>
            <p className="mt-1 max-w-[280px] text-[11px] text-[#87928c]">
              Birinchi kunlik ishlab chiqarishni qo'shish uchun «Qo'shish» tugmasini bosing.
            </p>
            <button
              onClick={openCreate}
              className="tap mt-4 flex items-center gap-2 rounded-2xl bg-gradient-to-br from-[#1d5a48] to-[#0e3b2f] px-4 py-2.5 text-[12px] font-semibold text-white shadow-[0_14px_30px_-14px_rgba(18,60,50,.7)]"
            >
              <Icon name="plus" size={15} />
              Ishlab chiqarish qo'shish
            </button>
          </div>
        ) : (
          <ul className="mt-4 space-y-3">
            {batches.map((b) => {
              const revenue = b.blocks * b.pricePerBlock;
              const payroll = (b.workers || []).reduce((s, w) => s + w.rate * w.blocks, 0);
              const profit = revenue - payroll - b.materials;
              return (
                <li
                  key={b.id}
                  className="rounded-2xl border border-white/70 bg-white/80 p-4 shadow-[0_12px_26px_-16px_rgba(20,60,45,.3)] backdrop-blur-md md:p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="grid h-11 w-11 flex-none place-items-center rounded-xl bg-[#eaf5ef] text-[#18855f]">
                        <Icon name="factory" size={19} />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-semibold text-[#192820]">
                          {b.productName}
                        </p>
                        <p className="mt-0.5 flex items-center gap-1 text-[10.5px] text-[#87928c]">
                          <Icon name="calendar" size={11} />
                          {fmtDate(b.date)} · {b.blocks} blok
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => setConfirmId(b.id)}
                      aria-label="O'chirish"
                      className="grid h-8 w-8 flex-none place-items-center rounded-full bg-white/70 text-[#a26b62] shadow-[inset_0_1px_rgba(255,255,255,.9)] transition hover:bg-[#fdecea] active:scale-90"
                    >
                      <Icon name="close" size={14} />
                    </button>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2 md:grid-cols-4">
                    <Mini label="Tushum" value={`${fmtSum(revenue)} so'm`} />
                    <Mini label="Ish haqi" value={`${fmtSum(payroll)} so'm`} />
                    <Mini label="Xarajat" value={`${fmtSum(b.materials)} so'm`} />
                    <Mini
                      label="Foyda"
                      value={`${fmtSum(profit)} so'm`}
                      tone={profit >= 0 ? 'positive' : 'negative'}
                    />
                  </div>

                  {(b.workers && b.workers.length > 0) && (
                    <div className="mt-3 rounded-xl bg-white/60 p-3">
                      <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#87928c]">
                        Ishchilar
                      </p>
                      <ul className="space-y-1">
                        {b.workers.map((w, idx) => (
                          <li key={w.workerId || idx} className="flex items-center justify-between text-[11px]">
                            <span className="text-[#25342d]">
                              {w.name}{' '}
                              <span className="text-[#87928c]">
                                · {w.blocks} blok × {fmtSum(w.rate)} so'm
                              </span>
                            </span>
                            <strong className="text-[#14503d]">
                              {fmtSum(w.rate * w.blocks)} so'm
                            </strong>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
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
          onConfirm={() => removeBatch(confirmId)}
        />
      )}
    </div>
  );
}

function Stat({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: 'green' | 'blue' | 'gold' | 'red';
}) {
  const tones: Record<string, string> = {
    green: 'from-[#eaf7f1] to-[#d7efe4] text-[#0f4b39]',
    blue: 'from-[#ebf2f8] to-[#dbe7f1] text-[#224a68]',
    gold: 'from-[#fbf3e3] to-[#f2e2bf] text-[#6f5019]',
    red: 'from-[#fdecea] to-[#f8d9d6] text-[#8e3833]',
  };
  return (
    <div className={`rounded-2xl bg-gradient-to-br px-4 py-3 ${tones[tone]}`}>
      <span className="block text-[10px] uppercase tracking-[0.1em] opacity-80">{label}</span>
      <strong className="mt-1 block text-[15px]">{value}</strong>
    </div>
  );
}

function Mini({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: 'positive' | 'negative';
}) {
  return (
    <div className="rounded-xl bg-white/60 p-2.5">
      <span className="block text-[10px] text-[#87928c]">{label}</span>
      <strong
        className={[
          'mt-0.5 block text-[12px]',
          tone === 'positive' ? 'text-[#14503d]' : tone === 'negative' ? 'text-[#b84a45]' : 'text-[#25342d]',
        ].join(' ')}
      >
        {value}
      </strong>
    </div>
  );
}

function BatchForm({
  products,
  workers,
  onSaveBatch,
  onCreateWorker,
  onDeleteWorker,
}: {
  products: Product[];
  workers: Worker[];
  onSaveBatch: (b: Parameters<typeof api.warehouse.createBatch>[0]) => void;
  onCreateWorker: (w: { name: string; ratePerBlock: number }) => Promise<Worker>;
  onDeleteWorker: (id: string) => void;
}) {
  const [date, setDate] = useState(todayKey());
  const [productId, setProductId] = useState<string>(products[0]?.id ?? '');
  const [blocks, setBlocks] = useState('');
  const [pricePerBlock, setPricePerBlock] = useState(
    products[0] ? String(products[0].price) : '',
  );
  const [materials, setMaterials] = useState('');
  const [workerRows, setWorkerRows] = useState(
    workers.map((w) => ({ workerId: w.id, name: w.name, rate: w.ratePerBlock, blocks: 0 })),
  );
  const [newWorkerName, setNewWorkerName] = useState('');
  const [newWorkerRate, setNewWorkerRate] = useState('400');
  const [savingWorker, setSavingWorker] = useState(false);

  const product = products.find((p) => p.id === productId);

  const blocksNum = Number(blocks.replace(/\D/g, '')) || 0;
  const priceNum = Number(pricePerBlock.replace(/\D/g, '')) || 0;
  const materialsNum = Number(materials.replace(/\D/g, '')) || 0;

  const totalBlocksByWorkers = workerRows.reduce((s, w) => s + w.blocks, 0);
  const payroll = workerRows.reduce((s, w) => s + w.rate * w.blocks, 0);
  const revenue = blocksNum * priceNum;
  const profit = revenue - payroll - materialsNum;
  const mismatch = totalBlocksByWorkers !== blocksNum;

  const valid =
    !!product &&
    blocksNum > 0 &&
    priceNum > 0 &&
    workerRows.some((w) => w.blocks > 0);

  const setWorkerBlocks = (id: string, value: string) => {
    const n = Math.max(0, Number(value.replace(/\D/g, '')) || 0);
    setWorkerRows((prev) => prev.map((w) => (w.workerId === id ? { ...w, blocks: n } : w)));
  };
  const setWorkerRate = (id: string, value: string) => {
    const n = Math.max(0, Number(value.replace(/\D/g, '')) || 0);
    setWorkerRows((prev) => prev.map((w) => (w.workerId === id ? { ...w, rate: n } : w)));
  };

  const addWorker = async () => {
    const name = newWorkerName.trim();
    const rate = Math.max(0, Number(newWorkerRate.replace(/\D/g, '')) || 0);
    if (name.length < 2 || rate <= 0) return;
    try {
      setSavingWorker(true);
      const newWorker = await onCreateWorker({ name, ratePerBlock: rate });
      setWorkerRows((prev) => [
        ...prev,
        { workerId: newWorker.id, name: newWorker.name, rate: newWorker.ratePerBlock, blocks: 0 },
      ]);
      setNewWorkerName('');
      setNewWorkerRate('400');
    } catch {} finally {
      setSavingWorker(false);
    }
  };

  const removeWorker = (id: string) => {
    onDeleteWorker(id);
    setWorkerRows((prev) => prev.filter((w) => w.workerId !== id));
  };

  const submit = () => {
    if (!valid || !product) return;
    onSaveBatch({
      date: new Date(date).toISOString(),
      productId: product.id,
      productName: product.name,
      blocks: blocksNum,
      pricePerBlock: priceNum,
      materials: materialsNum,
      workers: workerRows
        .filter((w) => w.blocks > 0)
        .map((w) => ({ workerId: w.workerId, name: w.name, rate: w.rate, blocks: w.blocks })),
    });
  };

  return (
    <div className="space-y-4 pb-2 font-[Inter,ui-sans-serif,system-ui,sans-serif]">
      {products.length === 0 ? (
        <div className="rounded-2xl bg-[#fbf3e3] p-4 text-center text-[11px] text-[#8a6b35]">
          Mahsulotlar mavjud emas. Avval «Mahsulotlar» bo'limida mahsulot qo'shing.
        </div>
      ) : null}

      <div className="grid grid-cols-2 gap-3">
        <label className="block">
          <span className="block text-[10px] font-semibold uppercase tracking-[0.1em] text-[#4d5c54]">
            Sana
          </span>
          <div className="mt-1.5 flex h-12 items-center rounded-2xl border border-white/80 bg-white/90 px-3.5 shadow-[inset_0_1px_rgba(255,255,255,.9)] focus-within:border-[#19916a] focus-within:ring-2 focus-within:ring-[#19916a]/20">
            <Icon name="calendar" size={15} className="text-[#7a867f]" />
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="ml-2 min-w-0 flex-1 bg-transparent text-[12px] text-[#14261f] outline-none"
            />
          </div>
        </label>

        <div>
          <span className="block text-[10px] font-semibold uppercase tracking-[0.1em] text-[#4d5c54]">
            Mahsulot
          </span>
          <div className="mt-1.5 flex h-12 items-center rounded-2xl border border-white/80 bg-white/90 px-3.5 shadow-[inset_0_1px_rgba(255,255,255,.9)]">
            <Icon name="box" size={15} className="text-[#7a867f]" />
            <select
              value={productId}
              onChange={(e) => {
                const id = e.target.value;
                setProductId(id);
                const p = products.find((x) => x.id === id);
                if (p) setPricePerBlock(String(p.price));
              }}
              className="ml-2 min-w-0 flex-1 bg-transparent text-[12px] text-[#14261f] outline-none"
              disabled={products.length === 0}
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <label className="block">
          <span className="block text-[10px] font-semibold uppercase tracking-[0.1em] text-[#4d5c54]">
            Bloklar soni
          </span>
          <div className="mt-1.5 flex h-12 items-center rounded-2xl border border-white/80 bg-white/90 px-3.5 shadow-[inset_0_1px_rgba(255,255,255,.9)] focus-within:border-[#19916a] focus-within:ring-2 focus-within:ring-[#19916a]/20">
            <input
              value={blocks}
              onChange={(e) => setBlocks(e.target.value)}
              inputMode="numeric"
              placeholder="0"
              className="min-w-0 flex-1 bg-transparent text-[14px] font-semibold text-[#14261f] outline-none placeholder:text-[#a0aaa4]"
            />
            <span className="ml-1 text-[11px] text-[#7a867f]">ta</span>
          </div>
        </label>

        <label className="block">
          <span className="block text-[10px] font-semibold uppercase tracking-[0.1em] text-[#4d5c54]">
            Narx (1 blok)
          </span>
          <div className="mt-1.5 flex h-12 items-center rounded-2xl border border-white/80 bg-white/90 px-3.5 shadow-[inset_0_1px_rgba(255,255,255,.9)] focus-within:border-[#19916a] focus-within:ring-2 focus-within:ring-[#19916a]/20">
            <input
              value={pricePerBlock}
              onChange={(e) => setPricePerBlock(e.target.value)}
              inputMode="numeric"
              placeholder="0"
              className="min-w-0 flex-1 bg-transparent text-[14px] font-semibold text-[#14261f] outline-none placeholder:text-[#a0aaa4]"
            />
            <span className="ml-1 text-[11px] text-[#7a867f]">so'm</span>
          </div>
        </label>
      </div>

      <div>
        <div className="flex items-center justify-between">
          <span className="block text-[10px] font-semibold uppercase tracking-[0.1em] text-[#4d5c54]">
            Ishchilar
          </span>
          <span
            className={[
              'rounded-full px-2 py-0.5 text-[10px] font-medium',
              mismatch ? 'bg-[#fdecea] text-[#b84a45]' : 'bg-[#eaf7f1] text-[#14503d]',
            ].join(' ')}
          >
            {totalBlocksByWorkers}/{blocksNum} blok
          </span>
        </div>

        <div className="mt-1.5 space-y-2">
          {workerRows.map((w) => (
            <div
              key={w.workerId}
              className="flex items-center gap-2 rounded-xl border border-white/70 bg-white/70 p-2.5"
            >
              <span className="grid h-8 w-8 flex-none place-items-center rounded-lg bg-[#eaf5ef] text-[11px] font-bold text-[#18855f]">
                {w.name.slice(0, 1).toUpperCase()}
              </span>
              <span className="min-w-0 flex-1 truncate text-[12px] font-medium text-[#192820]">
                {w.name}
              </span>
              <div className="flex h-9 w-[88px] items-center rounded-lg border border-[#dfe5de] bg-white px-2">
                <input
                  value={w.rate || ''}
                  onChange={(e) => setWorkerRate(w.workerId, e.target.value)}
                  inputMode="numeric"
                  placeholder="0"
                  className="min-w-0 flex-1 bg-transparent text-right text-[11px] text-[#14261f] outline-none"
                />
                <span className="ml-1 text-[9px] text-[#87928c]">so'm</span>
              </div>
              <div className="flex h-9 w-[70px] items-center rounded-lg border border-[#dfe5de] bg-white px-2">
                <input
                  value={w.blocks || ''}
                  onChange={(e) => setWorkerBlocks(w.workerId, e.target.value)}
                  inputMode="numeric"
                  placeholder="0"
                  className="min-w-0 flex-1 bg-transparent text-right text-[12px] font-semibold text-[#14261f] outline-none"
                />
                <span className="ml-1 text-[9px] text-[#87928c]">blk</span>
              </div>
              <button
                onClick={() => removeWorker(w.workerId)}
                aria-label="O'chirish"
                className="grid h-8 w-8 flex-none place-items-center rounded-full text-[#a26b62] transition hover:bg-[#fdecea] active:scale-90"
              >
                <Icon name="close" size={13} />
              </button>
            </div>
          ))}
        </div>

        <div className="mt-2 flex items-center gap-2 rounded-xl border border-dashed border-[#cfd9d2] bg-white/60 p-2">
          <div className="flex h-9 min-w-0 flex-1 items-center rounded-lg border border-[#dfe5de] bg-white px-2">
            <Icon name="users" size={13} className="text-[#87928c]" />
            <input
              value={newWorkerName}
              onChange={(e) => setNewWorkerName(e.target.value)}
              placeholder="Yangi ishchi"
              className="ml-1.5 min-w-0 flex-1 bg-transparent text-[12px] text-[#14261f] outline-none placeholder:text-[#a0aaa4]"
            />
          </div>
          <div className="flex h-9 w-[84px] items-center rounded-lg border border-[#dfe5de] bg-white px-2">
            <input
              value={newWorkerRate}
              onChange={(e) => setNewWorkerRate(e.target.value)}
              inputMode="numeric"
              placeholder="400"
              className="min-w-0 flex-1 bg-transparent text-right text-[11px] text-[#14261f] outline-none"
            />
            <span className="ml-1 text-[9px] text-[#87928c]">so'm</span>
          </div>
          <button
            onClick={addWorker}
            disabled={savingWorker || newWorkerName.trim().length < 2}
            className="tap grid h-9 w-9 flex-none place-items-center rounded-lg bg-[#19916a] text-white shadow-[0_6px_14px_-6px_rgba(25,145,106,.6)] disabled:opacity-40"
            aria-label="Ishchi qo'shish"
          >
            <Icon name="plus" size={14} />
          </button>
        </div>
      </div>

      <label className="block">
        <span className="block text-[10px] font-semibold uppercase tracking-[0.1em] text-[#4d5c54]">
          Boshqa xarajat / minus
        </span>
        <div className="mt-1.5 flex h-12 items-center rounded-2xl border border-white/80 bg-white/90 px-3.5 shadow-[inset_0_1px_rgba(255,255,255,.9)] focus-within:border-[#19916a] focus-within:ring-2 focus-within:ring-[#19916a]/20">
          <input
            value={materials}
            onChange={(e) => setMaterials(e.target.value)}
            inputMode="numeric"
            placeholder="0"
            className="min-w-0 flex-1 bg-transparent text-[14px] font-semibold text-[#14261f] outline-none placeholder:text-[#a0aaa4]"
          />
          <span className="ml-1 text-[11px] text-[#7a867f]">so'm</span>
        </div>
      </label>

      <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[linear-gradient(160deg,rgba(20,63,53,.92),rgba(11,41,34,.96))] p-4 text-white shadow-[inset_0_1px_rgba(255,255,255,.15)]">
        <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-[#49bd91]/25 blur-2xl" />
        <div className="space-y-1.5 text-[11px]">
          <div className="flex justify-between text-[#c8dcd4]">
            <span>Tushum</span>
            <span className="font-medium text-white">{fmtSum(revenue)} so'm</span>
          </div>
          <div className="flex justify-between text-[#c8dcd4]">
            <span>Ish haqi</span>
            <span className="font-medium text-white">− {fmtSum(payroll)} so'm</span>
          </div>
          <div className="flex justify-between text-[#c8dcd4]">
            <span>Xarajat</span>
            <span className="font-medium text-white">− {fmtSum(materialsNum)} so'm</span>
          </div>
          <div className="my-1.5 h-px bg-white/15" />
          <div className="flex items-end justify-between">
            <span className="text-[10px] uppercase tracking-[0.12em] text-[#a6c2b8]">Sof foyda</span>
            <strong
              className={[
                'text-[22px] font-semibold leading-none tracking-tight',
                profit >= 0 ? 'text-white' : 'text-[#ffb4ad]',
              ].join(' ')}
            >
              {fmtSum(profit)} so'm
            </strong>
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
