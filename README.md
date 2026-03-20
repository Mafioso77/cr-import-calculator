# 🇨🇷 CR Import Calculator

**Full landed-cost calculator for importing a vehicle from Florida to Costa Rica.**

Features:
- Calculates FL sales tax, shipping, insurance, customs, storage, marchamo, repairs, and CR import tax
- Interactive donut chart, bar chart, and stacked cost visualization
- English / Español toggle that also converts all prices to Costa Rican Colones (₡)
- Responsive layout — works on desktop and mobile

---

## Quick Start (Local)

```bash
npm install
npm run dev
```

Opens at `http://localhost:5173`

---

## Deploy to Vercel (Recommended — Free)

1. Push this folder to a GitHub repo
2. Go to [vercel.com](https://vercel.com) and sign in with GitHub
3. Click **"Add New Project"** → select your repo
4. Vercel auto-detects Vite — just click **Deploy**
5. Done! You get a URL like `cr-calculator.vercel.app`

### Or deploy via Vercel CLI:
```bash
npm i -g vercel
vercel
```

---

## Deploy to Netlify (Also Free)

1. Run `npm run build` — this creates a `dist/` folder
2. Go to [app.netlify.com](https://app.netlify.com)
3. Drag and drop the `dist/` folder onto the page
4. Done — instant URL

---

## Deploy to GitHub Pages

```bash
# In vite.config.js, add: base: '/your-repo-name/'
npm run build
# Push the dist/ folder to the gh-pages branch
```

---

## Tech Stack

- **Vite** — fast build tool
- **React 18** — UI framework
- **No external UI libraries** — pure React + inline styles

## Exchange Rate

Currently hardcoded at **$1 = ₡468** (March 2026 mid-market rate). Update the `EXCHANGE_RATE` constant in `src/App.jsx` to adjust.
