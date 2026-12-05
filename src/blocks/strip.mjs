/**
 * @fileoverview Top telemetry strip block (`960x44`).
 * Renders the pulsing neon status square, handle (`@Xraight`), Monterrey
 * UTC-6 sync timestamp, and availability status from `profile.open_to`.
 */

import { CANVAS_WIDTH, FONT_STACKS } from '../theme.mjs';
import { escapeXml, formatMonterreyTime, renderSvgDocument, truncateText } from '../svg-utils.mjs';

/** Canonical height of the top telemetry strip in pixels. */
export const STRIP_HEIGHT = 44;

/**
 * Renders the TopStrip SVG block.
 *
 * @param {Object} data - Portfolio payload.
 * @param {Object} data.profile - Profile object from portfolio API.
 * @param {import('../theme.mjs').ThemePalette} theme - Active theme palette.
 * @param {Date} [timestamp=new Date()] - Reference build timestamp.
 * @returns {string} Complete SVG markup for the top strip.
 */
export function renderStrip(data, theme, timestamp = new Date()) {
  const profile = data.profile ?? {};
  const handle = truncateText(profile.handle || '@Xraight', 24);
  const openTo = truncateText(profile.open_to || 'Disponible', 26).toUpperCase();
  const timeStr = formatMonterreyTime(timestamp);
  const locationTag = 'MTY · UTC-6';

  const style = `    .mono { font-family: ${FONT_STACKS.mono}; }
    @keyframes pulseSquare {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.25; }
    }
    .pulse-dot {
      animation: pulseSquare 1.8s steps(2, end) infinite;
    }`;

  const body = `  <!-- Outer frame -->
  <rect x="0.5" y="0.5" width="${CANVAS_WIDTH - 1}" height="${STRIP_HEIGHT - 1}" fill="${theme.bg}" stroke="${theme.rule}" stroke-width="1"/>
  <!-- Top neon accent hairline -->
  <rect x="0" y="0" width="${CANVAS_WIDTH}" height="2" fill="${theme.neon}"/>

  <!-- Left segment: pulsing neon square + handle -->
  <rect class="pulse-dot" x="18" y="17" width="10" height="10" fill="${theme.neon}"/>
  <rect x="18" y="17" width="10" height="10" fill="none" stroke="${theme.neon}" stroke-width="1" opacity="0.45"/>
  <text x="38" y="26" class="mono" font-size="12" font-weight="700" letter-spacing="1.4" fill="${theme.ink}">${escapeXml(handle.toUpperCase())}</text>

  <!-- Vertical hairline dividers -->
  <line x1="156" y1="0" x2="156" y2="${STRIP_HEIGHT}" stroke="${theme.rule}" stroke-width="1"/>
  <text x="172" y="26" class="mono" font-size="10.5" letter-spacing="1.2" fill="${theme.dim}">SYS //</text>
  <text x="220" y="26" class="mono" font-size="10.5" font-weight="600" letter-spacing="1.1" fill="${theme.teal}">ONLINE</text>

  <line x1="290" y1="0" x2="290" y2="${STRIP_HEIGHT}" stroke="${theme.rule}" stroke-width="1"/>
  <text x="308" y="26" class="mono" font-size="10.5" letter-spacing="1.0" fill="${theme.dim}">${escapeXml(locationTag)}</text>
  <text x="410" y="26" class="mono" font-size="10.5" letter-spacing="0.8" fill="${theme.inkSoft}">${escapeXml(timeStr)}</text>

  <line x1="650" y1="0" x2="650" y2="${STRIP_HEIGHT}" stroke="${theme.rule}" stroke-width="1"/>
  <text x="668" y="26" class="mono" font-size="10" letter-spacing="1.1" fill="${theme.dim}">STATUS</text>
  <rect x="724" y="12" width="218" height="20" fill="${theme.chipBg}" stroke="${theme.sodium}" stroke-width="1"/>
  <rect x="732" y="19" width="6" height="6" fill="${theme.sodium}"/>
  <text x="746" y="25.5" class="mono" font-size="10" font-weight="700" letter-spacing="1.0" fill="${theme.sodium}">${escapeXml(openTo)}</text>`;

  return renderSvgDocument({
    height: STRIP_HEIGHT,
    title: `${handle} telemetry strip`,
    desc: `Status strip showing handle ${handle}, Monterrey time ${timeStr}, and availability ${openTo}.`,
    style,
    body,
  });
}
