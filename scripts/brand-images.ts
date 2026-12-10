/**
 * Renders the app icons from the logo mark in app/icon.svg with real Chrome.
 *
 *   npm run brand-images
 *
 * Writes (both picked up by Next.js file conventions):
 *   app/apple-icon.png   180×180 iPhone home screen icon
 *   app/favicon.ico      16/32/48 px, for old browsers and Google results
 *
 * Run it again after changing the logo. The link preview image
 * (app/opengraph-image.jpg) is a designed image, replaced by hand.
 */
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { chromium, type Page } from "playwright-core";

const ROOT = process.cwd();
const APP = join(ROOT, "app");

// Keep in sync with app/icon.svg and styles/tokens.css.
const C = {
  ink: "#1c1a17",
  gold: "#e3bc55",
};

async function main() {
  const mark = await readFile(join(APP, "icon.svg"), "utf8");
  const markUri = `data:image/svg+xml;base64,${Buffer.from(mark).toString("base64")}`;

  const base = `* { box-sizing: border-box; margin: 0; }`;

  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const page = await browser.newPage();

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

    console.log("Selesai: app/apple-icon.png, app/favicon.ico");
  } finally {
    await browser.close().catch(() => {});
  }
}

async function render(page: Page, width: number, height: number, html: string) {
  await page.setViewportSize({ width, height });
  await page.setContent(`<!doctype html><html><body>${html}</body></html>`);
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
