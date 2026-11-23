import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useMemo, useState } from 'react';
import Icon from '../components/Icons';
import { useDrawer } from '../components/DrawerProvider';
import { ReceivePaperForm, PAPER_TYPES } from '../components/ReceivePaperForm';
import { api, type Receipt } from '../lib/api';
import { useToast } from '../contexts/ToastContext';

export const Route = createFileRoute('/')({ component: Home });

const fmt = (n: number) => new Intl.NumberFormat('uz-UZ', { maximumFractionDigits: 0 }).format(n);
const fmtDate = (iso: string) =>
  new Intl.DateTimeFormat('uz-UZ', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date(iso));
const today = () => new Date().toISOString();

function Home() {
  const { openDrawer, closeDrawer } = useDrawer();
  const { showToast } = useToast();
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const loadData = async () => {
    try {
      setLoading(true);
      const data = await api.receipts.getAll();
      setReceipts(data);
    } catch (err: any) {
      showToast(err.message || 'Xatolik yuz berdi', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const totals = useMemo(() => ({
    kgSum: receipts.reduce((s, r) => s + r.kg, 0),
    sum: receipts.reduce((s, r) => s + r.total, 0),
  }), [receipts]);

  const handleCreate = async (r: Omit<Receipt, 'id' | 'createdAt'>) => {
    try {
      const created = await api.receipts.create(r);
      setReceipts((prev) => [created, ...prev]);
      closeDrawer();
      showToast("Qog'oz muvaffaqiyatli qabul qilindi!", 'success');
    } catch (err: any) {
      showToast(err.message || 'Saqlashda xatolik', 'error');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await api.receipts.delete(id);
      setReceipts((prev) => prev.filter((r) => r.id !== id));
      setDeletingId(null);
      showToast("Yozuv o'chirildi", 'info');
    } catch (err: any) {
      showToast(err.message || "O'chirishda xatolik", 'error');
    }
  };

  const openForm = () => {
    openDrawer(
      <ReceivePaperForm
        onSubmit={(r) => handleCreate(r)}
        onDone={() => {}}
      />,
      "Yangi topshirish",
    );
  };

  return (
    <div className="min-h-screen bg-[#eef3ec] px-4 pb-32 pt-5 md:px-8 md:pb-10 font-[Inter,ui-sans-serif,system-ui,sans-serif]">
      <div className="mx-auto max-w-3xl space-y-4">
        {/* Header */}
        <header className="rounded-3xl border border-white/70 bg-white/80 p-5 shadow-[0_20px_40px_-18px_rgba(20,60,45,.25)] backdrop-blur-xl">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[10px] font-bold tracking-[0.18em] text-[#a88a50]">QOG'OZ QABUL QILISH</p>
              <h1 className="mt-1 text-[22px] font-semibold tracking-tight text-[#192820]">Bugungi qog'ozlar</h1>
              <p className="mt-1 text-[12px] text-[#7a867f]">{fmtDate(today())}</p>
            </div>
            <button
              onClick={openForm}
              className="tap flex items-center gap-2 rounded-2xl bg-gradient-to-br from-[#1d5a48] to-[#0e3b2f] px-4 py-2.5 text-[12px] font-semibold text-white shadow-[0_14px_30px_-14px_rgba(18,60,50,.7)]"
            >
              <Icon name="plus" size={15} />
              Yangi
            </button>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-gradient-to-br from-[#eaf7f1] to-[#d7efe4] px-4 py-3">
              <span className="block text-[10px] uppercase tracking-[0.1em] text-[#4f7d6b]">Jami vazn</span>
              <strong className="mt-1 block text-[18px] text-[#0f4b39]">{fmt(totals.kgSum)} kg</strong>
            </div>
            <div className="rounded-2xl bg-gradient-to-br from-[#fbf3e3] to-[#f2e2bf] px-4 py-3">
              <span className="block text-[10px] uppercase tracking-[0.1em] text-[#8a6b35]">Jami to'langan (chiqim)</span>
              <strong className="mt-1 block text-[18px] text-[#6f5019]">{fmt(totals.sum)} so'm</strong>
            </div>
          </div>
        </header>

        {/* Ro'yxat */}
        <section>
          <div className="mb-2 flex items-center justify-between px-1">
            <h2 className="text-[13px] font-semibold text-[#192820]">Qabul qilinganlar</h2>
            <span className="rounded-full bg-white/70 px-2 py-0.5 text-[10px] text-[#68756e]">
              {receipts.length} ta
            </span>
          </div>

          {loading ? (
            <div className="rounded-2xl border border-white/70 bg-white/60 p-8 text-center text-[12px] text-[#87928c]">
              Yuklanmoqda...
            </div>
          ) : receipts.length === 0 ? (
            <div className="grid place-items-center rounded-3xl border border-dashed border-[#dfe5de] bg-white/80 p-10 text-center backdrop-blur-md">
              <div className="grid h-14 w-14 place-items-center rounded-2xl bg-[#eaf5ef] text-[#18855f]">
                <Icon name="recycle" size={26} />
              </div>
              <p className="mt-3 text-[13px] font-semibold text-[#192820]">Hozircha topshirishlar yo'q</p>
              <p className="mt-1 max-w-[260px] text-[11px] text-[#87928c]">
                Yangi topshirish qo'shish uchun «Yangi» tugmasini bosing.
              </p>
              <button
                onClick={openForm}
                className="tap mt-4 flex items-center gap-2 rounded-2xl bg-gradient-to-br from-[#1d5a48] to-[#0e3b2f] px-4 py-2.5 text-[12px] font-semibold text-white shadow-[0_14px_30px_-14px_rgba(18,60,50,.7)]"
              >
                <Icon name="plus" size={15} />
                Qabul qilish
              </button>
            </div>
          ) : (
            <ul className="space-y-2.5">
              {receipts.map((r) => {
                const t = PAPER_TYPES.find((p) => p.id === r.type) || PAPER_TYPES[0];
                return (
                  <li key={r.id} className="group relative flex items-center gap-3 rounded-2xl border border-white/70 bg-white/80 p-4 shadow-[0_12px_26px_-16px_rgba(20,60,45,.3)] backdrop-blur-md">
                    <span
                      className="grid h-11 w-11 flex-none place-items-center rounded-xl"
                      style={{ background: `${t.accent}22`, color: t.accent }}
                    >
                      <Icon name="recycle" size={19} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-semibold text-[#192820]">{r.label}</p>
                      <p className="mt-0.5 text-[10.5px] text-[#87928c]">
                        {fmtDate(r.date)} · {fmt(r.pricePerTon)} so'm/t
                      </p>
                    </div>
                    <div className="text-right">
                      <strong className="block text-[14px] text-[#14503d]">{fmt(r.kg)} kg</strong>
                      <span className="mt-0.5 block text-[11px] text-[#8a6b35]">{fmt(r.total)} so'm</span>
                    </div>
                    <button
                      onClick={() => setDeletingId(r.id)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity ml-1 grid h-8 w-8 place-items-center rounded-full text-[#a26b62] hover:bg-[#fdecea]"
                      title="O'chirish"
                    >
                      <Icon name="close" size={14} />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      {deletingId && (
        <div className="fixed inset-0 z-[120] grid place-items-center bg-[#081c16]/55 p-4 backdrop-blur-md">
          <div className="w-full max-w-[340px] rounded-3xl border border-white/60 bg-white/95 p-5 shadow-xl">
            <h3 className="text-[14px] font-semibold text-[#192820]">Topshirishni o'chirish?</h3>
            <p className="mt-1 text-[11px] text-[#7a867f]">Bu amalni ortga qaytarib bo'lmaydi.</p>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <button
                onClick={() => setDeletingId(null)}
                className="h-10 rounded-xl border border-[#dfe5de] bg-white text-[12px] font-semibold text-[#4d5c54]"
              >
                Bekor qilish
              </button>
              <button
                onClick={() => handleDelete(deletingId)}
                className="h-10 rounded-xl bg-gradient-to-br from-[#d86a64] to-[#b84a45] text-[12px] font-semibold text-white"
              >
                O'chirish
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
