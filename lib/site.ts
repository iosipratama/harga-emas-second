// Site-wide config: name, disclaimer, and the page list that drives the menu
// and the "Selanjutnya" link at the bottom of each page.

export const SITE_NAME = "Cek Harga Emas";
export const DISCLAIMER = "Harga patokan, bukan harga resmi Antam.";
export const THREADS_URL = "https://www.threads.com/@iosipratama";
export const REPO_URL = "https://github.com/iosipratama/harga-emas-second";
export const SITE_DESCRIPTION =
  "Panduan beli dan jual emas Antam second, lengkap dengan harga wajar 0,5 g sampai 100 g. Diperbarui tiap hari dari harga butik dan buyback Logam Mulia.";

// Link preview text for the home page (WhatsApp, X, Threads). Sentence case
// and casual on purpose; the search title above stays in title case.
export const SHARE_TITLE = "Panduan beli & jual emas Antam second";
export const SHARE_DESCRIPTION =
  "Mau beli atau jual emas Antam second? Cek dulu harga wajarnya hari ini.";

// Shared Open Graph fields. Next.js merges metadata shallowly, so a page that
// sets its own openGraph must spread these in or it loses them.
export const OPEN_GRAPH_BASE = {
  type: "website",
  siteName: SITE_NAME,
  locale: "id_ID",
} as const;

/**
 * Public address of the site, used for absolute links in link previews.
 * On Vercel this is the production domain (it follows a custom domain once
 * you add one). Set NEXT_PUBLIC_SITE_URL to override.
 */
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

export type SitePage = {
  href: string;
  /** Label in the menu and in the "Selanjutnya" link. */
  label: string;
  /** Optional label used only in the "Selanjutnya" link. */
  nextLabel?: string;
  /** Show the green "live" dot in the menu. */
  live?: boolean;
};

/** In reading order. The last page links back to the first. */
export const PAGES: SitePage[] = [
  { href: "/", label: "Harga hari ini", nextLabel: "Lihat harga hari ini", live: true },
  { href: "/cara-baca", label: "Cara baca harga" },
  { href: "/keaslian", label: "Cek keaslian" },
  { href: "/tips", label: "Tips jual beli" },
  { href: "/rumus", label: "Rumus" },
  { href: "/tentang", label: "Tentang" },
];

export function pageAfter(href: string): SitePage {
  const i = PAGES.findIndex((p) => p.href === href);
  return PAGES[(i + 1) % PAGES.length];
}
