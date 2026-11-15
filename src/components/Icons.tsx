import type { ReactNode } from "react";

type IconName =
  | "grid"
  | "recycle"
  | "factory"
  | "warehouse"
  | "box"
  | "cart"
  | "users"
  | "credit"
  | "wallet"
  | "chart"
  | "settings"
  | "search"
  | "bell"
  | "plus"
  | "arrow"
  | "more"
  | "download"
  | "filter"
  | "calendar"
  | "check"
  | "chevron"
  | "menu"
  | "close"
  | "leaf"
  | "logout";

const iconPaths: Record<IconName, ReactNode> = {
  grid: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="2" />
      <rect x="14" y="3" width="7" height="7" rx="2" />
      <rect x="3" y="14" width="7" height="7" rx="2" />
      <rect x="14" y="14" width="7" height="7" rx="2" />
    </>
  ),
  recycle: (
    <>
      <path d="M7.4 6.2 9 3.5a2 2 0 0 1 3.5 0l1.3 2.2" />
      <path d="m6.4 3.8 1 2.4 2.5-.4" />
      <path d="m16.8 8.2 1.7 2.7a2 2 0 0 1-1.8 3H14" />
      <path d="m19.8 8.7-3-.5-.5 2.6" />
      <path d="m10.1 17.8-3.2.1a2 2 0 0 1-1.7-3l1.4-2.4" />
      <path d="m8.2 20-1.3-2.1 1.8-2" />
    </>
  ),
  factory: (
    <>
      <path d="M3 21V9l6 3V9l6 3V4h4l2 17Z" />
      <path d="M7 17h2M13 17h2M17 8h2" />
    </>
  ),
  warehouse: (
    <>
      <path d="m3 10 9-7 9 7v11H3Z" />
      <path d="M7 21v-7h10v7M7 10h.01M12 10h.01M17 10h.01" />
    </>
  ),
  box: (
    <>
      <path d="m12 3 9 4.5-9 4.5-9-4.5Z" />
      <path d="M3 7.5V17l9 4 9-4V7.5M12 12v9" />
    </>
  ),
  cart: (
    <>
      <path d="M3 4h2l2.4 10.2a2 2 0 0 0 2 1.5h7.8a2 2 0 0 0 1.9-1.4L21 8H6" />
      <circle cx="10" cy="20" r="1" />
      <circle cx="18" cy="20" r="1" />
    </>
  ),
  users: (
    <>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8" />
    </>
  ),
  credit: (
    <>
      <rect x="2" y="5" width="20" height="14" rx="3" />
      <path d="M2 10h20M7 15h3" />
    </>
  ),
  wallet: (
    <>
      <path d="M4 6.5V5a2 2 0 0 1 2-2h13v4" />
      <rect x="2" y="7" width="20" height="14" rx="3" />
      <path d="M16 12h6v5h-6a2.5 2.5 0 0 1 0-5Z" />
    </>
  ),
  chart: (
    <>
      <path d="M4 19V9M10 19V5M16 19v-7M22 19V2" />
      <path d="M2 19h22" />
    </>
  ),
  settings: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-2.8 2.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6v.2h-4V21a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1L4.2 17l.1-.1a1.7 1.7 0 0 0 .3-1.9A1.7 1.7 0 0 0 3 14H2.8v-4H3a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9L4.2 7 7 4.2l.1.1A1.7 1.7 0 0 0 9 4.6a1.7 1.7 0 0 0 1-1.6v-.2h4V3a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1L19.8 7l-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.6 1h.2v4H21a1.7 1.7 0 0 0-1.6 1Z" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-4-4" />
    </>
  ),
  bell: (
    <>
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  arrow: (
    <>
      <path d="M5 12h14M14 7l5 5-5 5" />
    </>
  ),
  more: (
    <>
      <circle cx="5" cy="12" r="1" />
      <circle cx="12" cy="12" r="1" />
      <circle cx="19" cy="12" r="1" />
    </>
  ),
  download: (
    <>
      <path d="M12 3v12M7 10l5 5 5-5M4 21h16" />
    </>
  ),
  filter: <path d="M3 5h18l-7 8v6l-4 2v-8Z" />,
  calendar: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M16 3v4M8 3v4M3 10h18" />
    </>
  ),
  check: <path d="m5 12 4 4L19 6" />,
  chevron: <path d="m9 18 6-6-6-6" />,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  leaf: (
    <>
      <path d="M20 4c-9 0-14 4-14 10a6 6 0 0 0 6 6c6 0 8-7 8-16Z" />
      <path d="M4 21c2-6 6-10 12-13" />
    </>
  ),
  logout: (
    <>
      <path d="M10 17l5-5-5-5M15 12H3" />
      <path d="M14 4h5a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-5" />
    </>
  ),
};

export default function Icon({
  name,
  size = 20,
  className = "",
}: {
  name: IconName;
  size?: number;
  className?: string;
}) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {iconPaths[name]}
    </svg>
  );
}