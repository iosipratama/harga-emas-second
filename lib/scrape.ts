// Scraper logammulia.com pakai headless Chrome.
//
// Kenapa pakai browser: logammulia.com adalah aplikasi Nuxt. HTML-nya kosong,
// harga baru muncul setelah JavaScript memanggil API mereka (yang responsnya
// dienkripsi). Jadi cara paling stabil adalah membuka halaman seperti pengunjung
// biasa lalu membaca teks yang tampil.
//
// Akamai (CDN mereka) menolak user agent "HeadlessChrome", jadi kita pakai
// user agent Chrome biasa.
//
// Lokal: pakai Google Chrome yang terpasang (atau CHROME_PATH).
// Vercel: pakai @sparticuz/chromium.

import type { Browser, Page } from "playwright-core";

export const LM_HARGA_URL = "https://logammulia.com/harga-emas";
export const LM_HOME_URL = "https://logammulia.com/";

const USER_AGENT =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

async function launch(): Promise<Browser> {
  const { chromium } = await import("playwright-core");
  const args = ["--disable-blink-features=AutomationControlled"];

  if (process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME) {
    // @sparticuz/chromium only unpacks the system libraries Chromium needs (libnss3 etc.)
    // and sets LD_LIBRARY_PATH when it detects a Node 20/22 Lambda via this variable.
    // Vercel (build and functions) runs on Amazon Linux 2023 but does not set it,
    // which makes Chromium fail with "libnss3.so: cannot open shared object file".
    // Must be set before the import: the package reads it when it loads.
    process.env.AWS_LAMBDA_JS_RUNTIME ??= "nodejs22.x";
    const sparticuz = (await import("@sparticuz/chromium")).default;

    // During `next build`, several worker processes render pages at once and share /tmp.
    // The first one unpacks /tmp/chromium; the others can see the file while it is still
    // being written and fail with ETXTBSY (or a partial binary). Wait and try again.
    for (let attempt = 1; ; attempt++) {
      try {
        return await chromium.launch({
          executablePath: await sparticuz.executablePath(),
          // --single-process is meant for Puppeteer; with Playwright it crashes the browser
          // ("Target page, context or browser has been closed").
          args: [...sparticuz.args.filter((a) => a !== "--single-process"), ...args],
          headless: true,
        });
      } catch (e) {
        if (attempt >= 5) throw e;
        await new Promise((r) => setTimeout(r, 1500 * attempt));
      }
    }
  }

  if (process.env.CHROME_PATH) {
    return chromium.launch({ executablePath: process.env.CHROME_PATH, args, headless: true });
  }
  return chromium.launch({ channel: "chrome", args, headless: true });
}

/** Buka `url` di tab yang sudah ada, tunggu sampai teksnya memenuhi `ready`, lalu kembalikan teks yang tampil. */
async function pageText(page: Page, url: string, ready: RegExp): Promise<string> {
  const res = await page.goto(url, { waitUntil: "domcontentloaded", timeout: 30_000 });
  if (res && res.status() >= 400) throw new Error(`${url} -> HTTP ${res.status()}`);
  await page.waitForFunction(
    ([src, flags]) => new RegExp(src, flags).test(document.body?.innerText ?? ""),
    [ready.source, ready.flags] as const,
    { timeout: 30_000 },
  );
  return (await page.evaluate(() => document.body.innerText)).replace(/\s+/g, " ");
}

/** Ambil teks halaman harga dan beranda (untuk harga buyback). Dicoba ulang sekali kalau gagal. */
export async function scrapeLogamMulia(): Promise<{ hargaText: string; homeText: string }> {
  try {
    return await scrapeOnce();
  } catch (e) {
    console.warn(`[scrape] percobaan pertama gagal, coba lagi: ${e instanceof Error ? e.message : e}`);
    return scrapeOnce();
  }
}

/**
 * Satu browser, satu tab, dua halaman berurutan. Di Vercel Chromium berjalan dengan
 * sumber daya terbatas; beberapa context/tab sekaligus bisa membuatnya crash.
 */
async function scrapeOnce(): Promise<{ hargaText: string; homeText: string }> {
  const browser = await launch();
  try {
    const ctx = await browser.newContext({ userAgent: USER_AGENT, locale: "id-ID" });
    const page = await ctx.newPage();
    // Gambar, font, dan video tidak perlu, supaya lebih cepat.
    await page.route("**/*", (route) =>
      ["image", "font", "media"].includes(route.request().resourceType()) ? route.abort() : route.continue(),
    );
    const hargaText = await pageText(page, LM_HARGA_URL, /\d\s*gr\s*Rp\s*[\d.,]{7,}/i);
    const homeText = await pageText(page, LM_HOME_URL, /Harga Jual Emas\s*Rp\s*[\d.,]{7,}/i);
    return { hargaText, homeText };
  } finally {
    // Kalau browser sudah crash, close() ikut gagal; jangan sampai error itu menutupi error aslinya.
    await browser.close().catch(() => {});
  }
}
