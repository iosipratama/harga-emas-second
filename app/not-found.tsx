// 404 page for any address that doesn't exist. It lives at the app root (outside
// the (site) group), so it adds the site header and footer itself.

import type { Metadata } from "next";
import { PageIntro } from "@/components/layout/PageIntro";
import { Section } from "@/components/layout/Section";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { LinkCard } from "@/components/ui/LinkCard";
import styles from "./not-found.module.css";

export const metadata: Metadata = { title: "Halaman tidak ditemukan" };

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main>
        <Section>
          <PageIntro
            eyebrow={<span className={styles.badge}>Error 404</span>}
            title="Halaman tidak ditemukan"
            lead="Alamatnya mungkin salah ketik, atau halamannya sudah tidak ada."
          />
        </Section>
        <Section spacing="end" gap="sm">
          <LinkCard href="/" kicker="Kembali ke" title="Harga hari ini" />
          <LinkCard href="/menu" kicker="Atau buka" title="Semua halaman" />
        </Section>
      </main>
      <SiteFooter />
    </>
  );
}
