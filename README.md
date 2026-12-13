# Sarabjeet Singh — Cinematographer & Director

Local camera entrance enhancement: see [CAMERA_INTRO_REVIEW.md](CAMERA_INTRO_REVIEW.md) for configuration, implementation trade-offs, test coverage and screenshots. The owner has approved publishing this camera-screen version to the existing GitHub Pages site. Start `npm.cmd run dev` to review it locally; the entrance plays on every homepage refresh.

A static cinematic portfolio built with React, Vite, TypeScript, Tailwind CSS, GSAP, Lucide React and native HTML5 video. Dark editorial design, responsive twelve-film gallery, accessible navigation and a GitHub Pages workflow. No backend, API key or paid service is required.

## Run locally

Use Node.js 24 LTS or later with npm. In PowerShell use `npm.cmd` if execution policy blocks `npm.ps1`.

```powershell
cd "C:\Users\Manikanta\Downloads\sarabjeet Portofolios"
npm.cmd install
npm.cmd run dev
```

Open the URL Vite prints (normally http://127.0.0.1:5173).

```powershell
npm.cmd run typecheck
npm.cmd run lint
npm.cmd test
npm.cmd run build
npm.cmd run preview
```

`dist/` is the static production output. `npm ci` installs the exact committed lockfile dependencies on subsequent installs.

## Structure

```text
public/                 favicon, robots.txt; videos/ and images/ for supplied media
src/components/         navigation, resilient hero video and project cards
src/data/profile.ts     editable owner information and media
src/data/projects.ts    twelve verified public video titles and YouTube destinations
src/utils/media.ts      repository-safe asset URLs, contacts and thumbnail helpers
src/styles/index.css    responsive design, Tailwind import and motion preferences
src/App.tsx             single-page sections in requested order
scripts/                media preparation with bundled FFmpeg and public title retrieval
tests/                  utility tests and Playwright browser checks
.github/workflows/      GitHub Pages build and deployment
```

## Supply hero footage

The supplied `willy2_1.mp4` is configured as `public/videos/hero.mp4`: 12.88 seconds, 1920 x 1080, approximately 15.8 MB. The original 57.4 MB source is preserved. The optimized copy uses H.264, contains no audio, and has a new WebP poster. It starts muted and loops automatically wherever browser policy permits. If footage is removed from configuration, the abstract fallback remains available.

From the project root:

```powershell
npm.cmd run prepare-media -- "C:\path\to\original-video.mp4"
npm.cmd run prepare-media -- "C:\path\to\portrait-video.mp4" --mobile
```

The script preserves the original, writes to `public/videos/hero.mp4` or `hero-mobile.mp4`, and updates `src/data/profile.ts`. If bundled FFmpeg is available it encodes H.264/yuv420p, removes audio, enables fast-start and extracts a WebP desktop poster. Without FFmpeg it checks the MP4 container before copying; codec compatibility then needs manual verification. Non-MP4 input requires FFmpeg. Files at or above 100 MiB are rejected for GitHub compatibility. Aim for a 10–20 second 5–10 MB desktop clip and 2–5 MB mobile clip. Inspect quality and size after conversion; shorten or increase CRF if needed.

Manual configuration is also supported:

```typescript
heroVideo: 'videos/hero.mp4',
mobileHeroVideo: 'videos/hero-mobile.mp4',
heroPoster: 'images/hero-poster.webp',
```

Paths are relative to `public/`, never absolute Windows paths. Keep fields empty for unavailable assets. A single source is chosen on mount to avoid downloading both mobile and desktop video. Resizing does not restart it. Adjust `videoPosition` and `mobileVideoPosition` to control cropping. Video always starts muted, loops, uses playsInline and has no visible playback controls, as requested. Rejected autoplay retains the poster fallback. Reduced-motion or data-saver preferences prevent initial video loading; changing to reduced motion pauses a running video.

Optional manual compression:

```powershell
ffmpeg -i "C:\path\original.mov" -vf "scale=1920:-2" -c:v libx264 -preset slow -crf 23 -pix_fmt yuv420p -an -movflags +faststart public/videos/hero.mp4
```

## Owner content

Edit `src/data/profile.ts`. The supplied biography is **draft copy awaiting owner approval**. The expertise section has been removed. No experience claims, credits, awards or clients have been added.

For a portrait, copy an optimized WebP/AVIF into `public/images/` and set `profileImage: 'images/profile.webp'`. With no portrait, About uses a lens illustration and typography.

Enter real email, phone, WhatsApp (international digits), HTTPS Instagram/YouTube/Vimeo URLs and location in `profile.contact`. Invalid/empty contact values are omitted. No form or non-functional contact button is rendered. HTTPS social links open in a new tab. Email and phone use mailto/tel. The footer uses the same configuration.

## Films

Edit the typed array in `src/data/projects.ts` to add/remove/reorder films without touching the gallery. Titles were retrieved using public YouTube oEmbed; no roles, descriptions or credits were inferred. To refresh public titles:

```powershell
npm.cmd run fetch-titles
```

This regenerates the twelve configured projects and replaces custom edits; preserve your edits first. Failed requests use neutral Project NN titles. It also saves available actual YouTube thumbnails to `public/images/projects/` for reliable static hosting. Cards try their configured local thumbnail first, then dynamic YouTube maxres → sd → hq fallbacks; 120px placeholders also trigger fallback. If all fail, a styled number/play fallback appears. Entire cards are single accessible external links. No YouTube iframe or project autoplay is used.

## GitHub Pages

Deployment to https://github.com/sarabjeetfilms/sarabjeetfilms.github.io has been authorized by the owner. The configured Pages URL is https://sarabjeetfilms.github.io/. Deployment status is available in the repository Actions tab. Setup steps:

1. Create a public GitHub repository.
2. Push the project source code.
3. Open repository Settings.
4. Navigate to Pages.
5. Under Build and deployment, select GitHub Actions.
6. Run or wait for the deployment workflow.
7. Open the generated website URL.

Commands below are for the owner to run after choosing an actual repository URL; replace the uppercase placeholders:

```powershell
git init
git add .
git commit -m "Build cinematic portfolio"
git branch -M main
git remote add origin https://github.com/sarabjeetfilms/sarabjeetfilms.github.io.git
git push -u origin main
```

The workflow uses Node 24, `npm ci`, TypeScript, ESLint, unit tests, a Vite production build and the official Pages configure/upload/deploy actions. Permissions: contents read, pages write, id-token write. The deployment environment is `github-pages`; deployments are serialized. Repository name determines the Vite base automatically; account `.github.io` repositories use `/`. All local public media uses `import.meta.env.BASE_URL`. Section anchors need no server routing.

To test a repository base locally in PowerShell:

```powershell
$env:VITE_BASE_PATH='/REPOSITORY-NAME/'
npm.cmd run build
npm.cmd run preview
# Open http://127.0.0.1:4173/REPOSITORY-NAME/
Remove-Item Env:VITE_BASE_PATH
```

To update after deployment:

```powershell
npm.cmd run typecheck
npm.cmd run lint
npm.cmd test
npm.cmd run build
git add .
git commit -m "Update portfolio content"
git push
```

## Browser QA

```powershell
npx.cmd playwright install chromium firefox webkit
npm.cmd run test:browser
```

Browser checks cover all 12 requested widths, responsive columns, mobile menu, gallery links, missing video and thumbnail-error fallbacks. These are browser emulations, not real-device tests. Actual footage playback/quality, codec compatibility and autoplay on real mobile devices must be checked once supplied. Fonts are self-hosted in the build and do not need Google Fonts connectivity.

## Troubleshooting

- PowerShell script-signing error: use `npm.cmd` / `npx.cmd`.
- Broken deployed media: use public-relative paths without `public/`, and check exact filename capitalization.
- Video absent: verify the configuration and file, codec, motion/data-saving settings and browser autoplay policy. Reduced motion intentionally retains the poster/abstract fallback.
- Video too large: use FFmpeg, shorten the clip, lower resolution or raise CRF. Never commit files above GitHub's limit.
- Titles/thumbnails unavailable: retry on a network that can reach YouTube. Neutral labels and styled thumbnails remain usable.
- Pages 404: ensure Pages source is GitHub Actions, the workflow succeeded, and the URL includes the repository path.
- Portrait/contact details absent: these stay hidden until valid configuration is supplied.

See `VALIDATION.md` for checks actually performed and remaining limitations.

## About video and contact icons

The About section uses the supplied VN20261211_155102.mp4 as a 1280 x 720 silent loop, with a poster fallback. Playback pauses outside the viewport; reduced motion or data saving shows the poster. Original source is preserved. To replace it:

```powershell
npm.cmd run prepare-media -- "C:\path\to\about-video.mp4" --about
```

The script updates `aboutVideo` and `aboutPoster` in `src/data/profile.ts`. Contact uses accessible icon links for email, phone, WhatsApp, Instagram and YouTube. WhatsApp points to the configured phone number, +917696465005. Link destinations remain centralized in profile configuration.

The Work gallery initially shows six films. SHOW MORE reveals the next six in the configured order; the button disappears when all projects are visible.

The camera introduction now plays on every homepage refresh (`playOncePerSession: false`). Shared section links, reduced-motion and data-saving preferences still bypass it.
