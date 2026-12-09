// Scrapes today's Antam prices and writes data/prices.json.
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
import { parseButikPrices, parseBuyback, parseUpdatedAt, parseUpdatedText, validate } from "../lib/scraper/parse";

const FILE = path.join(process.cwd(), "data", "prices.json");

/** Everything except scrapedAt, to tell whether anything really changed. */
function fingerprint(s: Partial<PriceSnapshot>): string {
  return JSON.stringify([s.buybackPerGram, s.butik, s.updatedText]);
}

async function main() {
  const { hargaText, homeText } = await scrapeLogamMulia();

  const butik = parseButikPrices(hargaText);
  const buyback = parseBuyback(homeText);
  if (!buyback) throw new Error("Harga buyback tidak ditemukan di beranda Logam Mulia");
  validate(butik, buyback);

  const updatedText = parseUpdatedText(hargaText);
  const snapshot: PriceSnapshot = {
    source: "Logam Mulia",
    sourceUrl: LM_HARGA_URL,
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
