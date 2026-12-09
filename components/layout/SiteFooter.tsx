import { DISCLAIMER } from "@/lib/site";
import styles from "./SiteFooter.module.css";

export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <p>{DISCLAIMER}</p>
    </footer>
  );
}
