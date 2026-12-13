Current playback setting: the entrance plays on every homepage refresh. Session storage is read/written only if once-per-session mode is explicitly enabled. Direct section links and reduced-motion/data-saving settings retain their bypass behavior.

# Local camera entrance review

These notes record the original local review. The owner subsequently authorized deploying this camera-screen entrance and brighter gold designation to https://sarabjeetfilms.github.io/. The experimental photo-print/scroll effects were rolled back and are not included. Review screenshots remain ignored local artifacts.

## Experience and implementation

The entrance takes four seconds by default: matte-black camera reveal (0–0.8s), live LCD illumination (0.8–1.5s), camera approach (1.5–3.8s), then environment/body removal and portfolio interaction (3.2–4s). The durations overlap for continuity. The SVG has a machined handle, cage, eyepiece, textured grip, bezel, record key, dial, buttons, vents and screws. It has no manufacturer branding. The recording readout is decorative and does not record anything.

Approach A was selected: original layered SVG/CSS artwork and the already installed GSAP. This provides deterministic LCD coordinates, sharp responsive detail and a small dependency-free camera asset. There is no WebGL dependency, model download, canvas render loop or external asset license. The trade-off is a designed product illustration rather than photographic or physically ray-traced realism; parallax/orbiting around a full 3D model is outside this implementation. A locally supplied camera image can replace the SVG if its LCD coordinates are configured correctly.

`CameraIntro` wraps the existing hero in place. There is exactly one mounted hero video. The actual hero foreground scales from the measured LCD rectangle; its background video remains mounted behind an LCD mask which expands in synchrony with the camera. This reveals more of the existing video as the screen expands, with no separate fake portfolio, iframe, video clone, second application or changed media asset. The camera scales uniformly to cover the viewport; negative mask insets allow its widescreen aperture to extend beyond portrait viewport edges without stretching. Near-zero mask values are normalized to avoid CSS exponent interpolation differences between browsers.

Completion removes temporary inline styles and overlays and restores normal layout, scrolling and interaction. Skipping also finishes remaining hero text reveals and restores focus to the heading. If a real viewport resize/orientation change occurs during playback, the intro safely completes immediately instead of continuing with stale geometry. The same video element remains connected and continues playing.

## Configuration

Edit `src/config/cameraIntro.ts`:

| Setting | Default | Behavior |
| --- | --- | --- |
| `enabled` | `true` | Set false to disable the entrance entirely. |
| `duration` | `4` | Total seconds; clamped to at least one second. |
| `playOncePerSession` | `false` | Every homepage refresh plays the intro. Set true for once-per-tab behavior. |
| `skipOnDeepLink` | `true` | `#about`, `#work`, `#contact` and other fragments bypass the intro. `#home` is eligible. |
| `showSkipButton` | `true` | Keyboard-accessible bottom-right Skip Intro. |
| `showReplayButton` | `false` | Optional footer Replay Intro control; reuses the same video. |
| `showRecordingIndicator` | `true` | Decorative LCD REC indicator. |
| `enableMobileIntro` | `true` | Set false to bypass below 768px. |
| `respectReducedMotion` | `true` | Reduced-motion users receive the existing site immediately. |
| `respectDataSaver` | `true` | Supported save-data preference bypasses the intro. |
| `sessionKey` | `sarabjeet.camera-intro.v1` | Increment to intentionally reset completion for a future version. |
| `cameraImagePath` | empty | Optional public-relative rear camera image. Empty or failed image uses the procedural SVG. |

`cameraGeometry` defines the design coordinate system (1000 × 660) and LCD aperture. A replacement camera image should use this aspect ratio and matching aperture, or these geometry values must be updated. Assets resolve through the existing repository-safe URL helper. A 3D model is not required or included.

To replay while reviewing locally, open a fresh browser tab session or remove only `sarabjeet.camera-intro.v1` from this site's sessionStorage in browser developer tools and refresh. A full Google-indexing or live-site change is unrelated to this local feature.

## Preservation

All twelve films, their order, thumbnails and destinations remain configured as before, including the six original IDs. Six films still show initially; Show More reveals the rest. Existing About video, contact icons, WhatsApp number, navbar/mobile menu, footer, fonts and hero/about media are preserved. Expertise remains removed, as requested in the earlier portfolio update. No expertise content was reintroduced from the generic brief's preservation list.

The Vite base configuration, GitHub Actions workflow, package.json, lockfile, profile/project data and public media were not changed. New dependencies: none. The only existing application component changed is `src/App.tsx`: the entrance wrapper, one foreground group, optional replay control and explicit initial deep-link positioning after React/fonts are ready.

## File inventory

New source and QA files:

- `src/components/camera-intro/CameraIntro.tsx`
- `src/components/camera-intro/CinemaCamera.tsx`
- `src/config/cameraIntro.ts`
- `src/styles/camera-intro.css`
- `tests/cameraIntro.test.ts`
- `tests/browser/camera-intro.spec.ts`
- `scripts/capture-camera-intro.mjs`
- This review document.

Existing files modified:

- `src/App.tsx`
- `tests/browser/portfolio.spec.ts` (marks the intro completed for portfolio regression checks)
- `.gitignore` (keeps local screenshots out of future commits)
- `README.md` (local review instructions)

## Local validation and limits

Final checks: TypeScript, ESLint, all 11 unit tests and the production build pass. The full three-engine browser pass initially recorded 33 passing cases, two intentional native-codec skips and four failures. Fixes addressed fractional mask interpolation and WebKit focus behavior; targeted reruns passed the corrected native Chromium/keyboard/resize/alignment cases (nine passes, two skips), followed by the final WebKit nine-width alignment and gallery rerun (two passes). All 37 distinct applicable browser cases have passing results across these runs; no claim is made that the earlier full run was entirely green. WebKit's paused-timeline geometry inspection uses real keyboard activation because its mouse stability polling timed out during paused animation. Native H.264 continuity remains intentionally skipped for Firefox/WebKit on this Windows host. Tests cover first visit, session reuse, keyboard skip/focus, shared fragments, reduced motion, storage failure, unavailable camera images, simulated animation initialization failure, unavailable WebGL, resize/orientation recovery, blocked media, original gallery/contact/navigation behavior and viewport alignment.

Native muted H.264 continuity is measured in Chromium on this Windows host. Firefox/WebKit UI and fallback tests deliberately block video requests so those results do not imply native codec or real-device autoplay validation. Physical mobile devices were not tested. No specific rendering frame rate is claimed.

Target camera/LCD widths: 320, 375, 390, 430, 768, 1024, 1366, 1440, 1920 pixels. Existing portfolio layout checks additionally include 360, 1280 and 2560 pixels. LCD masking is checked against the measured camera screen at initial and intermediate zoom positions. Desktop/mobile captures measured identical hero x/y/width/height immediately before and after takeover (1440 × 900 and 390 × 844).

The production bundle is approximately 370 kB JavaScript / 126 kB gzip and 25 kB CSS / 7 kB gzip. This adds roughly 14 kB JavaScript / 4 kB gzip over the baseline. Camera artwork is inline SVG, so there is no additional camera download. GSAP's timeline is killed after completion, skip, resize or failure; listeners and temporary inert/overflow state are cleaned up. A watchdog completes the intro after duration + 1.8 seconds if normal completion fails. Session-storage restrictions bypass the entrance entirely.

Optional future improvement: replace the procedural camera with an owner-supplied photographed cutout or licensed model for photographic realism. A 3D approach would add asset preparation, GPU costs and rendering/disposal work.

## Commands and screenshots

Run from the project folder:

```powershell
npm.cmd run dev
```

Open http://127.0.0.1:5173/. To review from a phone on the same Wi-Fi, run `npm.cmd run dev -- --host 0.0.0.0`, then use the Network URL Vite prints.

Validation commands:

```powershell
npm.cmd run typecheck
npm.cmd run lint
npm.cmd test
npm.cmd run build
npx.cmd playwright test --workers=1
```

With the local dev server running on port 5173:

```powershell
node scripts/capture-camera-intro.mjs
```

The capture script seeks the actual GSAP intro timeline for reproducible review frames without replacing the hero or exposing a product debug control. Screenshots are local only, in ignored `artifacts/camera-intro/`:

1. [01-camera-reveal.png](artifacts/camera-intro/01-camera-reveal.png)
2. [02-lcd-portfolio.png](artifacts/camera-intro/02-lcd-portfolio.png)
3. [03-zoom-transition.png](artifacts/camera-intro/03-zoom-transition.png)
4. [04-desktop-hero.png](artifacts/camera-intro/04-desktop-hero.png)
5. [05-mobile-camera.png](artifacts/camera-intro/05-mobile-camera.png)
6. [06-mobile-hero.png](artifacts/camera-intro/06-mobile-hero.png)

No publish or Git mutation commands are part of this update.
