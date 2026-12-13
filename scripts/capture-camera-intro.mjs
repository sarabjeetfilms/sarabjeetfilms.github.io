import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
const directory = 'artifacts/camera-intro';
await mkdir(directory, { recursive: true });
const browser = await chromium.launch();
try {
  for (const [name, viewport] of [['desktop', { width: 1440, height: 900 }], ['mobile', { width: 390, height: 844 }]]) {
    const context = await browser.newContext({ viewport });
    const page = await context.newPage();
    await page.goto('http://127.0.0.1:5173/', { waitUntil: 'domcontentloaded' });
    await page.locator('.camera-rig').waitFor();
    const frame = async time => {
      await page.evaluate(async value => {
        const url = performance.getEntriesByType('resource').map(entry => entry.name).find(name => /\/gsap\.js\?/.test(name));
        const { default: gsap } = await import(url);
        gsap.getTweensOf(document.querySelectorAll('.hero-copy > *')).forEach(tween => tween.progress(1));
        gsap.getById('camera-intro').pause().time(value);
      }, time);
    };
    await frame(.65);
    if (name === 'desktop') await page.screenshot({ path: `${directory}/01-camera-reveal.png` });
    await frame(1.45);
    await page.screenshot({ path: `${directory}/${name === 'desktop' ? '02-lcd-portfolio' : '05-mobile-camera'}.png` });
    if (name === 'desktop') { await frame(2.6); await page.screenshot({ path: `${directory}/03-zoom-transition.png` }); }
    await frame(3.999);
    const before = await page.locator('.hero').boundingBox();
    await frame(4);
    await page.locator('.camera-entry[data-intro-state="complete"]').waitFor();
    await page.screenshot({ path: `${directory}/${name === 'desktop' ? '04-desktop-hero' : '06-mobile-hero'}.png` });
    const after = await page.locator('.hero').boundingBox();
    console.log(JSON.stringify({ viewport: name, before, after }));
    console.log(`${name}: entrance and completed hero captured.`);
    await context.close();
  }
} finally { await browser.close(); }
