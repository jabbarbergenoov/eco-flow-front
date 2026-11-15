import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from 'react';

export type ToastVariant = 'success' | 'info' | 'warn' | 'error';

export type Toast = {
  id: number;
  message: string;
  variant: ToastVariant;
  icon?: string;
};

type ToastCtx = {
  showToast: (msg: string, variant?: ToastVariant, icon?: string) => void;
};

const Ctx = createContext<ToastCtx>({ showToast: () => {} });

let _id = 0;

const VARIANT_STYLES: Record<ToastVariant, string> = {
  success: 'bg-[#143f35] text-white shadow-[0_14px_30px_-14px_rgba(18,60,50,.7)]',
  info:    'bg-[#1a3a5c] text-white shadow-[0_14px_30px_-14px_rgba(20,50,80,.7)]',
  warn:    'bg-[#7a5a10] text-white shadow-[0_14px_30px_-14px_rgba(100,70,10,.7)]',
  error:   'bg-[#8b2a26] text-white shadow-[0_14px_30px_-14px_rgba(130,40,35,.7)]',
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const timers = useRef<Map<number, ReturnType<typeof setTimeout>>>(new Map());

  const showToast = useCallback((msg: string, variant: ToastVariant = 'success', icon?: string) => {
    const id = ++_id;
    setToasts((prev) => [...prev.slice(-3), { id, message: msg, variant, icon }]);
    const timer = setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
      timers.current.delete(id);
    }, 2800);
    timers.current.set(id, timer);
  }, []);

  const dismiss = (id: number) => {
    clearTimeout(timers.current.get(id));
    timers.current.delete(id);
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <Ctx.Provider value={{ showToast }}>
      {children}
      {/* Toast container */}
      <div className="fixed bottom-24 left-1/2 z-[200] flex -translate-x-1/2 flex-col items-center gap-2 md:bottom-6">
        {toasts.map((t) => (
          <button
            key={t.id}
            onClick={() => dismiss(t.id)}
            className={[
              'flex items-center gap-2 rounded-full px-5 py-2.5 text-[12px] font-medium',
              'animate-[fadeSlideUp_.22s_ease-out] cursor-pointer',
              VARIANT_STYLES[t.variant],
            ].join(' ')}
          >
            {t.icon && <span className="text-[14px]">{t.icon}</span>}
            {t.message}
          </button>
        ))}
      </div>
    </Ctx.Provider>
  );
}

export const useToast = () => useContext(Ctx);
