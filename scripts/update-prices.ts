// Reads today's Antam prices and writes data/prices.json.
//
// Source: hargaemas.com, which republishes Logam Mulia's prices as plain HTML. Logam Mulia
// itself blocks GitHub's runners (HTTP 403), so it's only a fallback: it still works
// from a home connection with Google Chrome installed.
//
//   npm run update-prices
//
// Runs hourly on GitHub Actions (.github/workflows/update-prices.yml), which commits the
// file when it changes. The file is only rewritten when the prices themselves change, so
// a run that finds the same prices produces no commit. Exits with an error (and GitHub
// emails the repo owner) when the prices can't be read or look wrong.

import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { PriceSnapshot } from "../lib/prices";
import { LM_HARGA_URL, scrapeLogamMulia } from "../lib/scraper/browser";
import { fetchHargaEmas, HE_URL } from "../lib/scraper/hargaemas";
import { parseButikPrices, parseBuyback, parseUpdatedAt, parseUpdatedText, validate, WEIGHTS } from "../lib/scraper/parse";

const FILE = path.join(process.cwd(), "data", "prices.json");

/** Everything except scrapedAt, to tell whether anything really changed. */
function fingerprint(s: Partial<PriceSnapshot>): string {
  return JSON.stringify([s.buybackPerGram, s.butik, s.updatedText]);
}

type Read = { source: string; sourceUrl: string; butik: Map<number, number>; buyback: number; updatedText?: string };

async function fromHargaEmas(): Promise<Read> {
  const p = await fetchHargaEmas();
  const butik = new Map([...p.butik].filter(([w]) => WEIGHTS.includes(w)));
  return { source: "Logam Mulia via HargaEmas.com", sourceUrl: HE_URL, butik, buyback: p.buybackPerGram, updatedText: p.updatedText };
}

async function fromLogamMulia(): Promise<Read> {
  const { hargaText, homeText } = await scrapeLogamMulia();
  const buyback = parseBuyback(homeText);
  if (!buyback) throw new Error("Harga buyback tidak ditemukan di beranda Logam Mulia");
  return { source: "Logam Mulia", sourceUrl: LM_HARGA_URL, butik: parseButikPrices(hargaText), buyback, updatedText: parseUpdatedText(hargaText) };
}

/** hargaemas.com first; Logam Mulia's own site (needs Chrome, blocked on GitHub) if that fails. */
async function read(): Promise<Read> {
  try {
    const r = await fromHargaEmas();
    validate(r.butik, r.buyback);
    return r;
  } catch (e) {
    console.warn(`[hargaemas] gagal, coba Logam Mulia langsung: ${e instanceof Error ? e.message : e}`);
    const r = await fromLogamMulia();
    validate(r.butik, r.buyback);
    return r;
  }
}

async function main() {
  const { source, sourceUrl, butik, buyback, updatedText } = await read();
  const snapshot: PriceSnapshot = {
    source,
    sourceUrl,
    updatedText,
    updatedAt: parseUpdatedAt(updatedText),
    scrapedAt: new Date().toISOString(),
    buybackPerGram: buyback,
    butik: Object.fromEntries([...butik].sort((a, b) => a[0] - b[0]).map(([w, p]) => [String(w), p])),
  };

  const previous = await readFile(FILE, "utf8").then(JSON.parse).catch(() => ({}));
  const summary = `1 g butik Rp${snapshot.butik["1"].toLocaleString("id-ID")}, buyback Rp${buyback.toLocaleString("id-ID")}, update Antam: ${updatedText ?? "?"}`;

  if (fingerprint(previous) === fingerprint(snapshot)) {
    console.log(`Tidak ada perubahan (${summary})`);
    return;
  }
  await writeFile(FILE, JSON.stringify(snapshot, null, 2) + "\n");
  console.log(`data/prices.json diperbarui: ${summary}`);
}

main().catch((e) => {
  console.error(`Gagal mengambil harga: ${e instanceof Error ? e.message : e}`);
  process.exit(1);
});
