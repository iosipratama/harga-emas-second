import type { Metadata } from "next";
import { PageIntro } from "@/components/layout/PageIntro";
import { Section } from "@/components/layout/Section";
import { Callout } from "@/components/ui/Callout";
import { Card, CardItem } from "@/components/ui/Card";
import { NextPageLink } from "@/components/ui/LinkCard";

export const metadata: Metadata = { title: "Cek keaslian" };

const STEPS: { title: string; text: string; tag?: string; note?: string }[] = [
  {
    title: "Lihat dan raba",
    text: "Logo Antam dan tulisan 999.9 terasa timbul. Nomor seri masuk ke dalam.",
  },
  {
    title: "Dekatkan magnet",
    text: "Emas asli tidak menempel. Kalau menempel, ada campuran logam lain.",
    note: "Tidak menempel belum tentu asli. Lanjut cek yang lain.",
  },
  {
    title: "Timbang",
    text: "Beratnya harus sama dengan yang tertulis di kemasan.",
  },
  {
    title: "Scan pakai CertiEye",
    tag: "CertiCard",
    text: "Scan QR di bawah kemasan pakai aplikasi CertiEye dari Antam. Datanya harus cocok.",
  },
  {
    title: "Sinari dengan lampu UV",
    tag: "Retro",
    text: "Sertifikat asli memunculkan logo Logam Mulia. Tidak punya lampu UV? Terawang ke cahaya, cari watermark-nya.",
  },
];

export default function KeaslianPage() {
  return (
    <>
      <Section>
        <PageIntro title="Cek keaslian" lead="Jangan cuma satu cara. Makin banyak yang dicek, makin aman." />
        <Card>
          {STEPS.map((s, i) => (
            <CardItem key={s.title} title={s.title} marker={{ step: i + 1 }} tag={s.tag} note={s.note}>
              {s.text}
            </CardItem>
          ))}
        </Card>
        <Callout title="Masih ragu? Jangan bayar.">Batal lebih baik daripada rugi.</Callout>
      </Section>
      <Section spacing="end">
        <NextPageLink current="/keaslian" />
      </Section>
    </>
  );
}
