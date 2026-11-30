// Renders the PWA icons from public/favicon.svg. Run once after changing the logo.
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { readFileSync } from 'node:fs';
const svg = readFileSync('public/favicon.svg', 'utf8');
const browser = await chromium.launch();
const page = await browser.newPage();
const shot = async (size, file, maskable = false) => {
  await page.setViewportSize({ width: size, height: size });
  const inner = maskable ? svg.replace('rx="16"', 'rx="0"').replace('<svg ', '<svg style="width:100%;height:100%" ') : svg.replace('<svg ', '<svg style="width:100%;height:100%" ');
  await page.setContent(`<html><body style="margin:0;background:${maskable ? '#0F5E57' : 'transparent'}">${maskable ? `<div style="padding:${size * 0.12}px;box-sizing:border-box;width:${size}px;height:${size}px">${inner}</div>` : inner}</body></html>`);
  await page.screenshot({ path: file, omitBackground: !maskable });
};
await shot(192, 'public/icons/icon-192.png');
await shot(512, 'public/icons/icon-512.png');
await shot(512, 'public/icons/icon-maskable-512.png', true);
await shot(180, 'public/icons/apple-touch-icon.png', true);
await browser.close();
