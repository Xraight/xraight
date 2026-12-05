# Architecture — Xraight Brutalist Synthwave Profile README

## Overview

This repository generates the GitHub profile `README.md` and dual-theme SVG poster blocks for `https://github.com/Xraight/xraight`. The generator is pure Node 22 ESM with zero third-party npm dependencies and runs inside Docker (`node:22-alpine`) or GitHub Actions.

At build time, `src/generate.mjs` fetches live portfolio data from `https://butzmann.dev/api/portfolio` (with an 8-second timeout and automatic fallback to `data/portfolio-fallback.json`), renders every block in both `dark` and `light` themes, and compiles a flush-stacked `README.md` using `<picture>` `prefers-color-scheme` media queries plus a collapsible plain-text `<details>` fallback.

```
https://butzmann.dev/api/portfolio ──(fallback: data/portfolio-fallback.json)──▶ src/generate.mjs
                                                                                      │
                                           ┌──────────────────────────────────────────┴──────────────────────────────────────────┐
                                           ▼                                                                                     ▼
                              src/theme.mjs + src/blocks/*.mjs                                                               README.md
                                           │                                                                          (<picture> dark/light
                                           ▼                                                                           + <details> fallback)
                             assets/dark/*.svg & assets/light/*.svg                                                              │
                                           │                                                                                     │
                                           └──────────────────────────────────▶ src/verify.mjs ◀─────────────────────────────────┘
```

## Design Principles

- **Single Theme Registry (`src/theme.mjs`)**: All color tokens live in `THEMES.dark` and `THEMES.light`. Block renderers never branch on theme names.
- **Deterministic Output**: Procedural visuals (skyline towers, lit windows, rain streaks) use `seededRandom` (Mulberry32) so output is stable across runs.
- **GitHub Proxy Safe**: Zero `<script>` tags, zero inline `on*` handlers, zero external font requests, strict XML escaping, and every SVG stays well below 150 KB.

## Module Reference

### `src/theme.mjs`
- `CANVAS_WIDTH`: Canonical `960` px width shared by all SVG blocks.
- `FONT_STACKS`: System-safe `display`, `sans`, and `mono` font stacks.
- `THEMES`: Frozen registry of `dark` (concrete `#141316`, neon `#ff5c8a`, sodium `#ffb347`, violet `#a45cff`, teal `#5fd4c4`) and `light` (editorial paper `#f6f1eb`, high-contrast accents) palettes.
- `resolveTone(theme, tone)`: Maps semantic tones (`cool`, `hot`, `warm`, default) to `{ accent, secondary }` colors from the active theme.

### `src/svg-utils.mjs`
- `escapeXml(value)`: Escapes `&`, `<`, `>`, `"`, and `'` for strict XML compliance.
- `truncateText(text, maxChars)`: Normalizes whitespace and trims with an ellipsis.
- `wrapText(text, maxCharsPerLine, maxLines)`: Wraps copy cleanly into bounded lines with final-line truncation.
- `seededRandom(seed)`: Deterministic Mulberry32 PRNG returning `[0, 1)`.
- `formatMonterreyTime(date)`: Formats timestamps in `America/Monterrey` (`YYYY-MM-DD HH:MM UTC-6`).
- `renderGrainDefs(id)`: Emits a lightweight `<feTurbulence>` monochrome film-grain `<filter>`.
- `renderSvgDocument({ height, title, desc, defs, style, body })`: Wraps block markup in a standardized accessible `<svg viewBox="0 0 960 <height>">` root.

### `src/blocks/*.mjs`
| Module | Function | Dimensions | Purpose |
| --- | --- | --- | --- |
| `src/blocks/strip.mjs` | `renderStrip(data, theme, timestamp)` | `960x44` | Top telemetry strip with pulsing neon square (`@keyframes`), `@Xraight`, Monterrey UTC-6 time, and `profile.open_to`. |
| `src/blocks/hero.mjs` | `renderHero(data, theme)` | `960x350` | Split frame: 370px animated RainWindow skyline + 590px editorial masthead, dusk-gradient title, wrapped bio, and 4-row `status-dl`. |
| `src/blocks/marquee.mjs` | `renderMarquee(data, theme)` | `960x40` | Continuous CSS `@keyframes` horizontal ticker fed by `site_content.ticker_items`. |
| `src/blocks/notes.mjs` | `renderNotes(data, theme)` | `960x220` | Left 65% pastel paper card (`#f7dbe8 -> #e4d4f6 -> #c9e7ef`) with 4 facts; right 35% OutRun Suncard. |
| `src/blocks/project-row.mjs` | `renderProjectRow(project, theme, index)` | `960x136` | Individual clickable project row (`code`, `title`, `st` pill, `area`, 2-line description, up to 6 tags, `OPEN ->`). |
| `src/blocks/stack.mjs` | `renderStack(data, theme)` | `960x340` | 4-column ToolsBento (`IA & DATOS`, `LENGUAJES & WEB`, `DEVOPS & CLOUD`, `BASES DE DATOS`) with all 16 skills and proficiency bars. |
| `src/blocks/footer.mjs` | `renderFooter(data, theme)` | `960x150` | OutRun perspective grid, horizon glow, `BUTZMANN.DEV` CTA plaque, and contact telemetry bar. |

### `src/generate.mjs`
- `slugify(value)`: Produces filesystem-safe slugs for project SVG filenames.
- `isValidPortfolioPayload(payload)`: Validates required top-level `profile`, `projects`, and `skills` fields.
- `loadPortfolioData(apiUrl)`: Fetches live portfolio JSON or loads `data/portfolio-fallback.json`.
- `buildReadme(data, projectEntries)`: Generates `README.md` with `<picture>` dark/light switching, linked project rows and footer, and `<details>` plain-text fallback.
- `generateAll()`: Orchestrates cleaning stale SVGs, rendering both themes, and writing `README.md`.

### `src/verify.mjs`
- `verifySvgFile(filePath)`: Verifies file size (`< 150 KB`), root `<svg>...</svg>` bounds, `viewBox="0 0 960 <height>"`, absence of `<script>` and `on*=` attributes, no unescaped `&`, and balanced XML tag nesting.
- `verifyReadmeReferences()`: Confirms every `assets/*.svg` referenced in `README.md` exists on disk.
- `runVerification()`: Runs all checks and exits non-zero on any failure.

## Docker Usage

Build and run the generator and verifier without installing Node or packages on the host:

```bash
docker build -t xraight-readme-gen .
docker run --rm -v "$(pwd):/app" xraight-readme-gen
```

Or via Docker Compose:

```bash
docker compose run --rm readme-generator
```

## CI/CD Pipeline

The workflow in `.github/workflows/sync-readme.yml` runs automatically:
- Every 6 hours (`0 */6 * * *`) to keep profile telemetry and portfolio projects synchronized with `butzmann.dev`.
- On manual trigger (`workflow_dispatch`).
- On pushes to `main` touching `src/**` or `data/portfolio-fallback.json`.

It executes `node src/generate.mjs` followed by `node src/verify.mjs` on Node 22, and only commits and pushes when `assets/` or `README.md` actually change.
