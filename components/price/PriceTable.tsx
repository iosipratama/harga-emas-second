import { juta, jutaRange, rupiah, weightLabel } from "@/lib/format";
import type { Row } from "@/lib/prices";
import styles from "./PriceTable.module.css";

/** Fair range per size, with buyback and butik prices on the right. Values in millions. */
export function PriceTable({ rows }: { rows: Row[] }) {
  return (
    <table className={styles.table}>
      <thead>
        <tr>
          <th scope="col">Ukuran</th>
          <th scope="col">Kisaran wajar</th>
          <th scope="col" className={styles.right}>
            Buyback · Butik
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.weight}>
            <th scope="row" className={styles.size}>
              {weightLabel(r.weight)}
            </th>
            <td className={styles.range} title={`${rupiah(r.low)} – ${rupiah(r.high)}`}>
              {jutaRange(r.low, r.high)}
            </td>
            <td className={`${styles.ends} ${styles.right}`} title={`${rupiah(r.buyback)} · ${rupiah(r.butik)}`}>
              {juta(r.buyback)} · {juta(r.butik)}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
