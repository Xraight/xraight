/**
 * @fileoverview OutRun perspective footer block (`960x150`).
 * Renders a synthwave horizon glow, perspective neon grid, central
 * `BUTZMANN.DEV` call-to-action pill, and contact telemetry strip.
 */

import { CANVAS_WIDTH, FONT_STACKS } from '../theme.mjs';
import { escapeXml, renderSvgDocument, truncateText } from '../svg-utils.mjs';

/** Canonical height of the Footer block in pixels. */
export const FOOTER_HEIGHT = 150;

/**
 * Generates the OutRun perspective grid below the horizon line.
 *
 * @param {import('../theme.mjs').ThemePalette} theme - Active theme palette.
 * @returns {string} SVG `<g>` markup for the perspective grid.
 */
function buildFooterGrid(theme) {
  const horizonY = 74;
  const centerX = CANVAS_WIDTH / 2;
  const lines = [];

  // Horizontal depth lines
  const ySteps = [0, 8, 18, 30, 46, 66];
  for (const dy of ySteps) {
    const y = horizonY + dy;
    lines.push(
      `    <line x1="1" y1="${y}" x2="${CANVAS_WIDTH - 1}" y2="${y}" stroke="${theme.gridLine}" stroke-width="0.9" opacity="0.58"/>`
    );
  }

  // Radiating vanishing-point lines
  for (let i = -9; i <= 9; i += 1) {
    const topX = centerX + i * 48;
    const botX = centerX + i * 135;
    lines.push(
      `    <line x1="${topX}" y1="${horizonY}" x2="${botX}" y2="${FOOTER_HEIGHT - 1}" stroke="${theme.gridLine}" stroke-width="0.9" opacity="0.52"/>`
    );
  }

  return `  <g clip-path="url(#footerClip)">
${lines.join('\n')}
  </g>`;
}

/**
 * Renders the OutRun Footer SVG block.
 *
 * @param {Object} data - Portfolio payload.
 * @param {Object} data.profile - Profile object containing contact info.
 * @param {import('../theme.mjs').ThemePalette} theme - Active theme palette.
 * @returns {string} Complete SVG markup for the footer block.
 */
export function renderFooter(data, theme) {
  const profile = data.profile ?? {};
  const email = truncateText(profile.email || 'sergio.butzmann.mtz@gmail.com', 40);
  const handle = truncateText(profile.handle || '@Xraight', 20);
  const location = truncateText(profile.fact_base || 'Monterrey, N.L.', 28);

  const defs = `    <linearGradient id="footerSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${theme.sunCardBg}"/>
      <stop offset="48%" stop-color="#251338"/>
      <stop offset="50%" stop-color="#4e1948"/>
      <stop offset="100%" stop-color="#110c1c"/>
    </linearGradient>
    <linearGradient id="horizonGlow" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${theme.violet}"/>
      <stop offset="35%" stop-color="${theme.neon}"/>
      <stop offset="65%" stop-color="${theme.sodium}"/>
      <stop offset="100%" stop-color="${theme.teal}"/>
    </linearGradient>
    <clipPath id="footerClip">
      <rect x="1" y="1" width="${CANVAS_WIDTH - 2}" height="${FOOTER_HEIGHT - 2}"/>
    </clipPath>`;

  const style = `    .display { font-family: ${FONT_STACKS.display}; }
    .mono { font-family: ${FONT_STACKS.mono}; }`;

  const body = `  <rect x="0.5" y="0.5" width="${CANVAS_WIDTH - 1}" height="${FOOTER_HEIGHT - 1}" fill="url(#footerSky)" stroke="${theme.rule}" stroke-width="1"/>

  <!-- Horizon glow line + OutRun grid -->
  <rect x="1" y="72" width="${CANVAS_WIDTH - 2}" height="4" fill="url(#horizonGlow)" opacity="0.9"/>
${buildFooterGrid(theme)}

  <!-- Top telemetry row -->
  <text x="24" y="26" class="mono" font-size="10" font-weight="700" letter-spacing="1.4" fill="${theme.teal}">TRANSMISSION END // ${escapeXml(handle.toUpperCase())}</text>
  <text x="${CANVAS_WIDTH - 24}" y="26" text-anchor="end" class="mono" font-size="10" letter-spacing="1.2" fill="${theme.sodium}">SYNCED LIVE WITH BUTZMANN.DEV</text>

  <!-- Central CTA plaque -->
  <rect x="315" y="42" width="330" height="58" fill="#141316" stroke="${theme.neon}" stroke-width="2"/>
  <rect x="321" y="48" width="318" height="46" fill="none" stroke="${theme.sodium}" stroke-width="0.8" opacity="0.7"/>
  <text x="480" y="70" text-anchor="middle" class="display" font-size="22" font-weight="900" letter-spacing="2.4" fill="#ece6da">BUTZMANN.DEV</text>
  <text x="480" y="86" text-anchor="middle" class="mono" font-size="9.5" font-weight="700" letter-spacing="1.5" fill="${theme.neon}">OPEN FULL INTERACTIVE PORTFOLIO -&gt;</text>

  <!-- Bottom contact telemetry bar -->
  <rect x="1" y="${FOOTER_HEIGHT - 30}" width="${CANVAS_WIDTH - 2}" height="29" fill="#0d0b14" fill-opacity="0.88"/>
  <line x1="1" y1="${FOOTER_HEIGHT - 30}" x2="${CANVAS_WIDTH - 1}" y2="${FOOTER_HEIGHT - 30}" stroke="${theme.ruleStrong}" stroke-width="1"/>
  <text x="24" y="${FOOTER_HEIGHT - 11.5}" class="mono" font-size="10" letter-spacing="0.9" fill="#ece6da">MAIL: ${escapeXml(email)}</text>
  <text x="480" y="${FOOTER_HEIGHT - 11.5}" text-anchor="middle" class="mono" font-size="10" letter-spacing="1.1" fill="${theme.teal}">GITHUB · LINKEDIN · X</text>
  <text x="${CANVAS_WIDTH - 24}" y="${FOOTER_HEIGHT - 11.5}" text-anchor="end" class="mono" font-size="10" letter-spacing="1.0" fill="${theme.sodium}">${escapeXml(location.toUpperCase())}</text>`;

  return renderSvgDocument({
    height: FOOTER_HEIGHT,
    title: 'Visit butzmann.dev portfolio footer',
    desc: `Portfolio CTA linking to https://butzmann.dev. Contact: ${email}.`,
    defs,
    style,
    body,
  });
}
