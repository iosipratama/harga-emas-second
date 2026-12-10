# Harga Wajar Emas Antam Second

Panduan harga wajar emas Antam second per keping. Data diperbarui otomatis dari harga Logam Mulia.

## Cara kerja

```
GitHub Actions (tiap jam, 05.00–17.00 WIB)
  └─ npm run update-prices → buka logammulia.com pakai Google Chrome
       └─ harga berubah? commit data/prices.json
Website (Vercel)
  └─ baca data/prices.json dari GitHub (dicek ulang tiap 10 menit) → hitung kisaran wajar
```

- Harga butik dari `logammulia.com/harga-emas`, harga buyback dari beranda ("Harga Jual Emas"). Situsnya aplikasi Nuxt, jadi harga baru muncul setelah JavaScript jalan; perlu browser.
- Scraper jalan di GitHub Actions, bukan di Vercel: CDN Logam Mulia (Akamai) menolak Chromium versi serverless yang bisa jalan di Vercel, tapi menerima Google Chrome biasa.
- Website tidak pernah scrape sendiri. Harga baru muncul tanpa deploy ulang. Kalau GitHub tidak bisa diakses, dipakai salinan `data/prices.json` saat build.
- Kalau scrape gagal, run di tab **Actions** jadi merah dan GitHub mengirim email. Website tetap menampilkan harga terakhir dengan tanggal update-nya.
- Rumus: kisaran wajar = buyback + ⅓ selisih sampai buyback + ⅔ selisih ke harga butik.

## Deploy ke Vercel

Import repo di vercel.com (**Add New → Project**). Pengaturan default sudah cukup. Tidak perlu environment variable.

## Coba di lokal

```bash
npm install
npm run dev                 # pakai data/prices.json
MOCK_PRICES=1 npm run dev   # pakai data contoh
npm run update-prices       # scrape harga terbaru ke data/prices.json (butuh Google Chrome)
```

Jalankan scrape manual di GitHub: tab **Actions → Update prices → Run workflow**.

## Struktur folder

```
app/
  layout.tsx            Root layout: font, global CSS, kolom selebar HP, metadata
  (site)/               Halaman konten (header + footer dari (site)/layout.tsx)
    page.tsx            Beranda: harga hari ini
    cara-baca/ keaslian/ tips/ rumus/ tentang/
  menu/page.tsx         Halaman menu (header dengan tombol tutup)
  not-found.tsx         Halaman 404
  icon.svg              Logo mark (sumber untuk semua ikon)
  favicon.ico, apple-icon.png
                        Dibuat oleh scripts/brand-images.ts
  opengraph-image.jpg   Gambar preview link (ganti manual, 1200×630)
components/
  layout/               SiteHeader, SiteFooter, Section, PageIntro
  ui/                   Card (+ CardItem, CardKeyValue, CheckItem), LinkCard, Callout, Icon
  price/                RangeCard, PriceTable, UpdateBadge, PriceError
lib/
  prices.ts             Baca data/prices.json, rumus kisaran wajar (loadPrices)
  format.ts             Format angka "juta", berat, tanggal WIB
  site.ts               Nama situs, alamat, daftar halaman (menu + link "Selanjutnya")
  scraper/              Hanya dipakai scripts/update-prices.ts
    browser.ts          Buka logammulia.com dengan Google Chrome
    parse.ts            Baca angka dari teks halaman
scripts/
  update-prices.ts      Scrape lalu tulis data/prices.json
  brand-images.ts       Ikon dari logo mark (npm run brand-images)
assets/images/          Gambar yang dipakai di halaman (hero beranda)
data/prices.json        Harga terakhir (diperbarui GitHub Actions)
.github/workflows/      Jadwal scrape
styles/
  tokens.css            Semua warna, radius, shadow (ubah palet di sini)
  globals.css           Gaya dasar (body, h1, h2, link)
  fonts.ts, fonts/      Font Allo
```

Gaya tiap komponen ada di file `*.module.css` di sebelahnya.

- Tambah halaman: buat folder di `app/(site)/`, lalu daftarkan di `PAGES` (`lib/site.ts`) supaya muncul di menu.
- Ubah teks langkah/tips: array di bagian atas file halaman masing-masing.
- Harga dipakai di beranda, cara baca, dan rumus, semua lewat `loadPrices()`.
- Ganti logo: ubah `app/icon.svg`, lalu jalankan `npm run brand-images` (butuh Google Chrome).
- Ganti gambar preview link: timpa `app/opengraph-image.jpg` (1200×630, usahakan di bawah 300 KB supaya muncul di WhatsApp) dan sesuaikan `app/opengraph-image.alt.txt`.
