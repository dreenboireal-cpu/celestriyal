# Celestriyal Website

Marketing website and interactive scroll-driven WebGL 3D experience for **Celestriyal**.

## Tech Stack
- **React 18** + **TypeScript** + **Vite 6**
- **Three.js** (custom procedural geometry, Studio HDR environment, physical optical glass `transmission` with Total Internal Reflection edge shader, and scroll-scrubbed camera transition from 3D isometric to 90° top-down brand mark)

## Local Development

```bash
npm install
npm run dev
```

## Production Build & Deployment

```bash
npm run build
```

Builds a static bundle into `dist/` (configured with `base: './'` in `vite.config.ts`) ready for Vercel, Netlify, Cloudflare Pages, GitHub Pages, or any static web server.
