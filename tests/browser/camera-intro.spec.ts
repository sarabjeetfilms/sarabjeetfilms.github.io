import { test, expect } from '@playwright/test';
test.setTimeout(45000);
// Keep cross-engine UI checks independent of each Windows engine's H.264 decoder.
// Native video continuity is measured separately in Chromium below.
test.beforeEach(async ({ page, browserName }) => {
  if (browserName !== 'chromium') await page.route('**/videos/*.mp4', route => route.abort());
});

test('first visit enters the same hero video, then reload plays the intro again', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Native H.264 continuity is verified with Chromium on this Windows host.');
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.camera-entry')).toHaveAttribute('data-intro-state', 'playing');
  await expect(page.getByRole('button', { name: 'SKIP INTRO' })).toBeVisible();
  const video = await page.locator('.hero-video').elementHandle();
  expect(video).not.toBeNull();
  await page.waitForFunction(() => { const v = document.querySelector<HTMLVideoElement>('.hero-video'); return v && !v.paused && v.currentTime > .1; });
  const before = await video!.evaluate(v => (v as HTMLVideoElement).currentTime);
  await expect(page.locator('.camera-entry')).toHaveAttribute('data-intro-state', 'complete', { timeout: 8000 });
  expect(await video!.evaluate(v => v.isConnected && v === document.querySelector('.hero-video'))).toBe(true);
  expect(await video!.evaluate(v => (v as HTMLVideoElement).currentTime)).toBeGreaterThan(before);
  await expect(page.locator('.hero-video')).toHaveCount(1);
  expect(await page.evaluate(() => document.documentElement.style.overflow)).not.toBe('hidden');
  await expect(page.getByRole('navigation')).toBeVisible();
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(page.locator('.camera-entry')).toHaveAttribute('data-intro-state', 'playing');
  await page.getByRole('button', { name: 'SKIP INTRO' }).click();
  await expect(page.locator('.camera-entry')).toHaveAttribute('data-intro-state', 'complete');
});

test('camera takeover completes with blocked media and refresh plays it again', async ({ page }) => {
  await page.route('**/videos/*.mp4', route => route.abort());
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.camera-entry')).toHaveAttribute('data-intro-state', 'playing');
  await expect(page.locator('.camera-entry')).toHaveAttribute('data-intro-state', 'complete', { timeout: 8000 });
  await expect(page.locator('.hero-poster')).toBeVisible();
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(page.locator('.camera-entry')).toHaveAttribute('data-intro-state', 'playing');
  await page.getByRole('button', { name: 'SKIP INTRO' }).click();
});

test('keyboard skip immediately unlocks the existing page and restores focus', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'SKIP INTRO' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('.camera-entry')).toHaveAttribute('data-intro-state', 'complete', { timeout: 8000 });
  await expect(page.locator('h1')).toBeFocused();
  expect(await page.evaluate(() => document.querySelectorAll('[inert]').length)).toBe(0);
  await page.getByRole('link', { name: 'EXPLORE MY WORK' }).click();
  await expect(page).toHaveURL(/#work$/);
  await expect(page.locator('.project-card')).toHaveCount(6);
});

test('shared sections and reduced motion bypass the entrance', async ({ page }) => {
  for (const hash of ['#contact', '#work', '#about']) {
    await page.goto(`/${hash}`);
    await expect(page.locator('.camera-rig')).toHaveCount(0);
    await expect(page.locator(hash)).toBeInViewport();
  }
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('.camera-entry')).toHaveAttribute('data-intro-state', 'complete', { timeout: 8000 });
  await expect(page.locator('.camera-rig')).toHaveCount(0);
});

test('resizing and orientation changes safely finish the animation', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.camera-entry')).toHaveAttribute('data-intro-state', 'playing');
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator('.camera-entry')).toHaveAttribute('data-intro-state', 'complete', { timeout: 8000 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(await page.evaluate(() => document.querySelector('#contact')?.hasAttribute('inert'))).toBe(false);
});

test('intro initialization errors do not strand the portfolio', async ({ page }) => {
  await page.route('**/src/components/camera-intro/CameraIntro.tsx', async route => {
    const response = await route.fetch();
    const body = (await response.text()).replace('timeline = gsap.timeline(', 'timeline = (() => { throw new Error("Simulated animation failure"); })(');
    await route.fulfill({ response, body });
  });
  await page.goto('/');
  await expect(page.locator('.camera-entry')).toHaveAttribute('data-intro-state', 'complete', { timeout: 8000 });
  expect(await page.evaluate(() => document.documentElement.style.overflow)).not.toBe('hidden');
  await expect(page.getByRole('navigation')).toBeVisible();
});

test('unavailable camera images fall back to the procedural artwork', async ({ page }) => {
  await page.route('**/src/config/cameraIntro.ts', async route => {
    const response = await route.fetch();
    const body = (await response.text()).replace(/cameraImagePath:\s*["'][^"']*["']/, 'cameraImagePath: "camera/unavailable.webp"');
    await route.fulfill({ response, body });
  });
  await page.route('**/camera/unavailable.webp', route => route.abort());
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('svg.cinema-camera')).toBeVisible();
  await page.getByRole('button', { name: 'SKIP INTRO' }).click();
  await expect(page.locator('.camera-entry')).toHaveAttribute('data-intro-state', 'complete', { timeout: 8000 });
});

test('camera and LCD stay aligned across requested viewports', async ({ page }) => {
  test.setTimeout(90000);
  await page.route('**/videos/*.mp4', route => route.abort());
  await page.goto('/#work', { waitUntil: 'domcontentloaded' });
  for (const width of [320, 375, 390, 430, 768, 1024, 1366, 1440, 1920]) {
    await page.setViewportSize({ width, height: width < 768 ? 844 : 900 });
    await page.evaluate(() => sessionStorage.removeItem('sarabjeet.camera-intro.v1'));
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await page.locator('.camera-lcd-target').waitFor({ state: 'attached' });
    const result = await page.evaluate(async () => {
      const url = performance.getEntriesByType('resource').map(entry => entry.name).find(name => /\/gsap\.js\?/.test(name));
      if (!url) throw new Error('GSAP resource missing');
      const { default: gsap } = await import(/* @vite-ignore */ url);
      gsap.getById('camera-intro').pause().time(1.45);
      const rect = document.querySelector('.camera-lcd-target')!.getBoundingClientRect();
      const camera = document.querySelector('.camera-rig')!.getBoundingClientRect();
      const initialFits = rect.left >= 0 && rect.top >= 0 && rect.right <= innerWidth && rect.bottom <= innerHeight && camera.left >= -1 && camera.right <= innerWidth + 1;
      gsap.getById('camera-intro').time(2.6);
      const zoom = document.querySelector('.camera-lcd-target')!.getBoundingClientRect();
      const insets = getComputedStyle(document.querySelector('.camera-hero-window')!).clipPath.match(/-?[\d.]+/g)!.map(Number);
      return { initialFits, aspect: rect.width / rect.height, error: Math.max(Math.abs(insets[0] - zoom.top), Math.abs(insets[3] - zoom.left)), overflow: document.documentElement.scrollWidth > innerWidth };
    });
    expect(result.initialFits).toBe(true);
    expect(result.aspect).toBeCloseTo(16 / 9, 1);
    expect(result.error).toBeLessThan(2);
    expect(result.overflow).toBe(false);
    await page.getByRole('button', { name: 'SKIP INTRO' }).focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('.camera-entry')).toHaveAttribute('data-intro-state', 'complete');
  }
});

test('unavailable session storage and WebGL still leave a usable portfolio', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'sessionStorage', { get() { throw new Error('Storage disabled'); } });
    Object.defineProperty(window, 'WebGLRenderingContext', { value: undefined });
  });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.camera-entry')).toHaveAttribute('data-intro-state', 'playing');
  await page.getByRole('button', { name: 'SKIP INTRO' }).click();
  await expect(page.getByRole('navigation')).toBeVisible();
  await page.getByRole('link', { name: 'EXPLORE MY WORK' }).click();
  await expect(page).toHaveURL(/#work$/);
});
