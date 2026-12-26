// Reads Antam's prices from hargaemas.com, which republishes Logam Mulia's butik table and
// buyback price as plain HTML. Used only by scripts/update-prices.ts.
//
// Why not logammulia.com: since Dec 2026 its CDN (Akamai) answers GitHub's runners with
// "Access Denied" (HTTP 403), even from real Chrome. hargaemas.com is reachable from the
// runner, needs no browser, and matched Logam Mulia's numbers exactly when checked.

export const HE_URL = "https://www.hargaemas.com/";

const USER_AGENT =
  "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36";

/** "1.265.000" -> 1265000 */
function toNumber(s: string): number {
  return Number(s.replace(/[^\d]/g, ""));
}

function stripTags(html: string): string {
  return html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

export type HargaEmasPrices = {
  /** Butik price per bar, by weight in grams */
  butik: Map<number, number>;
  buybackPerGram: number;
  /** e.g. "23 Des 2026 06:32" */
  updatedText?: string;
};

/**
 * Parse the "Emas Antam" section: a JUAL/BUYBACK table, then rows like
 * <tr class="col-antam"><td>0,5</td><td>1.265.000</td><td>(Pegadaian price)</td></tr>.
 */
export function parseHargaEmas(html: string): HargaEmasPrices {
  const start = html.search(/<span>\s*Emas Antam\s*<\/span>/i);
  if (start < 0) throw new Error("Bagian 'Emas Antam' tidak ditemukan di hargaemas.com");
  const end = html.indexOf("</section>", start);
  const section = html.slice(start, end > 0 ? end : undefined);

  const updatedText = section.match(/class="time-updated">([^<]+)</)?.[1]?.trim();

  // The first two big numbers are JUAL (1 g butik) and BUYBACK (per gram).
  const headline = [...section.matchAll(/class="price-current">\s*([\d.]+)/g)].map((m) => toNumber(m[1]));
  if (headline.length < 2) throw new Error("Harga jual/buyback tidak ditemukan di hargaemas.com");
  const [jual1g, buybackPerGram] = headline;

  const butik = new Map<number, number>();
  for (const row of section.matchAll(/<tr class="col-antam">([\s\S]*?)<\/tr>/g)) {
    const cells = row[1].split(/<\/td>/i).map(stripTags);
    const weight = parseFloat(cells[0].replace(",", "."));
    const price = cells[1]?.match(/\d{1,3}(?:\.\d{3})+/)?.[0];
    if (!Number.isFinite(weight) || !price) continue;
    butik.set(weight, toNumber(price));
  }

  // The headline and the table must agree, otherwise the page layout changed under us.
  if (butik.get(1) !== jual1g) {
    throw new Error(`hargaemas.com tidak konsisten: jual ${jual1g} vs tabel 1 g ${butik.get(1)}`);
  }
  return { butik, buybackPerGram, updatedText };
}

/**
 * Waits between attempts, in ms. The site is sometimes caught mid-update: the Antam section is
 * missing, or the headline has the new price while the table still has the old one. An instant
 * retry reads the same broken page, so on GitHub (where there is no working fallback) keep
 * trying for about 6 minutes. Locally, retry once and move on to Logam Mulia.
 */
const RETRY_DELAYS = process.env.CI ? [15_000, 45_000, 120_000, 180_000] : [3_000];

/** Short description of a page we couldn't parse, so the log shows what the site really sent. */
function describe(html: string): string {
  const text = stripTags(html.replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, " "));
  return `${html.length} karakter, isi: "${text.slice(0, 300)}"`;
}

async function fetchOnce(): Promise<HargaEmasPrices> {
  const res = await fetch(HE_URL, {
    headers: { "user-agent": USER_AGENT, "accept-language": "id-ID,id;q=0.9" },
    signal: AbortSignal.timeout(30_000),
  });
  if (!res.ok) throw new Error(`${HE_URL} -> HTTP ${res.status}`);
  const html = await res.text();
  try {
    return parseHargaEmas(html);
  } catch (e) {
    throw new Error(`${e instanceof Error ? e.message : e} (${describe(html)})`);
  }
}

/** Download and parse hargaemas.com, waiting between attempts (see RETRY_DELAYS). */
export async function fetchHargaEmas(delays: number[] = RETRY_DELAYS): Promise<HargaEmasPrices> {
  for (let i = 0; ; i++) {
    try {
      return await fetchOnce();
    } catch (e) {
      if (i >= delays.length) throw e;
      console.warn(`[hargaemas] percobaan ${i + 1} gagal, coba lagi dalam ${delays[i] / 1000} detik: ${e instanceof Error ? e.message : e}`);
      await new Promise((r) => setTimeout(r, delays[i]));
    }
  }
}
