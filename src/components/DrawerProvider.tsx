import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';

type DrawerCtx = {
  open: boolean;
  openDrawer: (content?: ReactNode, title?: string) => void;
  closeDrawer: () => void;
};

const Ctx = createContext<DrawerCtx | null>(null);

export function useDrawer() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useDrawer must be used inside DrawerProvider');
  return ctx;
}

export function DrawerProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [content, setContent] = useState<ReactNode>(null);
  const [title, setTitle] = useState<string>('');
  const [dragY, setDragY] = useState(0);
  const startYRef = useRef(0);
  const draggingRef = useRef(false);
  const sheetRef = useRef<HTMLDivElement>(null);

  const openDrawer = useCallback((node?: ReactNode, t?: string) => {
    setContent(node ?? null);
    setTitle(t ?? '');
    setMounted(true);
    requestAnimationFrame(() => setOpen(true));
  }, []);

  const closeDrawer = useCallback(() => {
    setOpen(false);
    setDragY(0);
    window.setTimeout(() => {
      setMounted(false);
      setContent(null);
      setTitle('');
    }, 320);
  }, []);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && closeDrawer();
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, closeDrawer]);

  const onPointerDown = (e: React.PointerEvent) => {
    draggingRef.current = true;
    startYRef.current = e.clientY;
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!draggingRef.current) return;
    const dy = Math.max(0, e.clientY - startYRef.current);
    setDragY(dy);
  };

  const onPointerUp = () => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    if (dragY > 120) closeDrawer();
    else setDragY(0);
  };

  if (!mounted) return <Ctx.Provider value={{ open, openDrawer, closeDrawer }}>{children}</Ctx.Provider>;

  return (
    <Ctx.Provider value={{ open, openDrawer, closeDrawer }}>
      {children}

      <style>{`
        @keyframes drawerIn  { from { transform: translateY(100%);} to { transform: translateY(0);} }
        @keyframes overlayIn { from { opacity: 0;} to { opacity: 1;} }
        .drawer-sheet {
          animation: drawerIn .42s cubic-bezier(.32,.72,0,1) both;
          transition: transform .28s cubic-bezier(.32,.72,0,1);
        }
        .drawer-sheet.closing { animation: none; transform: translateY(100%); }
        .drawer-overlay { animation: overlayIn .3s ease both; }
        @media (prefers-reduced-motion: reduce) {
          .drawer-sheet, .drawer-overlay { animation: none !important; transition: none !important; }
        }
      `}</style>

      <div
        onClick={closeDrawer}
        aria-hidden="true"
        className={[
          'drawer-overlay fixed inset-0 z-[90] bg-[#081c16]/50 backdrop-blur-md',
          open ? 'opacity-100' : 'opacity-0 pointer-events-none',
        ].join(' ')}
      />

      <div
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        aria-label={title || 'Drawer'}
        className={[
          'drawer-sheet fixed inset-x-0 bottom-0 z-[95]',
          'mx-auto flex max-h-[92vh] w-full max-w-[520px] flex-col',
          'rounded-t-[28px] overflow-hidden',
          'border border-white/60',
          'bg-[linear-gradient(160deg,rgba(255,255,255,.92),rgba(245,250,247,.82))]',
          'backdrop-blur-2xl backdrop-saturate-150',
          'shadow-[0_-20px_60px_-20px_rgba(20,60,45,.45),inset_0_1px_rgba(255,255,255,.9)]',
        ].join(' ')}
        style={{ transform: `translateY(${dragY}px)` }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          className="flex cursor-grab touch-none flex-col items-center pt-2.5 pb-1 active:cursor-grabbing"
        >
          <span className="h-1.5 w-12 rounded-full bg-[#c9d2cb]" />
        </div>

        <div className="flex items-center justify-between px-5 pb-2 pt-1">
          <h2 className="text-[15px] font-semibold text-[#192820]">
            {title || 'Yangi topshirish'}
          </h2>
          <button
            onClick={closeDrawer}
            aria-label="Yopish"
            className="grid h-8 w-8 place-items-center rounded-full bg-white/80 text-[#68756e] shadow-[inset_0_1px_rgba(255,255,255,.9)] transition active:scale-90"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                 stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              <path d="m6 6 12 12M18 6 6 18" />
            </svg>
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-[max(env(safe-area-inset-bottom),18px)]">
          {content}
        </div>
      </div>
    </Ctx.Provider>
  );
}