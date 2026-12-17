/**
 * The laptop side of the README screenshots: opens the page the phone serves in a real browser and
 * moves files with it. Usage: node scripts/laptop.mjs "<pairing url>" <local port> <files folder> <output folder>
 * It waits for <output>/shared before the last part, so the phone can share something back first.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright-core';

const [url, port, files, out] = process.argv.slice(2);
const key = /#k=([A-Za-z0-9_-]+)/.exec(url)?.[1];
if (!key) throw new Error('no key in the pairing code');
const phone = (name) => writeFileSync(`${out}/${name}.png`, execFileSync('adb', ['exec-out', 'screencap', '-p'], { maxBuffer: 64 * 1024 * 1024 }));

const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage({ viewport: { width: 1100, height: 860 }, deviceScaleFactor: 2, colorScheme: 'dark' });

// Without a key the page shows the code the phone scans.
await page.goto(`http://127.0.0.1:${port}/`);
await page.waitForSelector('#link-qr svg');
await page.screenshot({ path: `${out}/laptop-link.png` });

// The emulator has no camera to scan that code, so continue with the key from the phone's own code.
await page.goto('about:blank');
await page.goto(`http://127.0.0.1:${port}/#k=${key}`);
await page.waitForSelector('#drop', { state: 'visible', timeout: 60_000 });

const send = async (name) => {
  await page.setInputFiles('#pick', `${files}/${name}`);
  await page.waitForFunction((n) => [...document.querySelectorAll('#send-list .row')].some((r) => r.dataset.state === 'done' && r.textContent.includes(n)), name, { timeout: 180_000 });
};
await send('Flat agreement.pdf');
await send('Project report.docx');
await send('Family photos.zip');
await page.fill('#text', 'Meeting moved to 4:30. The new agenda is in the project folder.');
await page.click('#text-send');
await page.waitForTimeout(2500);
writeFileSync(`${out}/sent`, '');
for (let i = 0; i < 120 && !existsSync(`${out}/shared`); i++) await page.waitForTimeout(1000);
await page.waitForTimeout(2500);

// A bigger file, caught on both screens while it is moving.
await page.setInputFiles('#pick', `${files}/Wedding video.mp4`);
await page.waitForFunction(() => parseFloat(document.querySelector('#send-list .row .bar').style.width) >= 35, null, { timeout: 180_000 });
await page.evaluate(() => window.scrollTo(0, 0));
await page.screenshot({ path: `${out}/laptop.png` });
phone('receiving');
await page.waitForFunction(() => document.querySelector('#send-list .row').dataset.state === 'done', null, { timeout: 300_000 });
await page.waitForTimeout(1500);
phone('received');
await browser.close();
