import localFont from "next/font/local";

/** Allo, a variable font (weights 100–900). Exposed as the CSS variable --font-allo. */
export const allo = localFont({
  src: "./fonts/Allo.woff2",
  weight: "100 900",
  style: "normal",
  display: "swap",
  variable: "--font-allo",
});
