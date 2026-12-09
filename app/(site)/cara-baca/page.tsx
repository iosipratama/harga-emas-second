import type { Metadata } from "next";
import { PageIntro } from "@/components/layout/PageIntro";
import { Section } from "@/components/layout/Section";
import { RangeCard } from "@/components/price/RangeCard";
import { Card, CardItem } from "@/components/ui/Card";
import { NextPageLink } from "@/components/ui/LinkCard";
import { loadPrices, oneGram } from "@/lib/prices";

export const metadata: Metadata = { title: "Cara baca harga" };
export const revalidate = 1800;

const ZONES = [
  { title: "Murah", color: "var(--color-zone-cheap)", text: "Di bawah kisaran. Untung buat pembeli, rugi buat penjual." },
  { title: "Wajar", color: "var(--color-zone-fair)", text: "Di dalam kisaran. Adil buat dua pihak." },
  { title: "Mahal", color: "var(--color-zone-pricey)", text: "Di atas kisaran. Pembeli mending beli baru di butik." },
];

export default async function CaraBacaPage() {
  const { data } = await loadPrices();
  const example = data && oneGram(data);

  return (
    <>
      <Section>
        <PageIntro
          title="Cara baca harga"
          lead="Harga second yang wajar ada di antara harga buyback Antam dan harga butik."
        />
        {example && <RangeCard row={example} label="Contoh: kisaran wajar 1 gram" bar="zones" />}
        <Card>
          {ZONES.map((z) => (
            <CardItem key={z.title} title={z.title} marker={{ dot: z.color }}>
              {z.text}
            </CardItem>
          ))}
        </Card>
      </Section>
      <Section spacing="end">
        <NextPageLink current="/cara-baca" />
      </Section>
    </>
  );
}
