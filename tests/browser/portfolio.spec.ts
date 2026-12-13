import { test, expect } from '@playwright/test';
// Portfolio regression checks start after the separately tested entrance.
test.beforeEach(async ({ page, browserName }) => {
  await page.route('**/src/config/cameraIntro.ts', async route => {
    const response = await route.fetch();
    await route.fulfill({ response, body: (await response.text()).replace(/enabled:\s*true/, 'enabled: false') });
  });
  if (browserName !== 'chromium') await page.route('**/videos/*.mp4', route => route.abort());
});
test('gallery, missing-media fallback and navigation', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('h1')).toContainText('SARABJEET');
  await expect(page.locator('.project-card')).toHaveCount(6);
  await page.getByRole('button', { name: 'SHOW MORE' }).click();
  await expect(page.locator('.project-card')).toHaveCount(12);
  await expect(page.getByRole('button', { name: 'SHOW MORE' })).toHaveCount(0);
  await expect(page.locator('.project-card').nth(6)).toBeFocused();
  await expect(page.locator('video')).toHaveCount(0);
  await expect(page.locator('.expertise')).toHaveCount(0);
  await expect(page.locator('#work h2')).toHaveText('WORK');
  await expect(page.locator('#contact a[href="mailto:sarabjeet2282@gmail.com"]')).toBeVisible();
  await expect(page.locator('#contact a[href="tel:+917696465005"]')).toBeVisible();
  await expect(page.getByRole('link', { name: 'WhatsApp', exact: true })).toHaveAttribute('href', 'https://wa.me/917696465005');
  await expect(page.locator('#contact .contact-links a svg')).toHaveCount(5);
  for (const link of await page.locator('#contact .contact-links a').all()) { await expect(link).toHaveText(''); await expect(link).toHaveAttribute('aria-label', /.+/); }
  for (const card of await page.locator('.project-card').all()) { await expect(card).toHaveAttribute('target', '_blank'); await expect(card).toHaveAttribute('rel', 'noopener noreferrer'); }
  await page.getByRole('link', { name: 'EXPLORE MY WORK' }).click();
  await expect(page).toHaveURL(/#work$/);
});
test('responsive widths, grid and mobile navigation', async ({ page }) => {
  test.setTimeout(60000);
  for (const width of [320,360,375,390,430,768,1024,1280,1366,1440,1920,2560]) {
    await page.setViewportSize({ width, height: 900 }); await page.goto('/');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    const columns = await page.locator('.project-grid').evaluate(el => getComputedStyle(el).gridTemplateColumns.split(' ').length);
    expect(columns).toBe(width < 768 ? 1 : width <= 1100 ? 2 : 3);
  }
  await page.setViewportSize({ width: 375, height: 812 });
  await page.getByRole('button', { name: 'Open navigation' }).click();
  await page.getByRole('navigation').getByRole('link', { name: 'About' }).click();
  await expect(page.getByRole('button', { name: 'Open navigation' })).toHaveAttribute('aria-expanded','false');
});
test('thumbnail errors produce a styled fallback', async ({ page }) => {
  await page.route('https://i.ytimg.com/**', route => route.abort());
  await page.route('**/images/projects/**', route => route.abort());
  await page.goto('/'); await page.locator('#work').scrollIntoViewIfNeeded();
  await page.getByRole('button', { name: 'SHOW MORE' }).click();
  await expect(page.locator('.thumbnail-fallback')).toHaveCount(12);
});
test('video attributes, blocked autoplay and reduced motion', async ({ page }) => {
  await page.route('**/src/data/profile.ts', async route => {
    const response = await route.fetch();
    const text = (await response.text()).replace(/heroVideo: ["'][^"']*["']/, 'heroVideo: "videos/test.mp4"');
    await route.fulfill({ response, body: text });
  });
  // Keep the media request pending so a fake/invalid MP4 cannot emit native errors.
  await page.route('**/videos/test.mp4', () => {});
  await page.addInitScript(() => {
    document.addEventListener('error', event => { if (event.target instanceof HTMLVideoElement) event.stopImmediatePropagation(); }, true);
    HTMLMediaElement.prototype.load = function () {};
    HTMLMediaElement.prototype.play = function () {
      if (!(window as Window & { allowVideoPlay?: boolean }).allowVideoPlay) return Promise.reject(new DOMException('Autoplay blocked', 'NotAllowedError'));
      this.dispatchEvent(new Event('play')); return Promise.resolve();
    };
    HTMLMediaElement.prototype.pause = function () { this.dispatchEvent(new Event('pause')); };
  });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const video = page.locator('.hero-video');
  // Playback methods are mocked; real codec checks need the owner's footage.
  await expect(video).toHaveCount(1);
  expect(await video.evaluate(el => { const v = el as HTMLVideoElement; return v.muted && v.loop && v.hasAttribute('playsinline') && v.autoplay && !v.controls; })).toBe(true);
  await expect(page.locator('.video-control')).toHaveCount(0);
  await expect(page.locator('.hero-poster')).toBeVisible();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(page.locator('video')).toHaveCount(0);
});
