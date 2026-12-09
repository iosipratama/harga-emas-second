import type { Metadata } from "next";
import { PageIntro } from "@/components/layout/PageIntro";
import { Section } from "@/components/layout/Section";
import { Card, CardKeyValue } from "@/components/ui/Card";
import { NextPageLink } from "@/components/ui/LinkCard";
import { jutaRange } from "@/lib/format";
import { loadPrices, oneGram } from "@/lib/prices";
import styles from "./rumus.module.css";

export const metadata: Metadata = { title: "Rumus" };
export const revalidate = 1800;

// Keep in sync with buildRows() in lib/prices.ts.
const FORMULAS = [
  { label: "Selisih", value: "butik − buyback" },
  { label: "Kisaran bawah", value: "buyback + ⅓ selisih" },
  { label: "Kisaran atas", value: "buyback + ⅔ selisih" },
];

export default async function RumusPage() {
  const { data } = await loadPrices();
  const example = data && oneGram(data);

  return (
    <>
      <Section>
        <PageIntro
          title="Rumus"
          lead="Semua angka dihitung dari harga butik dan buyback Antam. Kamu bisa hitung sendiri."
        />
        <div className={styles.formulas}>
          <Card>
            {FORMULAS.map((f) => (
              <CardKeyValue key={f.label} label={f.label} value={f.value} />
            ))}
          </Card>
          {example && (
            <p className={styles.example}>
              Contoh 1 gram: kisaran wajarnya {jutaRange(example.low, example.high)} juta.
            </p>
          )}
        </div>
        <Card variant="padded" gap="sm">
          <h2>Soal pajak</h2>
          <p className={styles.body}>
            Harga butik belum termasuk PPh 0,25%. Buyback di atas Rp10 juta kena PPh 1,5%, jadi penjual keping 5 gram
            ke atas biasanya mau harga di sisi bawah kisaran.
          </p>
        </Card>
      </Section>
      <Section spacing="end">
        <NextPageLink current="/rumus" />
      </Section>
    </>
  );
}
