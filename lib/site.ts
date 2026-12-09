// Site-wide config: name, disclaimer, and the page list that drives the menu
// and the "Selanjutnya" link at the bottom of each page.

export const SITE_NAME = "Cek Harga Emas";
export const DISCLAIMER = "Harga patokan, bukan harga resmi Antam.";
export const THREADS_URL = "https://www.threads.com/@iosipratama";
export const REPO_URL = "https://github.com/iosipratama/harga-emas-second";
export const SITE_DESCRIPTION =
  "Kisaran harga wajar emas Antam second per keping, diperbarui otomatis tiap hari dari harga butik dan buyback Logam Mulia.";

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
