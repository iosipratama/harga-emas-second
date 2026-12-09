import type { Metadata } from "next";
import { PageIntro } from "@/components/layout/PageIntro";
import { Section } from "@/components/layout/Section";
import { Card, CheckItem } from "@/components/ui/Card";
import { NextPageLink } from "@/components/ui/LinkCard";

export const metadata: Metadata = { title: "Tips jual beli" };

const TIPS = [
  {
    heading: "Kalau beli",
    items: [
      "Tawar mulai dari angka bawah kisaran wajar.",
      "Penjual minta di atas kisaran? Beli di butik saja.",
      "Ketemu di tempat ramai. Bayar setelah emas dicek.",
    ],
  },
  {
    heading: "Kalau jual",
    items: [
      "Jangan jual di bawah harga buyback.",
      "Pasang harga di dalam kisaran wajar biar cepat laku.",
      "Simpan kemasan dan sertifikatnya. Tanpa itu, harga turun jauh.",
    ],
  },
];

export default function TipsPage() {
  return (
    <>
      <Section gap="md">
        <PageIntro title="Tips jual beli" />
        {TIPS.map((group) => (
          <Card key={group.heading} variant="padded">
            <h2>{group.heading}</h2>
            {group.items.map((item) => (
              <CheckItem key={item}>{item}</CheckItem>
            ))}
          </Card>
        ))}
      </Section>
      <Section spacing="end">
        <NextPageLink current="/tips" />
      </Section>
    </>
  );
}
