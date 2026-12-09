import type { Metadata, Viewport } from "next";
import { SITE_NAME } from "@/lib/site";
import { allo } from "@/styles/fonts";
import "@/styles/globals.css";

export const metadata: Metadata = {
  title: {
    default: "Harga Emas Antam Second Hari Ini",
    template: `%s · ${SITE_NAME}`,
  },
  description:
    "Kisaran harga wajar emas Antam second per keping, diperbarui otomatis tiap hari dari harga butik dan buyback Logam Mulia.",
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
