import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // @sparticuz/chromium finds its compressed browser (bin/*.br) with a runtime path,
  // so file tracing can miss it. Ship it with the pages that scrape prices.
  outputFileTracingIncludes: {
    "/": ["./node_modules/@sparticuz/chromium/bin/**/*"],
    "/cara-baca": ["./node_modules/@sparticuz/chromium/bin/**/*"],
    "/rumus": ["./node_modules/@sparticuz/chromium/bin/**/*"],
  },
};

export default nextConfig;
