# Sanzo Wada — Dictionary of Color Combinations Explorer

An interactive web application and modular ES module color library modeled after Sanzo Wada's *Haishoku Sōkan* (配色総鑑, 1933–1934) and *A Dictionary of Color Combinations*.

## Features

1. **Core Library & Book Taxonomy (`SanzoWadaLibrary`)**
   - Reconstructs Sanzo Wada's 6 original swatch chapters (Pinks/Reds, Yellows/Oranges/Browns, Greens, Blues, Violets/Purples, and Neutrals) and groups combinations into Duos, Trios, and Quartets.
   - Computes relative luminance and pairwise WCAG contrast ratios for every plate (WCAG AA ≥ 4.5:1).
   - Fetches the live 159-color / 348-combination archive from `https://sanzo-wada.dmbk.io/assets/colors.json` with a 5-second timeout and an embedded ICC-calibrated offline fallback dataset.

2. **Interactive 1- & 2-Color Explorer**
   - Select a primary swatch to view all matching plates, then pick a second swatch (guided by the "Compatible only" co-occurrence filter) to isolate exact pairings.
   - Filter swatches by chapter or keyword/HEX, filter plates by size (`Duo`, `Trio`, `Quartet`), or toggle `WCAG AA Contrast Only`.
   - Click any swatch strip to copy its HEX code, or click `Inspect` on any plate to view CMYK values and copy ready-to-use `:root` CSS variables.

3. **80 / 10 / 5 / 2.5 / 2.5% Proportional Split Visualizer**
   - Expands 2-, 3-, or 4-color Wada plates into a 5-slot hierarchy (`80%` dominant field, `10%` secondary surface, `5%` structural frame, and dual `2.5%` focal accents).
   - Three display modes: **Proportional Bands**, **Editorial UI**, and **Modular Grid**, plus a **Rotate 80%** control.

## Local Commands

```powershell
npm.cmd run dev              # Start local static server on http://127.0.0.1:4173/
npm.cmd test                 # Run unit tests (node:test)
npm.cmd run build            # Build static bundle into dist/
npm.cmd run map              # Regenerate docs/architecture/DEPENDENCY_GRAPH.md
npm.cmd run verify:protocol  # Run 6-step protocol & token-efficiency audit
```

## Cloudflare Pages Deployment

`wrangler.toml` is pre-configured to deploy `dist/`:

```powershell
npx.cmd wrangler login
npm.cmd run deploy:cf
```
