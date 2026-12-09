import type { Metadata } from "next";
import { PageIntro } from "@/components/layout/PageIntro";
import { Section } from "@/components/layout/Section";
import { NextPageLink } from "@/components/ui/LinkCard";
import { REPO_URL, THREADS_URL } from "@/lib/site";
import styles from "./tentang.module.css";

export const metadata: Metadata = { title: "Tentang" };

export default function TentangPage() {
  return (
    <>
      <Section>
        <PageIntro title="Tentang" />
        <div className={styles.body}>
          <p>Panduan gratis supaya jual beli emas Antam second lebih jujur dan transparan.</p>
          <p>Harga diperbarui tiap hari dari harga butik dan buyback Antam.</p>
          <p>Ini harga patokan, bukan harga resmi. Kami tidak berafiliasi dengan PT Antam Tbk.</p>
          <p>
            Dibuat oleh{" "}
            <a href={THREADS_URL} target="_blank" rel="noopener noreferrer">
              @iosipratama
            </a>
            . Kodenya ada di{" "}
            <a href={REPO_URL} target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
            , boleh kasih star kalau bermanfaat.
          </p>
        </div>
      </Section>

      <Section spacing="end">
        <NextPageLink current="/tentang" />
      </Section>
    </>
  );
}
