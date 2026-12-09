import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Icon } from "@/components/ui/Icon";
import { PAGES } from "@/lib/site";
import styles from "./menu.module.css";

export const metadata: Metadata = { title: "Menu" };

export default function MenuPage() {
  return (
    <>
      <SiteHeader menuOpen />
      <nav aria-label="Menu utama" className={styles.nav}>
        {PAGES.map((page) => (
          <Link key={page.href} href={page.href} className={styles.item}>
            <span className={styles.labelWrap}>
              <span className={styles.label}>{page.label}</span>
              {page.live && <span className={styles.live} aria-hidden="true" />}
            </span>
            <Icon name="chevron" className={styles.chevron} />
          </Link>
        ))}
      </nav>
      <SiteFooter />
    </>
  );
}
