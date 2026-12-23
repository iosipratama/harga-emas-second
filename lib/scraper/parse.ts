// Turns the visible text of Logam Mulia pages into numbers. Used only by the scraper.

/** Sizes we track (grams). Other sizes on the page (250 g, 1 kg, silver) are ignored. */
export const WEIGHTS = [0.5, 1, 2, 3, 5, 10, 25, 50, 100];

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

export function parseUpdatedText(text: string): string | undefined {
  // Contoh: "Terakhir diperbarui: Selasa, 08 Desember 2026 | 08:23 WIB"
  const m = text.match(/(?:Perubahan terakhir|Terakhir diperbarui|Last update)\s*:?\s*(?:[A-Za-z]+,\s*)?([0-9]{1,2}[\s-]\w+[\s-][0-9]{4}(?:\s*\|?\s*[0-9]{1,2}[:.][0-9]{2}(?::[0-9]{2})?)?)/i);
  return m?.[1]?.replace(/\s*\|\s*/, " ").trim();
}

const MONTHS = ["januari", "februari", "maret", "april", "mei", "juni", "juli", "agustus", "september", "oktober", "november", "desember"];

/** "08 Desember 2026 08:23" / "23 Des 2026 06:32" (WIB) -> ISO. Format lain dicoba lewat Date.parse. */
export function parseUpdatedAt(text?: string): string | undefined {
  if (!text) return undefined;
  const m = text.match(/^(\d{1,2})[\s-]([A-Za-z]+)[\s-](\d{4})(?:\s+(\d{1,2})[:.](\d{2}))?/);
  // Full names or Indonesian abbreviations ("Des", "Okt", "Agt").
  const abbr = m?.[2].toLowerCase().slice(0, 3).replace("agt", "agu");
  const month = abbr ? MONTHS.findIndex((x) => x.startsWith(abbr)) : -1;
  if (m && month >= 0) {
    const pad = (n: string | number) => String(n).padStart(2, "0");
    return new Date(`${m[3]}-${pad(month + 1)}-${pad(m[1])}T${pad(m[4] ?? 0)}:${m[5] ?? "00"}:00+07:00`).toISOString();
  }
  const t = Date.parse(text);
  return Number.isNaN(t) ? undefined : new Date(t).toISOString();
}

export function validate(butik: Map<number, number>, buybackPerGram: number) {
  const oneGram = butik.get(1);
  if (!oneGram) throw new Error("Harga 1 gram tidak ditemukan");
  if (butik.size < 4) throw new Error(`Cuma ${butik.size} ukuran yang terbaca`);
  if (buybackPerGram >= oneGram) throw new Error("Buyback lebih tinggi dari harga butik, data aneh");
  if (buybackPerGram < oneGram * 0.75) throw new Error("Buyback terlalu jauh di bawah harga butik, data aneh");
}
