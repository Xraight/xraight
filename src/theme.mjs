/**
 * @fileoverview Central theme registry and visual design tokens for the
 * Brutalist Synthwave GitHub Profile README generator.
 *
 * All renderers consume tokens exclusively from {@link THEMES} so dark and
 * light variants remain structurally identical with zero scattered theme
 * conditionals.
 */

/** Canonical SVG canvas width shared by every stacked profile block. */
export const CANVAS_WIDTH = 960;

/**
 * System-safe font stacks compatible with GitHub's sandboxed SVG image proxy
 * (which disallows external webfont network fetches).
 *
 * @readonly
 * @type {{ display: string, sans: string, mono: string }}
 */
export const FONT_STACKS = Object.freeze({
  display: "'Arial Black', 'Impact', 'Franklin Gothic Heavy', 'Helvetica Neue', Arial, sans-serif",
  sans: "'Segoe UI', 'Helvetica Neue', Arial, sans-serif",
  mono: "'JetBrains Mono', 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace",
});

/**
 * @typedef {Object} ThemePalette
 * @property {'dark' | 'light'} id - Theme identifier.
 * @property {string} bg - Primary concrete/paper surface background.
 * @property {string} bgAlt - Secondary elevated panel background.
 * @property {string} bgInset - Recessed inset surface (rain window, chips, tracks).
 * @property {string} rule - 1px hairline border and divider color.
 * @property {string} ruleStrong - Emphasized structural border color.
 * @property {string} ink - Primary high-contrast foreground text color.
 * @property {string} inkSoft - Secondary readable body copy color.
 * @property {string} dim - Muted telemetry, labels, and metadata color.
 * @property {string} sodium - Warm amber accent (alerts, active highlights).
 * @property {string} neon - Synthwave magenta/pink primary accent.
 * @property {string} violet - Deep electric violet accent.
 * @property {string} teal - Cool cyan/teal accent.
 * @property {string} heroGradStart - Hero display title gradient start color.
 * @property {string} heroGradMid - Hero display title gradient middle color.
 * @property {string} heroGradEnd - Hero display title gradient end color.
 * @property {string} rainSkyTop - Rain window upper sky gradient stop.
 * @property {string} rainSkyMid - Rain window mid sky gradient stop.
 * @property {string} rainSkyBottom - Rain window horizon glow gradient stop.
 * @property {string} buildingFill - Primary skyline silhouette fill.
 * @property {string} buildingBack - Distant skyline silhouette fill.
 * @property {string} rainStroke - Falling rain streak stroke color.
 * @property {string} paperGradStart - Pastel editorial note card gradient start.
 * @property {string} paperGradMid - Pastel editorial note card gradient midpoint.
 * @property {string} paperGradEnd - Pastel editorial note card gradient end.
 * @property {string} paperInk - High-contrast ink on top of pastel paper.
 * @property {string} paperDim - Secondary metadata ink on pastel paper.
 * @property {string} paperRule - Hairline divider on pastel paper.
 * @property {string} sunCardBg - OutRun suncard background fill.
 * @property {string} sunTop - OutRun sunset disc top color.
 * @property {string} sunMid - OutRun sunset disc middle color.
 * @property {string} sunBottom - OutRun sunset disc bottom color.
 * @property {string} gridLine - OutRun perspective grid stroke color.
 * @property {string} chipBg - Tag/pill fill color.
 * @property {string} chipStroke - Tag/pill border color.
 * @property {string} trackBg - Skill proficiency bar track background.
 * @property {number} grainOpacity - Subtle film grain overlay opacity.
 */

/**
 * Single authoritative registry of supported themes.
 *
 * @readonly
 * @type {Record<'dark' | 'light', ThemePalette>}
 */
export const THEMES = Object.freeze({
  dark: Object.freeze({
    id: 'dark',
    bg: '#141316',
    bgAlt: '#1b1920',
    bgInset: '#0e0d12',
    rule: '#34303a',
    ruleStrong: '#4b4454',
    ink: '#ece6da',
    inkSoft: '#c8c0b6',
    dim: '#8d8693',
    sodium: '#ffb347',
    neon: '#ff5c8a',
    violet: '#a45cff',
    teal: '#5fd4c4',
    heroGradStart: '#ece6da',
    heroGradMid: '#ffb347',
    heroGradEnd: '#ff5c8a',
    rainSkyTop: '#0d0b18',
    rainSkyMid: '#1f1635',
    rainSkyBottom: '#431d44',
    buildingFill: '#12101a',
    buildingBack: '#1c172b',
    rainStroke: '#5fd4c4',
    paperGradStart: '#f7dbe8',
    paperGradMid: '#e4d4f6',
    paperGradEnd: '#c9e7ef',
    paperInk: '#1a1719',
    paperDim: '#4d4654',
    paperRule: '#bbaec4',
    sunCardBg: '#120d1d',
    sunTop: '#ffd166',
    sunMid: '#ff5c8a',
    sunBottom: '#a45cff',
    gridLine: '#a45cff',
    chipBg: '#1f1c26',
    chipStroke: '#3d3746',
    trackBg: '#26232e',
    grainOpacity: 0.045,
  }),
  light: Object.freeze({
    id: 'light',
    bg: '#f6f1eb',
    bgAlt: '#efe8df',
    bgInset: '#e7dfd4',
    rule: '#d6ccd8',
    ruleStrong: '#b9acbd',
    ink: '#1a1719',
    inkSoft: '#35303b',
    dim: '#5c5563',
    sodium: '#c96a00',
    neon: '#c81e5a',
    violet: '#6d28d9',
    teal: '#0f766e',
    heroGradStart: '#1a1719',
    heroGradMid: '#c81e5a',
    heroGradEnd: '#6d28d9',
    rainSkyTop: '#1c1730',
    rainSkyMid: '#372356',
    rainSkyBottom: '#783464',
    buildingFill: '#181424',
    buildingBack: '#29203d',
    rainStroke: '#8ce6da',
    paperGradStart: '#f7dbe8',
    paperGradMid: '#e4d4f6',
    paperGradEnd: '#c9e7ef',
    paperInk: '#1a1719',
    paperDim: '#4d4654',
    paperRule: '#bbaec4',
    sunCardBg: '#1d152b',
    sunTop: '#ffb347',
    sunMid: '#ff5c8a',
    sunBottom: '#8b46ff',
    gridLine: '#c81e5a',
    chipBg: '#ebe3d9',
    chipStroke: '#cfc3d1',
    trackBg: '#ddd4c8',
    grainOpacity: 0.03,
  }),
});

/**
 * Resolves a semantic project or skill tone (`cool`, `hot`, `warm`, or default)
 * into a concrete accent color pair from the given theme.
 *
 * @param {ThemePalette} theme - Active theme palette.
 * @param {string | undefined | null} tone - Semantic tone token from portfolio data.
 * @returns {{ accent: string, secondary: string }} Resolved accent and companion color.
 */
export function resolveTone(theme, tone) {
  switch (tone) {
    case 'cool':
      return { accent: theme.teal, secondary: theme.violet };
    case 'hot':
      return { accent: theme.neon, secondary: theme.sodium };
    case 'warm':
      return { accent: theme.sodium, secondary: theme.neon };
    default:
      return { accent: theme.violet, secondary: theme.teal };
  }
}
