# Harga Wajar Emas Antam Second

Web satu halaman yang menampilkan tabel harga wajar emas Antam second per keping. Data diperbarui otomatis dari harga Logam Mulia.

## Cara kerja

- Harga butik dan buyback diambil dari logammulia.com pakai headless Chrome (`lib/scrape.ts`): halaman `/harga-emas` untuk harga butik, beranda untuk harga buyback ("Harga Jual Emas"). Situsnya aplikasi Nuxt, jadi harga baru muncul setelah JavaScript jalan; `fetch` biasa hanya dapat HTML kosong. Kalau gagal, dipakai API cadangan (github.com/iamutaki/logam-mulia-api).
- Di lokal dipakai Google Chrome yang terpasang (atau set `CHROME_PATH`). Di Vercel dipakai `@sparticuz/chromium`.
- Halaman dibuat ulang paling lama setiap 30 menit (ISR). Antam biasanya update harga sekitar 08.30 WIB.
- Kalau pengambilan data gagal, halaman tetap menampilkan versi terakhir yang berhasil.
- Rumus: kisaran wajar = buyback + ⅓ selisih sampai buyback + ⅔ selisih ke harga butik.

## Deploy ke Vercel

1. Push folder ini ke repo GitHub baru.
2. Di vercel.com, pilih **Add New → Project**, lalu import repo tersebut. Pengaturan default sudah cukup.
3. Klik **Deploy**.

Server diset di Singapura (`sin1`, lihat `vercel.json`) supaya dekat dengan Logam Mulia.

## Coba di lokal

```bash
npm install
MOCK_PRICES=1 npm run dev   # pakai data contoh
npm run dev                 # pakai data asli
```

## Struktur folder

```
app/
  layout.tsx            Root layout: font, global CSS, kolom selebar HP
  (site)/               Halaman konten (header + footer dari (site)/layout.tsx)
    page.tsx            Beranda: harga hari ini
    cara-baca/ keaslian/ tips/ rumus/ tentang/
  menu/page.tsx         Halaman menu (header dengan tombol tutup)
components/
  layout/               SiteHeader, SiteFooter, Section, PageIntro
  ui/                   Card (+ CardItem, CardKeyValue, CheckItem), LinkCard, Callout, Icon
  price/                RangeCard, PriceTable, UpdateBadge, PriceError
lib/
  scrape.ts             Buka logammulia.com dengan headless Chrome
  prices.ts             Parsing, rumus kisaran wajar, cache (loadPrices)
  format.ts             Format angka "juta", berat, tanggal WIB
  site.ts               Nama situs, daftar halaman (menu + link "Selanjutnya")
styles/
  tokens.css            Semua warna, radius, shadow (ubah palet di sini)
  globals.css           Gaya dasar (body, h1, h2, link)
  fonts.ts, fonts/      Font Allo
```

Gaya tiap komponen ada di file `*.module.css` di sebelahnya.

- Tambah halaman: buat folder di `app/(site)/`, lalu daftarkan di `PAGES` (`lib/site.ts`) supaya muncul di menu.
- Ubah teks langkah/tips: array di bagian atas file halaman masing-masing.
- Harga dipakai di beranda, cara baca, dan rumus. Semua lewat `loadPrices()`, jadi cukup satu kali scrape per 30 menit.
