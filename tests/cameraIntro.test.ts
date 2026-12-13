import { describe, expect, it } from 'vitest';
import { cameraIntroConfig, screenClip, screenToHero, shouldPlayCameraIntro } from '../src/config/cameraIntro';
const visit = { hash: '', width: 1440, reducedMotion: false, saveData: false, completed: false };
describe('camera entrance eligibility', () => {
  it('repeats homepage visits by default, with optional session limits and shared-section bypass', () => {
    expect(shouldPlayCameraIntro(visit)).toBe(true);
    expect(shouldPlayCameraIntro({ ...visit, hash: '#home' })).toBe(true);
    for (const hash of ['#work', '#about', '#contact']) expect(shouldPlayCameraIntro({ ...visit, hash })).toBe(false);
    expect(shouldPlayCameraIntro({ ...visit, completed: true })).toBe(true);
    expect(shouldPlayCameraIntro({ ...visit, completed: true }, { ...cameraIntroConfig, playOncePerSession: true })).toBe(false);
  });
  it('bypasses motion/data restrictions and supports disabling mobile or all intros', () => {
    expect(shouldPlayCameraIntro({ ...visit, reducedMotion: true })).toBe(false);
    expect(shouldPlayCameraIntro({ ...visit, saveData: true })).toBe(false);
    expect(shouldPlayCameraIntro({ ...visit, width: 390 }, { ...cameraIntroConfig, enableMobileIntro: false })).toBe(false);
    expect(shouldPlayCameraIntro(visit, { ...cameraIntroConfig, enabled: false })).toBe(false);
  });
});
describe('LCD geometry', () => {
  it('normalizes floating-point noise instead of emitting CSS exponents', () => {
    expect(screenClip({ left: -5e-14, top: 5e-14, width: 390, height: 844 }, { width: 390, height: 844 })).toBe('inset(0px 0px 0px 0px)');
  });
  it.each([{ width: 1440, height: 900 }, { width: 390, height: 844 }, { width: 844, height: 390 }])('projects a cropped hero onto the exact physical screen at $width x $height', viewport => {
    const screen = { left: 80, top: 160, width: 170, height: 95.625 };
    const transform = screenToHero(screen, viewport, viewport.height * .43);
    const [top, right, bottom, left] = screenClip(screen, viewport).match(/[\d.]+/g)!.map(Number);
    expect(left).toBeCloseTo(screen.left);
    expect(top).toBeCloseTo(screen.top);
    expect(viewport.width - left - right).toBeCloseTo(screen.width);
    expect(viewport.height - top - bottom).toBeCloseTo(screen.height);
    expect(transform.x).toBeLessThanOrEqual(screen.left);
    expect(transform.y).toBeLessThanOrEqual(screen.top);
    expect(transform.x + viewport.width * transform.scale).toBeGreaterThanOrEqual(screen.left + screen.width);
    expect(transform.y + viewport.height * transform.scale).toBeGreaterThanOrEqual(screen.top + screen.height);
    expect([top, right, bottom, left].every(value => value >= 0)).toBe(true);
  });
});
