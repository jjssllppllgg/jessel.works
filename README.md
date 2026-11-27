# Jessel Plaga — Beyond Human

Jessel Plaga’s creative portfolio. This standalone export is based on the approved release at source revision `19617c4`. It includes the approved 12-second entrance, the six-second full-portrait scan and circular hover reveal, canvas embers and cursor effects, scroll-linked cinematic transitions, all three Works exhibitions, case studies and demos, and the current Contact layout.

## Run live from Visual Studio Code on Windows

1. Install [Node.js 22.12 or later](https://nodejs.org/) and restart VS Code.
2. Extract the ZIP. In VS Code, use **File → Open Folder** to open the extracted `jessel-plaga-portfolio` folder containing `package.json`.
3. Press **Ctrl+Shift+B** or choose **Terminal → Run Task → Run Jessel Plaga**. The task installs dependencies on the first run, starts Vite, and opens the live page in your browser. Keep the terminal running. Saved source changes update the page automatically.
4. To view the page inside VS Code, open the Command Palette with **Ctrl+Shift+P**, run **Simple Browser: Show**, and enter the **Local** URL Vite prints in the terminal.

You can also double-click `start-nexus.cmd` from the extracted folder. For manual setup, run these commands in the VS Code terminal from the folder containing `package.json`.

```powershell
npm.cmd ci
npm.cmd run dev -- --open
```

On macOS or Linux, use `npm ci` followed by `npm run dev -- --open`. Vite normally starts at `http://localhost:5173/` and prints the actual URL if the port is busy.

### Quick view with Go Live

The ZIP includes a production build in `dist/`. To view it without setting up Node.js first, open the extracted folder in VS Code, right-click **dist/index.html**, and choose **Open with Live Server**. Opening the root `index.html` through Live Server also redirects to the bundled build. Use Vite for live updates as you edit React or TypeScript. Rebuild to refresh the static preview. To replay the entrance on either preview, add `?intro=1` to the page URL.

## Build and preview production

```powershell
npm run build
npm run preview
```

The build type-checks the source and writes the static site to `dist/`. Serve the contents of that folder over HTTP, either at the root of a static site or under a subfolder. The relative base keeps assets and demos portable.

## Publish with GitHub Pages

The GitHub Actions workflow in `.github/workflows/deploy-pages.yml` builds the site and publishes `dist/` whenever changes are pushed to `main`. In the repository settings, open **Pages** and set the deployment source to **GitHub Actions**. The deployed site serves the contents of `dist/` at its root, so the site URL should not include `/dist/`.

## Where to make changes

| File or folder | What to edit |
| --- | --- |
| `index.html`, `src/main.tsx`, `src/style.css` | Metadata, portfolio copy, navigation, layout, and design tokens |
| `src/portrait-sweep.ts`, `src/portrait-sweep.css` | Full-portrait activation and restoration |
| `src/hero-effects.tsx`, `src/hero-effects.css`, `src/hero-particles.tsx` | Hero lighting, particles, portrait mask, and final Contact heading fit |
| `src/cinematic-entrance.tsx`, `src/cinematic-entrance.css` | 12-second entrance, diagnostics, and shared portrait transition |
| `src/cinematic.tsx`, `src/cinematic.css` | Scroll-linked passages into and out of Works |
| `src/exhibition.tsx`, `src/exhibition.css` | Project samples, case studies, gallery transitions, and live demos |
| `src/contact-socials.tsx`, `src/contact-socials.css` | Editable contact destinations and Angular Cybernetic icons |
| `public/assets/` | Portraits, artwork, video clips with audio tracks, fonts, and font licenses |

The project uses React, TypeScript, Vite, Tailwind CSS, GSAP ScrollTrigger, Motion, Canvas 2D, and Web Audio. The lockfile pins dependencies. No environment variables or API credentials are required. The sound toggle enables synthesized cues on user interaction. Film soundtracks are embedded in the MP4s. The Contact form prepares a copyable draft, and the social icons open their configured destinations.

The archive includes the existing media and font families. Portability changes are limited to local fonts, relative asset and demo URLs, development scripts, a bundled static preview for Live Server, and removal of the hosting manifest.
