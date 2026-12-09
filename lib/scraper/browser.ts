// Opens logammulia.com in headless Google Chrome and returns the visible page text.
// Used only by scripts/update-prices.ts (GitHub Actions or locally), never by the website.
//
// Why a browser: logammulia.com is a Nuxt app. The HTML is empty and prices appear only
// after JavaScript calls their API (whose responses are encrypted). Reading the rendered
// text, like a visitor would, is the most stable option.
//
// Akamai (their CDN) blocks the "HeadlessChrome" user agent and stripped-down Chromium
// builds (e.g. @sparticuz/chromium on Vercel), so this needs real Google Chrome
// with a normal user agent. GitHub's ubuntu runners have Chrome installed.

import { chromium, type Browser, type Page } from "playwright-core";

export const LM_HARGA_URL = "https://logammulia.com/harga-emas";
export const LM_HOME_URL = "https://logammulia.com/";

const USER_AGENT =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

/** Google Chrome, or the browser at CHROME_PATH. */
function launch(): Promise<Browser> {
  const args = ["--disable-blink-features=AutomationControlled"];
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

/** One browser, one tab, the two pages one after another. */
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
