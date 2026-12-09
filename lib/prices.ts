// Prices for the website.
//
// The site does not scrape. A GitHub Actions job (.github/workflows/update-prices.yml)
// runs scripts/update-prices.ts every hour in the morning, and commits data/prices.json
// when Antam's prices change. This file reads that snapshot and computes the fair ranges.
//
// In production the snapshot is read from GitHub (so new prices show up without a
// redeploy), with the copy bundled at build time as a fallback.

import bundled from "@/data/prices.json";

/** What the scraper stores in data/prices.json. */
export type PriceSnapshot = {
  source: string;
  sourceUrl: string;
  /** Antam's "last updated" text, e.g. "09 Desember 2026 06:07" */
  updatedText?: string;
  /** updatedText as ISO time */
  updatedAt?: string;
  /** When the scraper read the prices (ISO) */
  scrapedAt: string;
  buybackPerGram: number;
  /** Butik price per bar, keyed by weight in grams ("0.5", "1", ...) */
  butik: Record<string, number>;
};

export type Row = {
  weight: number;
  buyback: number; // Antam buyback value per bar
  low: number; // fair range, lower end: buyback + 1/3 of the gap to the butik price
  high: number; // fair range, upper end: buyback + 2/3 of the gap
  butik: number; // butik base price (before 0.25% PPh)
};

export type PriceData = {
  butikPerGram: number;
  buybackPerGram: number;
  rows: Row[];
  source: string;
  sourceUrl: string;
  updatedText?: string;
  updatedAt?: string;
  fetchedAt: string;
};

/** Raw URL of data/prices.json on the main branch. Override with PRICES_URL. */
const PRICES_URL =
  process.env.PRICES_URL ??
  "https://raw.githubusercontent.com/iosipratama/harga-emas-second/main/data/prices.json";

/** Seconds between checks for a new snapshot. Pages use the same value as `revalidate`. */
export const PRICES_TTL = 600;

/** The fair-range formula. Keep in sync with the "Rumus" page. */
export function buildRows(snapshot: PriceSnapshot): Row[] {
  return Object.entries(snapshot.butik)
    .map(([w, butik]) => ({ weight: Number(w), butik }))
    .sort((a, b) => a.weight - b.weight)
    .map(({ weight, butik }) => {
      const buyback = snapshot.buybackPerGram * weight;
      const gap = butik - buyback;
      return { weight, buyback, low: buyback + gap / 3, high: buyback + (gap * 2) / 3, butik };
    });
}

function toPriceData(snapshot: PriceSnapshot): PriceData {
  return {
    butikPerGram: snapshot.butik["1"],
    buybackPerGram: snapshot.buybackPerGram,
    rows: buildRows(snapshot),
    source: snapshot.source,
    sourceUrl: snapshot.sourceUrl,
    updatedText: snapshot.updatedText,
    updatedAt: snapshot.updatedAt,
    fetchedAt: snapshot.scrapedAt,
  };
}

function isSnapshot(x: unknown): x is PriceSnapshot {
  const s = x as PriceSnapshot;
  return !!s && typeof s.buybackPerGram === "number" && !!s.butik && typeof s.butik["1"] === "number";
}

async function readSnapshot(): Promise<PriceSnapshot> {
  // Locally, use the file on disk so `npm run update-prices` shows up immediately.
  if (process.env.NODE_ENV === "development") return bundled as PriceSnapshot;
  try {
    const res = await fetch(PRICES_URL, { next: { revalidate: PRICES_TTL }, signal: AbortSignal.timeout(10_000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json: unknown = await res.json();
    if (!isSnapshot(json)) throw new Error("format tidak dikenal");
    return json;
  } catch (e) {
    console.warn(`[prices] ${PRICES_URL} gagal (${e instanceof Error ? e.message : e}), pakai data bawaan build`);
    return bundled as PriceSnapshot;
  }
}

/** Used by pages. `error` is only set when no usable data exists at all. */
export async function loadPrices(): Promise<{ data?: PriceData; error?: string }> {
  // Sample data for trying the layout: MOCK_PRICES=1 npm run dev
  if (process.env.MOCK_PRICES === "1") return { data: toPriceData(MOCK) };
  const snapshot = await readSnapshot();
  if (!isSnapshot(snapshot)) return { error: "Data harga belum tersedia" };
  return { data: toPriceData(snapshot) };
}

/** The 1-gram row, used for the hero card and examples. */
export function oneGram(data: PriceData): Row | undefined {
  return data.rows.find((r) => r.weight === 1);
}

/** Sample prices (8 Dec 2026) for MOCK_PRICES=1. */
const MOCK: PriceSnapshot = {
  source: "Data contoh",
  sourceUrl: "https://logammulia.com/harga-emas",
  updatedText: "08 Desember 2026 08:23",
  updatedAt: "2026-12-08T01:23:00.000Z",
  scrapedAt: "2026-12-08T01:30:00.000Z",
  buybackPerGram: 2_250_000,
  butik: {
    "0.5": 1_312_500, "1": 2_525_000, "2": 4_990_000, "3": 7_460_000, "5": 12_400_000,
    "10": 24_745_000, "25": 61_737_000, "50": 123_395_000, "100": 246_712_000,
  },
};
