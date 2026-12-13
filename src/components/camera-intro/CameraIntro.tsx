import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { cameraGeometry, cameraIntroConfig as config, screenClip, screenToHero, shouldPlayCameraIntro } from '../../config/cameraIntro';
import CinemaCamera from './CinemaCamera';
import '../../styles/camera-intro.css';

function eligible(ignoreSession = false) {
  try {
    return shouldPlayCameraIntro({
      hash: ignoreSession ? '' : location.hash, width: innerWidth,
      reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
      saveData: !!(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData,
      completed: !ignoreSession && config.playOncePerSession && sessionStorage.getItem(config.sessionKey) === 'done',
    });
  } catch { return false; } // Storage restrictions must never block the portfolio.
}

export default function CameraIntro({ children }: { children: ReactNode }) {
  const [active, setActive] = useState(eligible);
  const hero = useRef<HTMLDivElement>(null);
  const rig = useRef<HTMLDivElement>(null);
  const lcd = useRef<HTMLDivElement>(null);
  const environment = useRef<HTMLDivElement>(null);
  const screenUi = useRef<HTMLDivElement>(null);
  const skip = useRef<HTMLButtonElement>(null);
  const finishRef = useRef<(restoreFocus?: boolean) => void>(() => {});

  useLayoutEffect(() => {
    const replay = () => {
      if (!config.showReplayButton || !eligible(true)) return;
      window.scrollTo({ top: 0, behavior: 'instant' });
      setActive(true);
    };
    window.addEventListener('camera-intro:replay', replay);
    return () => window.removeEventListener('camera-intro:replay', replay);
  }, []);

  useLayoutEffect(() => {
    if (!active || !hero.current || !rig.current || !lcd.current) return;
    const layer = hero.current;
    const foreground = layer.querySelector<HTMLElement>('.hero-foreground');
    const camera = rig.current;
    const savedFocus = document.activeElement as HTMLElement | null;
    const savedOverflow = document.documentElement.style.overflow;
    const savedBodyOverflow = document.body.style.overflow;
    const inertElements = Array.from(document.querySelectorAll<HTMLElement>('.navbar, .skip-link, #introduction, #about, #work, #contact, footer')).map(el => ({ el, inert: el.inert }));
    let timeline: gsap.core.Timeline | undefined;
    let finished = false;
    const unlock = () => {
      document.documentElement.classList.remove('camera-intro-active');
      document.documentElement.style.overflow = savedOverflow;
      document.body.style.overflow = savedBodyOverflow;
      inertElements.forEach(({ el, inert }) => { el.inert = inert; });
      gsap.set(layer, { clearProps: 'all' });
      if (foreground) gsap.set(foreground, { clearProps: 'all' });
    };
    const finish = (requestedFocus = false) => {
      if (finished) return;
      finished = true;
      const restoreFocus = requestedFocus || document.activeElement === skip.current;
      timeline?.kill();
      const text = layer.querySelectorAll('.hero-copy > *');
      gsap.killTweensOf(text);
      gsap.set(text, { clearProps: 'all' });
      unlock();
      try { if (config.playOncePerSession) sessionStorage.setItem(config.sessionKey, 'done'); } catch { /* No storage needed to finish. */ }
      setActive(false);
      requestAnimationFrame(() => {
        ScrollTrigger.refresh();
        if (restoreFocus) {
          const target = savedFocus && savedFocus !== document.body && savedFocus.isConnected ? savedFocus : layer.querySelector<HTMLElement>('h1');
          target?.focus({ preventScroll: true });
        }
      });
    };
    finishRef.current = finish;
    const onHash = () => { finish(); requestAnimationFrame(() => document.getElementById(location.hash.slice(1))?.scrollIntoView()); };
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const onMotion = () => { if (config.respectReducedMotion && motion.matches) finish(); };
    // Resizing/orientation changes safely complete instead of using stale LCD geometry.
    const initialSize = { width: innerWidth, height: window.visualViewport?.height || innerHeight };
    const onResize = () => {
      if (Math.abs(innerWidth - initialSize.width) > 1 || Math.abs((window.visualViewport?.height || innerHeight) - initialSize.height) > 1) finish();
    };
    const timeout = window.setTimeout(finish, Math.max(1, config.duration) * 1000 + 1800);
    try {
      document.documentElement.classList.add('camera-intro-active');
      document.documentElement.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';
      inertElements.forEach(({ el }) => { el.inert = true; });
      const viewport = { width: innerWidth, height: window.visualViewport?.height || innerHeight };
      const screen = lcd.current.getBoundingClientRect();
      const headline = layer.querySelector('h1')?.getBoundingClientRect();
      if (!screen.width || !screen.height) throw new Error('Camera LCD has no bounds');
      const initial = screenToHero(screen, viewport, headline ? headline.top + headline.height / 2 : viewport.height / 2);
      // The outer mask follows the physical LCD exactly. The existing video
      // stays viewport-sized behind it, while the same foreground moves inward.
      // This avoids black gutters or a stretched monitor on portrait devices.
      const cameraScale = Math.max(viewport.width / screen.width, viewport.height / screen.height);
      const expandedScreen = { left: (viewport.width - screen.width * cameraScale) / 2, top: (viewport.height - screen.height * cameraScale) / 2, width: screen.width * cameraScale, height: screen.height * cameraScale };
      gsap.set(layer, { clipPath: screenClip(screen, viewport), visibility: 'visible', opacity: 0 });
      if (foreground) gsap.set(foreground, { x: initial.x, y: initial.y, scale: initial.scale, transformOrigin: '0 0' });
      gsap.set(screenUi.current, { left: screen.left, top: screen.top, width: screen.width, height: screen.height });
      const cameraRect = camera.getBoundingClientRect();
      const originX = screen.left + screen.width / 2 - cameraRect.left;
      const originY = screen.top + screen.height / 2 - cameraRect.top;
      gsap.set(camera, { transformOrigin: `${originX}px ${originY}px` });
      timeline = gsap.timeline({ id: 'camera-intro', defaults: { ease: 'power3.inOut' }, onComplete: finish });
      // Timings are normalized so duration is controlled in one configuration file.
      const d = Math.max(1, config.duration);
      timeline.to(camera, { opacity: 1, duration: d * .2, ease: 'power2.out' }, 0)
        .to(layer, { opacity: 1, duration: d * .17 }, d * .2)
        .to(screenUi.current, { opacity: 1, duration: d * .08 }, d * .25)
        .to(screenUi.current, { opacity: 0, duration: d * .08 }, d * .38)
        .to('.camera-entry-caption', { opacity: 0, duration: d * .12 }, d * .35)
        .to(layer, { clipPath: screenClip(expandedScreen, viewport), duration: d * .57 }, d * .38)
        .to(foreground, { x: 0, y: 0, scale: 1, duration: d * .57 }, d * .38)
        .to(camera, { scale: cameraScale, x: viewport.width / 2 - (screen.left + screen.width / 2), y: viewport.height / 2 - (screen.top + screen.height / 2), duration: d * .57 }, d * .38)
        .to(camera, { opacity: 0, duration: d * .12 }, d * .83)
        .to(environment.current, { opacity: 0, duration: d * .12 }, d * .88);
    } catch { finish(); }
    window.addEventListener('resize', onResize);
    window.visualViewport?.addEventListener('resize', onResize);
    window.addEventListener('hashchange', onHash);
    motion.addEventListener('change', onMotion);
    return () => {
      finishRef.current = () => {};
      timeline?.kill();
      clearTimeout(timeout);
      window.removeEventListener('resize', onResize);
      window.visualViewport?.removeEventListener('resize', onResize);
      window.removeEventListener('hashchange', onHash);
      motion.removeEventListener('change', onMotion);
      unlock();
    };
  }, [active]);

  const screen = cameraGeometry.screen;
  return <div className={`camera-entry ${active ? 'is-introducing' : ''}`} data-intro-state={active ? 'playing' : 'complete'}>
    {active && <><div ref={environment} className="camera-environment" aria-hidden="true"><div className="camera-studio-light"/><div className="camera-floor"/><div className="camera-entry-caption"><span>SARABJEET SINGH</span><p>A different way to see.</p><small>STEP INSIDE THE FRAME</small></div></div><div ref={rig} className="camera-rig" aria-hidden="true"><CinemaCamera/><div ref={lcd} className="camera-lcd-target" style={{ left: `${screen.x / cameraGeometry.width * 100}%`, top: `${screen.y / cameraGeometry.height * 100}%`, width: `${screen.width / cameraGeometry.width * 100}%`, height: `${screen.height / cameraGeometry.height * 100}%` }}/></div></>}
    <div ref={hero} className="camera-hero-window" inert={active}>{children}</div>
    {active && <><div ref={screenUi} className="camera-screen-ui" aria-hidden="true"><div className="camera-screen-top"><span>{config.showRecordingIndicator && <><i/> REC</>}</span><span>24 FPS <b className="camera-battery"/></span></div><div className="camera-safe-guide"/><div className="camera-screen-bottom"><span>180° &nbsp; EI 800</span><span>4K · S35</span></div></div>{config.showSkipButton && <button ref={skip} className="camera-skip" onClick={() => finishRef.current(true)}>SKIP INTRO <span aria-hidden="true">/</span></button>}</>}
  </div>;
}
