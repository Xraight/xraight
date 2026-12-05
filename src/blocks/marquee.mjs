/**
 * @fileoverview Continuous animated marquee ticker block (`960x40`).
 * Feeds directly from `profile.site_content.ticker_items` and scrolls smoothly
 * with a pure CSS `@keyframes` animation.
 */

import { CANVAS_WIDTH, FONT_STACKS } from '../theme.mjs';
import { escapeXml, renderSvgDocument } from '../svg-utils.mjs';

/** Canonical height of the Marquee block in pixels. */
export const MARQUEE_HEIGHT = 40;

/**
 * Renders the continuous horizontal ticker SVG block.
 *
 * @param {Object} data - Portfolio payload.
 * @param {Object} data.profile - Profile object containing `site_content.ticker_items`.
 * @param {import('../theme.mjs').ThemePalette} theme - Active theme palette.
 * @returns {string} Complete SVG markup for the marquee strip.
 */
export function renderMarquee(data, theme) {
  const rawItems = data.profile?.site_content?.ticker_items;
  const items =
    Array.isArray(rawItems) && rawItems.length > 0
      ? rawItems.map((item) => String(item).trim().toUpperCase()).filter(Boolean)
      : ['INTELIGENCIA ARTIFICIAL', 'RAG', 'CI/CD & DEVOPS', 'KUBERNETES'];

  // Estimate width of one full sequence so the loop wraps seamlessly at -50%
  const separator = '   ✦   ';
  const sequence = `${items.join(separator)}${separator}`;
  const approxTrackWidth = Math.max(960, Math.round(sequence.length * 7.6));

  const defs = `    <clipPath id="marqueeClip">
      <rect x="1" y="1" width="${CANVAS_WIDTH - 2}" height="${MARQUEE_HEIGHT - 2}"/>
    </clipPath>`;

  const style = `    .mono { font-family: ${FONT_STACKS.mono}; }
    @keyframes tickerScroll {
      0% { transform: translateX(0px); }
      100% { transform: translateX(-${approxTrackWidth}px); }
    }
    .ticker-track {
      animation: tickerScroll 26s linear infinite;
    }`;

  const body = `  <rect x="0.5" y="0.5" width="${CANVAS_WIDTH - 1}" height="${MARQUEE_HEIGHT - 1}" fill="${theme.bgAlt}" stroke="${theme.rule}" stroke-width="1"/>
  <g clip-path="url(#marqueeClip)">
    <g class="ticker-track">
      <text x="16" y="24.5" class="mono" font-size="11.5" font-weight="700" letter-spacing="1.4" fill="${theme.ink}">${escapeXml(sequence)}</text>
      <text x="${16 + approxTrackWidth}" y="24.5" class="mono" font-size="11.5" font-weight="700" letter-spacing="1.4" fill="${theme.ink}">${escapeXml(sequence)}</text>
    </g>
  </g>
  <!-- Edge brutalist framing tabs -->
  <rect x="0.5" y="0.5" width="8" height="${MARQUEE_HEIGHT - 1}" fill="${theme.neon}"/>
  <rect x="${CANVAS_WIDTH - 8.5}" y="0.5" width="8" height="${MARQUEE_HEIGHT - 1}" fill="${theme.teal}"/>`;

  return renderSvgDocument({
    height: MARQUEE_HEIGHT,
    title: 'Skills and highlights ticker',
    desc: items.join(' · '),
    defs,
    style,
    body,
  });
}
