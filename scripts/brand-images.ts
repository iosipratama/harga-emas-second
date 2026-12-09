/**
 * Renders the share image and app icons with real Chrome, so they use the
 * site's own font (Allo) and the logo mark from app/icon.svg.
 *
 *   npm run brand-images
 *
 * Writes (all picked up by Next.js file conventions):
 *   app/opengraph-image.png   1200×630 link preview (WhatsApp, X, Facebook…)
 *   app/apple-icon.png        180×180 iPhone home screen icon
 *   app/favicon.ico           16/32/48 px, for old browsers and Google results
 *
 * Run it again after changing the logo, colors or the text below.
 */
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { chromium, type Page } from "playwright-core";

const ROOT = process.cwd();
const APP = join(ROOT, "app");

// Keep in sync with styles/tokens.css.
const C = {
  surface: "#faf7f0",
  ink: "#1c1a17",
  muted: "#5c5648",
  gold: "#e3bc55",
  cheap: "#4fb37c",
  fair: "#e3bc55",
  pricey: "#e0795f",
  cheapText: "#12924b",
  fairText: "#a87c0c",
  priceyText: "#c0533a",
};

async function main() {
  const font = (await readFile(join(ROOT, "styles/fonts/Allo.woff2"))).toString("base64");
  const mark = await readFile(join(APP, "icon.svg"), "utf8");
  const markUri = `data:image/svg+xml;base64,${Buffer.from(mark).toString("base64")}`;

  const base = `
    @font-face { font-family: Allo; src: url(data:font/woff2;base64,${font}) format("woff2"); font-weight: 100 900; }
    * { box-sizing: border-box; margin: 0; }
    html, body { font-family: Allo, sans-serif; -webkit-font-smoothing: antialiased; }
  `;

  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const page = await browser.newPage();

    // Link preview
    await render(page, 1200, 630, `<style>${base}${OG_CSS}</style>${ogHtml(markUri)}`);
    await writeFile(join(APP, "opengraph-image.png"), await page.screenshot({ type: "png" }));

    // iPhone home screen icon: full bleed, iOS rounds the corners itself.
    await render(page, 180, 180, `<style>${base}</style>${appleIconHtml()}`);
    await writeFile(join(APP, "apple-icon.png"), await page.screenshot({ type: "png" }));

    // favicon.ico: the SVG mark at three sizes with transparent corners.
    const pngs: { size: number; data: Buffer }[] = [];
    // Chrome won't screenshot a 16px viewport, so render in a larger one and clip.
    for (const size of [16, 32, 48]) {
      await render(page, 200, 200, `<style>${base} body{background:transparent}</style><img src="${markUri}" width="${size}" height="${size}" style="display:block">`);
      const clip = { x: 0, y: 0, width: size, height: size };
      pngs.push({ size, data: await page.screenshot({ type: "png", omitBackground: true, clip }) });
    }
    await writeFile(join(APP, "favicon.ico"), toIco(pngs));

    console.log("Selesai: app/opengraph-image.png, app/apple-icon.png, app/favicon.ico");
  } finally {
    await browser.close().catch(() => {});
  }
}

async function render(page: Page, width: number, height: number, html: string) {
  await page.setViewportSize({ width, height });
  await page.setContent(`<!doctype html><html><body>${html}</body></html>`);
  await page.evaluate(() => document.fonts.ready);
}

const OG_CSS = `
  body { width: 1200px; height: 630px; background: ${C.surface}; color: ${C.ink}; }
  .og { height: 100%; padding: 72px 80px 68px; display: flex; flex-direction: column; }
  .brand { display: flex; align-items: center; gap: 18px; font-size: 34px; font-weight: 700; letter-spacing: -0.01em; }
  .brand img { width: 60px; height: 60px; }
  h1 { margin-top: 56px; font-size: 84px; line-height: 1.02; font-weight: 800; letter-spacing: -0.035em; max-width: 900px; }
  p { margin-top: 24px; font-size: 32px; line-height: 1.3; font-weight: 500; color: ${C.muted}; max-width: 880px; }
  .zones { margin-top: auto; display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
  .zone { display: flex; flex-direction: column; gap: 14px; font-size: 26px; font-weight: 700; }
  .bar { height: 16px; }
  .zone:first-child .bar { border-radius: 99px 0 0 99px; }
  .zone:last-child .bar { border-radius: 0 99px 99px 0; }
  .zone:nth-child(2) { text-align: center; }
  .zone:last-child { text-align: right; }
`;

function ogHtml(markUri: string) {
  return `
    <div class="og">
      <div class="brand"><img src="${markUri}" alt="">Cek Harga Emas</div>
      <h1>Harga wajar emas Antam second hari ini</h1>
      <p>Kisaran per keping, 0,5 sampai 100 gram. Diperbarui tiap hari dari harga Logam Mulia.</p>
      <div class="zones">
        <div class="zone" style="color:${C.cheapText}"><div class="bar" style="background:${C.cheap}"></div>Murah</div>
        <div class="zone" style="color:${C.fairText}"><div class="bar" style="background:${C.fair}"></div>Wajar</div>
        <div class="zone" style="color:${C.priceyText}"><div class="bar" style="background:${C.pricey}"></div>Mahal</div>
      </div>
    </div>`;
}

function appleIconHtml() {
  // Same proportions as the 32px mark: bar is 15×9 with 2px corners.
  const s = 180 / 32;
  return `
    <div style="width:180px;height:180px;background:${C.ink};display:flex;align-items:center;justify-content:center">
      <div style="width:${15 * s}px;height:${9 * s}px;border-radius:${2 * s}px;background:${C.gold};transform:skewX(-14deg)"></div>
    </div>`;
}

/** Packs PNGs into an .ico file (PNG-in-ICO, supported by every current browser). */
function toIco(images: { size: number; data: Buffer }[]): Buffer {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type: icon
  header.writeUInt16LE(images.length, 4);

  let offset = 6 + 16 * images.length;
  const entries = images.map(({ size, data }) => {
    const e = Buffer.alloc(16);
    e.writeUInt8(size >= 256 ? 0 : size, 0); // width
    e.writeUInt8(size >= 256 ? 0 : size, 1); // height
    e.writeUInt8(0, 2); // palette
    e.writeUInt8(0, 3); // reserved
    e.writeUInt16LE(1, 4); // color planes
    e.writeUInt16LE(32, 6); // bits per pixel
    e.writeUInt32LE(data.length, 8);
    e.writeUInt32LE(offset, 12);
    offset += data.length;
    return e;
  });

  return Buffer.concat([header, ...entries, ...images.map((i) => i.data)]);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
