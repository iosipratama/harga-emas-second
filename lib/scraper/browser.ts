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
//
// In Dec 2026 the GitHub runner started getting HTTP 403 while the same script worked from
// a home connection. A fixed Mac/Chrome 131 UA sent from newer Linux Chrome is an obvious bot
// signal, so the UA is now built from the running browser's version and OS, and on CI Chrome
// runs with a window (HEADFUL=1 under xvfb-run) instead of headless.

import { chromium, type Browser, type Page } from "playwright-core";

export const LM_HARGA_URL = "https://logammulia.com/harga-emas";
export const LM_HOME_URL = "https://logammulia.com/";

/** The UA normal Chrome of this version sends on this OS (Chrome reports only the major version). */
function userAgent(browserVersion: string): string {
  const major = browserVersion.split(".")[0];
  const os =
    process.platform === "darwin"
      ? "Macintosh; Intel Mac OS X 10_15_7"
      : process.platform === "win32"
        ? "Windows NT 10.0; Win64; x64"
        : "X11; Linux x86_64";
  return `Mozilla/5.0 (${os}) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${major}.0.0.0 Safari/537.36`;
}

/** Google Chrome, or the browser at CHROME_PATH. Headless unless HEADFUL=1 (needs a display). */
function launch(): Promise<Browser> {
  const args = ["--disable-blink-features=AutomationControlled"];
  const headless = process.env.HEADFUL !== "1";
  if (process.env.CHROME_PATH) {
    return chromium.launch({ executablePath: process.env.CHROME_PATH, args, headless });
  }
  return chromium.launch({ channel: "chrome", args, headless });
}

/** Buka `url` di tab yang sudah ada, tunggu sampai teksnya memenuhi `ready`, lalu kembalikan teks yang tampil. */
async function pageText(page: Page, url: string, ready: RegExp): Promise<string> {
  const res = await page.goto(url, { waitUntil: "domcontentloaded", timeout: 30_000 });
  if (res && res.status() >= 400) {
    // Akamai's block page says "Access Denied" with a reference number; log it to tell blocks from outages.
    const body = (await page.evaluate(() => document.body?.innerText ?? "").catch(() => "")).replace(/\s+/g, " ");
    throw new Error(`${url} -> HTTP ${res.status()}${body ? ` (${body.slice(0, 160)})` : ""}`);
  }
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
    const ctx = await browser.newContext({ userAgent: userAgent(browser.version()), locale: "id-ID" });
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
