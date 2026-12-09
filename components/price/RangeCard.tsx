import { juta, jutaRange } from "@/lib/format";
import type { Row } from "@/lib/prices";
import styles from "./RangeCard.module.css";

type Props = {
  row: Row;
  label: string;
  /**
   * "range": gold segment marking the fair range between buyback and butik.
   * "zones": three colored zones (murah / wajar / mahal), for the "cara baca" page.
   */
  bar?: "range" | "zones";
};

/** Dark hero card with the fair price range for one size. */
export function RangeCard({ row, label, bar = "range" }: Props) {
  return (
    <div className={styles.card}>
      <div className={styles.top}>
        <span className={styles.label}>{label}</span>
        <div className={styles.value}>
          <span className={styles.range}>{jutaRange(row.low, row.high)}</span>
          <span className={styles.unit}>juta</span>
        </div>
      </div>
      <div className={styles.bottom}>
        {bar === "range" ? (
          <div className={styles.track} aria-hidden="true">
            {/* low/high always sit at 1/3 and 2/3 of the buyback→butik gap */}
            <div className={styles.fill} />
          </div>
        ) : (
          <div className={styles.zones} aria-hidden="true">
            <div className={styles.zoneCheap} />
            <div className={styles.zoneFair} />
            <div className={styles.zonePricey} />
          </div>
        )}
        <div className={styles.ends}>
          <span>Buyback {juta(row.buyback)}</span>
          <span>Butik {juta(row.butik)}</span>
        </div>
      </div>
    </div>
  );
}
