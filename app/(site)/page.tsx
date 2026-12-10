import Image from "next/image";
import Link from "next/link";
import { Section } from "@/components/layout/Section";
import { PageIntro } from "@/components/layout/PageIntro";
import { PriceError } from "@/components/price/PriceError";
import { PriceTable } from "@/components/price/PriceTable";
import { RangeCard } from "@/components/price/RangeCard";
import { UpdateBadge } from "@/components/price/UpdateBadge";
import { LinkCard } from "@/components/ui/LinkCard";
import { loadPrices, oneGram } from "@/lib/prices";
import heroImage from "@/assets/images/hero-emas-antam.png";
import styles from "./home.module.css";

// Re-rendered in the background at most every 10 minutes to pick up new prices.
// Must be a literal; matches PRICES_TTL in lib/prices.ts.
export const revalidate = 600;

export default async function HomePage() {
  const { data, error } = await loadPrices();
  const hero = data && oneGram(data);

  return (
    <>
      <Section>
        {/* Decorative, so empty alt. Above the fold: load right away. */}
        <Image
          src={heroImage}
          alt=""
          sizes="(max-width: 480px) calc(100vw - 40px), 440px"
          loading="eager"
          fetchPriority="high"
          className={styles.hero}
        />
        <PageIntro
          title="Harga wajar emas Antam second"
          eyebrow={data && <UpdateBadge iso={data.updatedAt ?? data.fetchedAt} />}
        />
        {hero ? <RangeCard row={hero} label="Kisaran wajar 1 gram" /> : <PriceError message={error} />}
      </Section>

      {data && (
        <Section id="tabel" spacing="flush" gap="sm">
          <div className={styles.tableHead}>
            <h2>Semua ukuran</h2>
            <span className={styles.unit}>dalam juta rupiah</span>
          </div>
          <PriceTable rows={data.rows} />
          <p className={styles.note}>
            Kisaran wajar itu harga yang adil buat pembeli dan penjual. Di atas kisaran, mending beli baru di
            butik.{" "}
            <Link href="/cara-baca" className={styles.noteLink}>
              Cara baca harga
            </Link>
          </p>
        </Section>
      )}

      <div className={styles.cta}>
        <LinkCard
          href="/keaslian"
          icon="shield"
          title="Cek keaslian sebelum bayar"
          subtitle="Magnet, CertiEye, lampu UV"
        />
      </div>
    </>
  );
}
