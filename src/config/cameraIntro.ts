export const cameraIntroConfig = {
  enabled: true,
  duration: 4,
  playOncePerSession: false,
  skipOnDeepLink: true,
  showSkipButton: true,
  showReplayButton: false,
  showRecordingIndicator: true,
  enableMobileIntro: true,
  respectReducedMotion: true,
  respectDataSaver: true,
  sessionKey: 'sarabjeet.camera-intro.v1',
  // Optional locally stored rear-camera image, aligned to the geometry below.
  // Leave empty to use the detailed procedural SVG. A failed image uses the SVG.
  cameraImagePath: '',
};

export const cameraGeometry = {
  width: 1000, height: 660,
  screen: { x: 180, y: 270, width: 460, height: 258.75 },
};

export function shouldPlayCameraIntro(options: {
  hash: string; width: number; reducedMotion: boolean; saveData: boolean; completed: boolean;
}, config = cameraIntroConfig) {
  return config.enabled
    && !(config.skipOnDeepLink && options.hash && options.hash !== '#home')
    && !(!config.enableMobileIntro && options.width < 768)
    && !(config.respectReducedMotion && options.reducedMotion)
    && !(config.respectDataSaver && options.saveData)
    && !(config.playOncePerSession && options.completed);
}

/** Map the same full-viewport hero into the measured LCD without stretching it. */
export function screenToHero(screen: { left: number; top: number; width: number; height: number }, viewport: { width: number; height: number }, headlineY: number) {
  const scale = Math.max(screen.width / viewport.width, screen.height / viewport.height);
  const x = screen.left + (screen.width - viewport.width * scale) / 2;
  // Keep the real title in view on portrait devices; reveal the rest during zoom.
  const preferredY = screen.top + screen.height / 2 - headlineY * scale;
  const y = Math.min(screen.top, Math.max(screen.top + screen.height - viewport.height * scale, preferredY));
  return { x, y, scale };
}

export function screenClip(screen: { left: number; top: number; width: number; height: number }, viewport: { width: number; height: number }) {
  // Avoid near-zero scientific notation in CSS strings: browser geometry can
  // differ by 1e-13px, which otherwise disrupts string interpolation in GSAP.
  const px = (value: number) => Math.abs(value) < .0001 ? 0 : Number(value.toFixed(4));
  return `inset(${px(screen.top)}px ${px(viewport.width - screen.left - screen.width)}px ${px(viewport.height - screen.top - screen.height)}px ${px(screen.left)}px)`;
}
