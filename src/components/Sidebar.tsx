import { Link, useRouterState } from '@tanstack/react-router';
import Icon from './Icons';
import { useLang } from '#/contexts/LanguageContext';

type IconName =
  | 'grid'
  | 'recycle'
  | 'factory'
  | 'warehouse'
  | 'box'
  | 'cart'
  | 'users'
  | 'credit'
  | 'wallet'
  | 'chart'
  | 'settings'
  | 'search'
  | 'bell'
  | 'plus'
  | 'arrow'
  | 'more'
  | 'download'
  | 'filter'
  | 'calendar'
  | 'check'
  | 'chevron'
  | 'menu'
  | 'close'
  | 'leaf'
  | 'logout';

type NavItem = {
  id: string;
  labelKey: 'papers' | 'products' | 'sales' | 'warehouse' | 'reports' | 'settings';
  icon: IconName;
  to: string;
  badge?: number;
};

const NAV: NavItem[] = [
  { id: 'qogozlar', labelKey: 'papers', icon: 'recycle', to: '/' },
  { id: 'products', labelKey: 'products', icon: 'box', to: '/products' },
  { id: 'sales', labelKey: 'sales', icon: 'cart', to: '/sales' },
  { id: 'warehouse', labelKey: 'warehouse', icon: 'warehouse', to: '/warehouse' },
  { id: 'reports', labelKey: 'reports', icon: 'chart', to: '/reports' },
  { id: 'settings', labelKey: 'settings', icon: 'settings', to: '/settings' },
];

const TAB_NAV: NavItem[] = [
  { id: 'qogozlar', labelKey: 'papers', icon: 'recycle', to: '/' },
  { id: 'products', labelKey: 'products', icon: 'box', to: '/products' },
  { id: 'sales', labelKey: 'sales', icon: 'cart', to: '/sales' },
  { id: 'reports', labelKey: 'reports', icon: 'chart', to: '/reports' },
  { id: 'settings', labelKey: 'settings', icon: 'settings', to: '/settings' },
];

export default function Sidebar() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isActive = (to: string) =>
    to === '/' ? pathname === '/' : pathname === to || pathname.startsWith(to + '/');
  const { t } = useLang();

  return (
    <>
      <aside
        aria-label="Asosiy navigatsiya"
        className={[
          'fixed inset-y-0 left-0 z-40 hidden flex-col md:flex',
          'w-[250px] max-[1180px]:w-[220px]',
          'text-white overflow-auto overscroll-contain',
          'bg-[radial-gradient(120%_90%_at_0%_0%,rgba(73,189,145,0.28),transparent_55%),radial-gradient(120%_80%_at_100%_100%,rgba(188,155,90,0.16),transparent_50%),linear-gradient(165deg,rgba(20,63,53,0.92)_0%,rgba(14,48,40,0.94)_58%,rgba(11,41,34,0.96)_100%)]',
          'backdrop-blur-2xl backdrop-saturate-150',
          'border-r border-white/10',
          'shadow-[12px_0_40px_rgba(14,48,40,0.10),inset_-1px_0_0_rgba(255,255,255,0.05)]',
        ].join(' ')}
      >
        <div className="pointer-events-none absolute inset-0 rounded-[inherit] bg-[linear-gradient(180deg,rgba(255,255,255,0.07),transparent_22%,transparent_78%,rgba(255,255,255,0.03))]" />

        <div className="relative z-10 flex items-center gap-[11px] px-[23px] pt-[25px] pb-6">
          <div className="grid h-[38px] w-[38px] flex-none place-items-center rounded-xl text-[#123c32] bg-gradient-to-br from-[#e2c88c] to-[#bc9b5a] shadow-[inset_0_1px_rgba(255,255,255,0.55),0_8px_20px_rgba(0,0,0,0.14),0_0_0_1px_rgba(255,255,255,0.12)]">
            <Icon name="leaf" size={19} />
          </div>
          <div>
            <strong className="block text-lg leading-none tracking-[0.01em]">Verdant</strong>
            <span className="mt-1 block text-[9px] uppercase tracking-[0.12em] text-[#9fb7af]">
              Eko qog'oz
            </span>
          </div>
        </div>

        <nav className="relative z-10 flex-1 px-[13px] py-1">
          {NAV.map((item) => {
            const active = isActive(item.to);
            return (
              <Link
                key={item.id}
                to={item.to}
                aria-current={active ? 'page' : undefined}
                className={[
                  'group relative my-0.5 flex w-full items-center gap-[13px] rounded-xl px-3 py-[10.5px] text-left text-[13.5px]',
                  'transition-[color,background,transform] duration-200 ease-[cubic-bezier(.32,.72,0,1)]',
                  'active:scale-[0.975] [-webkit-tap-highlight-color:transparent]',
                  active
                    ? 'text-white bg-[linear-gradient(90deg,rgba(45,171,130,0.32),rgba(45,171,130,0.10))] shadow-[inset_3px_0_#49bd91,inset_0_1px_rgba(255,255,255,0.10),0_4px_14px_rgba(0,0,0,0.10)]'
                    : 'text-[#a9bcb6] hover:text-white hover:bg-white/10',
                ].join(' ')}
              >
                <Icon
                  name={item.icon}
                  size={18}
                  className={[
                    'flex-none transition-transform duration-300 ease-[cubic-bezier(.32,.72,0,1)]',
                    active ? 'opacity-100 scale-105' : 'opacity-90',
                  ].join(' ')}
                />
                <span>{t(item.labelKey)}</span>
                {item.badge ? (
                  <b className="ml-auto grid h-5 min-w-5 place-items-center rounded-lg px-[5px] text-[10px] font-bold text-[#173c32] bg-gradient-to-br from-[#e2c88c] to-[#d4b875] shadow-[inset_0_1px_rgba(255,255,255,0.5),0_2px_6px_rgba(0,0,0,0.12)]">
                    {item.badge}
                  </b>
                ) : null}
              </Link>
            );
          })}
        </nav>


      </aside>

      <nav
        aria-label="Pastki navigatsiya"
        className={[
          'fixed inset-x-0 bottom-0 z-40 md:hidden',
          'px-3 pb-[max(env(safe-area-inset-bottom),10px)] pt-2',
        ].join(' ')}
      >
        <div className="mx-auto max-w-md rounded-[22px] border border-white/15 bg-[linear-gradient(165deg,rgba(20,63,53,0.92)_0%,rgba(14,48,40,0.94)_58%,rgba(11,41,34,0.96)_100%)] backdrop-blur-2xl backdrop-saturate-150 shadow-[0_-8px_30px_rgba(5,25,19,0.25),inset_0_1px_rgba(255,255,255,0.10)]">
          <ul className="flex items-stretch justify-between px-1.5 py-1.5">
            {TAB_NAV.map((item) => {
              const active = isActive(item.to);
              return (
                <li key={item.id} className="flex-1">
                  <Link
                    to={item.to}
                    aria-current={active ? 'page' : undefined}
                    className={[
                      'relative mx-0.5 flex flex-col items-center gap-1 rounded-[16px] px-1 pt-1.5 pb-1',
                      'transition-colors duration-200 [-webkit-tap-highlight-color:transparent]',
                      'active:scale-[0.94] transition-transform',
                      active ? 'text-white' : 'text-[#a9bcb6]',
                    ].join(' ')}
                  >
                    <span
                      className={[
                        'grid h-8 w-12 place-items-center rounded-[14px] transition-all duration-200',
                        active
                          ? 'bg-[linear-gradient(90deg,rgba(45,171,130,0.35),rgba(45,171,130,0.15))] shadow-[inset_0_1px_rgba(255,255,255,0.15),0_4px_12px_rgba(0,0,0,0.15)]'
                          : 'bg-transparent',
                      ].join(' ')}
                    >
                      <Icon
                        name={item.icon}
                        size={20}
                        className={active ? 'opacity-100 scale-105' : 'opacity-80'}
                      />
                      {item.badge ? (
                        <b className="absolute right-2 top-0.5 grid h-4 min-w-4 place-items-center rounded-full px-1 text-[9px] font-bold text-[#173c32] bg-gradient-to-br from-[#e2c88c] to-[#d4b875] shadow-[inset_0_1px_rgba(255,255,255,0.5),0_2px_6px_rgba(0,0,0,0.2)]">
                          {item.badge}
                        </b>
                      ) : null}
                    </span>
                    <span className="text-[10px] leading-none tracking-tight">{t(item.labelKey)}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>
    </>
  );
}
