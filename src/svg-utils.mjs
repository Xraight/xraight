/**
 * @fileoverview Pure SVG utility helpers: XML escaping, deterministic text
 * wrapping/truncation, seeded PRNG, Monterrey UTC-6 timestamp formatting,
 * and subtle film-grain filter definitions.
 */

import { CANVAS_WIDTH } from './theme.mjs';

/**
 * Escapes XML special characters so arbitrary portfolio text can never break
 * SVG well-formedness or inject markup.
 *
 * @param {unknown} value - Raw value to escape.
 * @returns {string} XML-safe string.
 */
export function escapeXml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

/**
 * Truncates text to a maximum character count, appending an ellipsis when
 * trimmed.
 *
 * @param {string} text - Input string.
 * @param {number} maxChars - Maximum allowed length including ellipsis.
 * @returns {string} Original or truncated string.
 */
export function truncateText(text, maxChars) {
  const clean = String(text ?? '').trim().replace(/\s+/g, ' ');
  if (clean.length <= maxChars) return clean;
  if (maxChars <= 1) return clean.slice(0, Math.max(0, maxChars));
  return `${clean.slice(0, maxChars - 1).trimEnd()}…`;
}

/**
 * Wraps a single paragraph into multiple lines bounded by a character limit
 * per line and a maximum line count. Overflow on the final line is truncated
 * cleanly with an ellipsis.
 *
 * @param {string} text - Raw input copy.
 * @param {number} maxCharsPerLine - Approximate max characters per line.
 * @param {number} [maxLines=3] - Maximum lines to emit.
 * @returns {string[]} Array of wrapped lines (not XML-escaped).
 */
export function wrapText(text, maxCharsPerLine, maxLines = 3) {
  const normalized = String(text ?? '').trim().replace(/\s+/g, ' ');
  if (!normalized) return [];

  const words = normalized.split(' ');
  const lines = [];
  let current = '';

  for (let i = 0; i < words.length; i += 1) {
    const word = words[i];
    const candidate = current ? `${current} ${word}` : word;

    if (candidate.length <= maxCharsPerLine) {
      current = candidate;
      continue;
    }

    if (lines.length === maxLines - 1) {
      const remaining = [current, ...words.slice(i)].filter(Boolean).join(' ');
      lines.push(truncateText(remaining, maxCharsPerLine));
      return lines;
    }

    if (current) {
      lines.push(current);
      current = word;
    } else {
      lines.push(truncateText(word, maxCharsPerLine));
      current = '';
    }
  }

  if (current && lines.length < maxLines) {
    lines.push(current);
  }

  return lines;
}

/**
 * Creates a deterministic Mulberry32 pseudo-random number generator seeded by
 * an integer. Guarantees reproducible SVG output across CI runs.
 *
 * @param {number} seed - Integer seed.
 * @returns {() => number} PRNG function returning floats in `[0, 1)`.
 */
export function seededRandom(seed) {
  let state = (seed >>> 0) || 1;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Formats a `Date` instance in Monterrey local time (`America/Monterrey`,
 * UTC-6) as `YYYY-MM-DD HH:MM UTC-6`.
 *
 * @param {Date} [date=new Date()] - Date to format.
 * @returns {string} Formatted timestamp string.
 */
export function formatMonterreyTime(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Monterrey',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(date);

  const byType = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  const hour = byType.hour === '24' ? '00' : byType.hour;
  return `${byType.year}-${byType.month}-${byType.day} ${hour}:${byType.minute} UTC-6`;
}

/**
 * Returns a reusable `<filter>` definition implementing subtle brutalist film
 * grain via `<feTurbulence>`.
 *
 * @param {string} id - Unique SVG filter id within the document.
 * @returns {string} SVG `<filter>` markup fragment.
 */
export function renderGrainDefs(id = 'grain') {
  return `<filter id="${escapeXml(id)}" x="0%" y="0%" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="2" stitchTiles="stitch" result="noise"/>
      <feColorMatrix type="saturate" values="0" in="noise" result="mono"/>
    </filter>`;
}

/**
 * Wraps SVG inner markup in a standardized root `<svg>` element with canonical
 * width, accessible `<title>`/`<desc>`, optional `<style>`, and `<defs>`.
 *
 * @param {Object} options - Document parameters.
 * @param {number} options.height - Viewport height in pixels.
 * @param {string} options.title - Accessible SVG title.
 * @param {string} [options.desc] - Accessible SVG description.
 * @param {string} [options.defs=''] - Inner `<defs>` markup.
 * @param {string} [options.style=''] - Inner `<style>` CSS rules.
 * @param {string} options.body - Main SVG elements.
 * @returns {string} Complete, well-formed SVG document string.
 */
export function renderSvgDocument({ height, title, desc = '', defs = '', style = '', body }) {
  const defsBlock = defs ? `  <defs>\n${defs}\n  </defs>\n` : '';
  const styleBlock = style ? `  <style>\n${style}\n  </style>\n` : '';
  const descBlock = desc ? `  <desc>${escapeXml(desc)}</desc>\n` : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${CANVAS_WIDTH}" height="${height}" viewBox="0 0 ${CANVAS_WIDTH} ${height}" role="img" aria-label="${escapeXml(title)}">
  <title>${escapeXml(title)}</title>
${descBlock}${defsBlock}${styleBlock}${body}
</svg>
`;
}
