// Number and date formatting, Indonesian style (comma decimals).

const JUTA = 1_000_000;

/**
 * Rupiah in millions with precision that shrinks as the number grows:
 * 2,235 · 22,35 · 223,5
 */
export function juta(n: number, decimals?: number): string {
  const v = n / JUTA;
  const d = decimals ?? (v < 10 ? 3 : v < 100 ? 2 : 1);
  return v.toLocaleString("id-ID", { minimumFractionDigits: d, maximumFractionDigits: d });
}

/** A fair-price range in millions: "2,33 – 2,42" or "115,4 – 119,0". */
export function jutaRange(low: number, high: number): string {
  const d = high < 100 * JUTA ? 2 : 1;
  return `${juta(low, d)} – ${juta(high, d)}`;
}

/** Full rupiah: "Rp2.235.000" */
export function rupiah(n: number): string {
  return "Rp" + Math.round(n).toLocaleString("id-ID");
}

/** "0,5 g", "10 g" */
export function weightLabel(grams: number): string {
  return `${grams.toLocaleString("id-ID")} g`;
}

/** "9 Des 2026, 14.43 WIB" */
export function formatWib(iso: string): string {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("id-ID", {
      timeZone: "Asia/Jakarta",
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(new Date(iso))
      .map((p) => [p.type, p.value]),
  );
  return `${parts.day} ${parts.month} ${parts.year}, ${parts.hour}.${parts.minute} WIB`;
}
