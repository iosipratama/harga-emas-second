// Ambil harga emas Antam hari ini lalu hitung tabel harga wajar emas second.
//
// Sumber utama: logammulia.com (situs resmi Antam), dibaca pakai headless Chrome (lib/scrape.ts).
// Cadangan: Logam Mulia API publik (github.com/iamutaki/logam-mulia-api),
// dipakai kalau situs Logam Mulia menolak akses atau formatnya berubah.

import { unstable_cache } from "next/cache";
import { LM_HARGA_URL, scrapeLogamMulia } from "./scrape";

export const WEIGHTS = [0.5, 1, 2, 3, 5, 10, 25, 50, 100];

export type Row = {
  weight: number;
  buyback: number; // nilai buyback Antam per keping
  low: number; // batas bawah kisaran wajar: buyback + 1/3 selisih ke harga butik
  high: number; // batas atas kisaran wajar: buyback + 2/3 selisih ke harga butik
  butik: number; // harga dasar butik (belum PPh 0,25%)
};

export type PriceData = {
  butikPerGram: number; // harga 1 gram
  buybackPerGram: number;
  rows: Row[];
  source: string;
  sourceUrl: string;
  updatedText?: string; // teks "terakhir diperbarui" dari sumber, kalau ada
  updatedAt?: string; // updatedText dalam ISO, kalau bisa dibaca
  fetchedAt: string; // ISO time
};

const API_URL = "https://logam-mulia-api.iamutaki.workers.dev/api/prices/logammulia";

const HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  Accept: "text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8",
  "Accept-Language": "id-ID,id;q=0.9,en;q=0.8",
};

async function getText(url: string): Promise<string> {
  const res = await fetch(url, {
    headers: HEADERS,
    next: { revalidate: 1800 },
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`${url} -> HTTP ${res.status}`);
  return res.text();
}

/** "1,312,500" / "1.312.500" / "Rp1.312.500" -> 1312500 */
function toNumber(s: string): number {
  return Number(s.replace(/[^\d]/g, ""));
}

/** Harga per gram masuk akal? (Rp1 juta – Rp10 juta) */
function plausiblePerGram(perGram: number): boolean {
  return perGram >= 1_000_000 && perGram <= 10_000_000;
}

/**
 * Cari harga butik per ukuran di teks halaman Logam Mulia.
 * Pola yang dicari: "0.5 gr 1,312,500 ..." atau "1 gram Rp2.525.000".
 * Tabel pertama di halaman adalah "Emas Batangan" biasa, jadi yang diambil
 * kemunculan pertama tiap ukuran (seri Gift / Idul Fitri muncul belakangan).
 */
export function parseButikPrices(text: string): Map<number, number> {
  const found = new Map<number, number>();
  const re = /(\d+(?:[.,]\d+)?)\s*(?:gr|gram)\b\.?\s*(?:Rp\.?\s*)?(\d{1,3}(?:[.,]\d{3}){2,})/gi;
  for (const m of text.matchAll(re)) {
    const weight = parseFloat(m[1].replace(",", "."));
    const price = toNumber(m[2]);
    if (!WEIGHTS.includes(weight) || found.has(weight)) continue;
    if (!plausiblePerGram(price / weight)) continue;
    found.set(weight, price);
  }
  return found;
}

/**
 * Cari harga buyback per gram. Di beranda Logam Mulia tertulis
 * "Harga Jual Emas Rp 2,250,000/gr" (harga saat kita menjual ke Antam).
 */
export function parseBuyback(text: string): number | null {
  const re = /(?:buy\s?back|harga jual emas)[^0-9]{0,80}?(\d{1,3}(?:[.,]\d{3}){2,})/gi;
  for (const m of text.matchAll(re)) {
    const n = toNumber(m[1]);
    if (plausiblePerGram(n)) return n;
  }
  return null;
}

function parseUpdatedText(text: string): string | undefined {
  // Contoh: "Terakhir diperbarui: Selasa, 08 Desember 2026 | 08:23 WIB"
  const m = text.match(/(?:Perubahan terakhir|Terakhir diperbarui|Last update)\s*:?\s*(?:[A-Za-z]+,\s*)?([0-9]{1,2}[\s-]\w+[\s-][0-9]{4}(?:\s*\|?\s*[0-9]{1,2}[:.][0-9]{2}(?::[0-9]{2})?)?)/i);
  return m?.[1]?.replace(/\s*\|\s*/, " ").trim();
}

const MONTHS = ["januari", "februari", "maret", "april", "mei", "juni", "juli", "agustus", "september", "oktober", "november", "desember"];

/** "08 Desember 2026 08:23" (WIB) -> ISO. Format lain dicoba lewat Date.parse. */
export function parseUpdatedAt(text?: string): string | undefined {
  if (!text) return undefined;
  const m = text.match(/^(\d{1,2})[\s-]([A-Za-z]+)[\s-](\d{4})(?:\s+(\d{1,2})[:.](\d{2}))?/);
  const month = m ? MONTHS.findIndex((x) => x.startsWith(m[2].toLowerCase().slice(0, 3))) : -1;
  if (m && month >= 0) {
    const pad = (n: string | number) => String(n).padStart(2, "0");
    return new Date(`${m[3]}-${pad(month + 1)}-${pad(m[1])}T${pad(m[4] ?? 0)}:${m[5] ?? "00"}:00+07:00`).toISOString();
  }
  const t = Date.parse(text);
  return Number.isNaN(t) ? undefined : new Date(t).toISOString();
}

export function buildRows(butik: Map<number, number>, buybackPerGram: number): Row[] {
  return WEIGHTS.filter((w) => butik.has(w)).map((weight) => {
    const b = butik.get(weight)!;
    const buyback = buybackPerGram * weight;
    const gap = b - buyback;
    return {
      weight,
      buyback,
      low: buyback + gap / 3,
      high: buyback + (gap * 2) / 3,
      butik: b,
    };
  });
}

function validate(butik: Map<number, number>, buybackPerGram: number) {
  const oneGram = butik.get(1);
  if (!oneGram) throw new Error("Harga 1 gram tidak ditemukan");
  if (butik.size < 4) throw new Error(`Cuma ${butik.size} ukuran yang terbaca`);
  if (buybackPerGram >= oneGram) throw new Error("Buyback lebih tinggi dari harga butik, data aneh");
  if (buybackPerGram < oneGram * 0.75) throw new Error("Buyback terlalu jauh di bawah harga butik, data aneh");
}

async function fromLogamMulia(): Promise<PriceData> {
  const { hargaText, homeText } = await scrapeLogamMulia();
  const butik = parseButikPrices(hargaText);
  const buyback = parseBuyback(homeText);
  if (!buyback) throw new Error("Harga buyback tidak ditemukan");
  validate(butik, buyback);
  return {
    butikPerGram: butik.get(1)!,
    buybackPerGram: buyback,
    rows: buildRows(butik, buyback),
    source: "Logam Mulia",
    sourceUrl: LM_HARGA_URL,
    updatedText: parseUpdatedText(hargaText),
    updatedAt: parseUpdatedAt(parseUpdatedText(hargaText)),
    fetchedAt: new Date().toISOString(),
  };
}

type ApiItem = {
  weight?: number | string;
  weightUnit?: string;
  sellPrice?: number | string;
  buybackPrice?: number | string;
  recordedDate?: string;
};

async function fromApi(): Promise<PriceData> {
  const json = JSON.parse(await getText(API_URL));
  const items: ApiItem[] = Array.isArray(json?.data) ? json.data : json?.data ? [json.data] : [];
  const butik = new Map<number, number>();
  const buybackPerGram: number[] = [];
  let recorded: string | undefined;

  for (const it of items) {
    const weight = Number(String(it.weight ?? "").replace(",", "."));
    if (it.weightUnit && !/^g/i.test(it.weightUnit)) continue;
    const sell = toNumber(String(it.sellPrice ?? ""));
    const bb = toNumber(String(it.buybackPrice ?? ""));
    if (WEIGHTS.includes(weight) && sell && plausiblePerGram(sell / weight) && !butik.has(weight)) {
      butik.set(weight, sell);
    }
    if (weight > 0 && bb && plausiblePerGram(bb / weight)) buybackPerGram.push(Math.round(bb / weight));
    recorded ??= it.recordedDate;
  }

  // Buyback Antam sama per gram untuk semua ukuran; ambil nilai 1 gram kalau ada, kalau tidak median.
  const sorted = [...buybackPerGram].sort((a, b) => a - b);
  const buyback = sorted.length ? sorted[Math.floor(sorted.length / 2)] : null;
  if (!buyback) throw new Error("API: harga buyback tidak ditemukan");
  validate(butik, buyback);
  return {
    butikPerGram: butik.get(1)!,
    buybackPerGram: buyback,
    rows: buildRows(butik, buyback),
    source: "Logam Mulia API (cadangan)",
    sourceUrl: "https://github.com/iamutaki/logam-mulia-api",
    updatedText: recorded,
    updatedAt: parseUpdatedAt(recorded),
    fetchedAt: new Date().toISOString(),
  };
}

/** Coba Logam Mulia dulu, lalu API cadangan. Lempar error kalau dua-duanya gagal. */
export async function getPrices(): Promise<PriceData> {
  // Data contoh untuk coba tampilan di lokal: MOCK_PRICES=1 npm run dev
  if (process.env.MOCK_PRICES === "1") return mockPrices();
  const errors: string[] = [];
  for (const source of [fromLogamMulia, fromApi]) {
    try {
      return await source();
    } catch (e) {
      errors.push(e instanceof Error ? e.message : String(e));
    }
  }
  throw new Error(errors.join(" | "));
}

/** Harga contoh (8 Des 2026) untuk mode MOCK_PRICES=1. */
function mockPrices(): PriceData {
  const butik = new Map<number, number>([
    [0.5, 1_312_500], [1, 2_525_000], [2, 4_990_000], [3, 7_460_000], [5, 12_400_000],
    [10, 24_745_000], [25, 61_737_000], [50, 123_395_000], [100, 246_712_000],
  ]);
  return {
    butikPerGram: 2_525_000,
    buybackPerGram: 2_250_000,
    rows: buildRows(butik, 2_250_000),
    source: "Data contoh",
    sourceUrl: LM_HARGA_URL,
    fetchedAt: new Date().toISOString(),
  };
}

/** Berapa lama hasil scrape dipakai ulang (detik). Antam biasanya update sekitar 08.30 WIB. */
export const PRICES_TTL = 1800;

/**
 * getPrices() dengan cache Next.js, supaya semua halaman yang butuh harga
 * (beranda, cara baca, rumus) memakai satu hasil scrape, bukan buka Chrome masing-masing.
 * Error tidak ikut di-cache, jadi percobaan berikutnya scrape ulang.
 */
const getCachedPrices = unstable_cache(getPrices, ["antam-prices"], {
  revalidate: PRICES_TTL,
  tags: ["prices"],
});

const isBuild = process.env.NEXT_PHASE === "phase-production-build";

/**
 * Dipakai oleh halaman. Saat build, error dikembalikan sebagai pesan supaya deploy tidak gagal.
 * Saat runtime, error dilempar supaya Next.js tetap menampilkan versi terakhir yang berhasil (ISR).
 */
export async function loadPrices(): Promise<{ data?: PriceData; error?: string }> {
  try {
    return { data: await getCachedPrices() };
  } catch (e) {
    if (!isBuild) throw e;
    const error = e instanceof Error ? e.message : String(e);
    console.warn(`[prices] build tanpa harga: ${error}`);
    return { error };
  }
}

/** Baris 1 gram, dipakai untuk kartu utama dan contoh di halaman lain. */
export function oneGram(data: PriceData): Row | undefined {
  return data.rows.find((r) => r.weight === 1);
}
