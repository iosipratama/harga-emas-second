import type { Metadata, Viewport } from "next";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";
import { allo } from "@/styles/fonts";
import "@/styles/globals.css";

// Icons and the link preview image come from files in app/
// (icon.svg, apple-icon.png, favicon.ico, opengraph-image.png);
// regenerate them with `npm run brand-images`.
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Harga Emas Antam Second Hari Ini",
    template: `%s · ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  // No title/description here on purpose: Next.js then fills og:title and
  // og:description from each page's own title and description.
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "id_ID",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#faf7f0",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={allo.variable}>
      <body>
        <div className="app-column">{children}</div>
      </body>
    </html>
  );
}
