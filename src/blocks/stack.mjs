/**
 * @fileoverview 4-column ToolsBento stack block (`960x340`).
 * Displays all portfolio skills grouped into 4 columns (`IA & DATOS`,
 * `LENGUAJES & WEB`, `DEVOPS & CLOUD`, `BASES DE DATOS`) with sublabels
 * and tone-colored proficiency bars.
 */

import { CANVAS_WIDTH, FONT_STACKS, resolveTone } from '../theme.mjs';
import { escapeXml, renderSvgDocument, truncateText } from '../svg-utils.mjs';

/** Canonical height of the Stack Bento block in pixels. */
export const STACK_HEIGHT = 340;

/**
 * Ordered column definitions mapping portfolio `skill.category` keys to
 * editorial titles and default column accent keys.
 *
 * @readonly
 * @type {ReadonlyArray<{ key: string, code: string, title: string, accentKey: 'neon' | 'teal' | 'sodium' | 'violet' }>}
 */
const STACK_COLUMNS = Object.freeze([
  { key: 'ia_datos', code: '01', title: 'IA & DATOS', accentKey: 'neon' },
  { key: 'lenguajes', code: '02', title: 'LENGUAJES & WEB', accentKey: 'teal' },
  { key: 'devops', code: '03', title: 'DEVOPS & CLOUD', accentKey: 'sodium' },
  { key: 'bases_datos', code: '04', title: 'BASES DE DATOS', accentKey: 'violet' },
]);

/**
 * Renders the 4-column ToolsBento SVG block.
 *
 * @param {Object} data - Portfolio payload.
 * @param {Array<Object>} data.skills - Skill records with `category`, `name`, `sublabel`, `proficiency`, and `tone`.
 * @param {import('../theme.mjs').ThemePalette} theme - Active theme palette.
 * @returns {string} Complete SVG markup for the stack bento grid.
 */
export function renderStack(data, theme) {
  const skills = Array.isArray(data.skills) ? data.skills : [];
  const colWidth = CANVAS_WIDTH / STACK_COLUMNS.length; // 240px
  const headerH = 40;
  const colHeaderH = 34;

  const grouped = new Map(STACK_COLUMNS.map((c) => [c.key, []]));
  for (const skill of skills) {
    const bucket = grouped.get(skill.category);
    if (bucket) {
      bucket.push(skill);
    }
  }

  for (const bucket of grouped.values()) {
    bucket.sort((a, b) => (a.sort_order ?? 99) - (b.sort_order ?? 99));
  }

  const style = `    .display { font-family: ${FONT_STACKS.display}; }
    .sans { font-family: ${FONT_STACKS.sans}; }
    .mono { font-family: ${FONT_STACKS.mono}; }`;

  const columnsSvg = STACK_COLUMNS.map((col, colIdx) => {
    const x0 = colIdx * colWidth;
    const colAccent = theme[col.accentKey];
    const items = grouped.get(col.key) ?? [];
    const barMaxW = colWidth - 32;

    const itemsSvg = items
      .slice(0, 5)
      .map((skill, idx) => {
        const y0 = headerH + colHeaderH + 8 + idx * 50;
        const pct = Math.max(0, Math.min(100, Number(skill.proficiency) || 0));
        const fillW = Math.round((barMaxW * pct) / 100);
        const tone = resolveTone(theme, skill.tone);
        const name = truncateText(skill.name || '', 22);
        const sublabel = truncateText(skill.sublabel || '', 28);

        return `    <text x="${x0 + 16}" y="${y0 + 13}" class="sans" font-size="12" font-weight="700" fill="${theme.ink}">${escapeXml(name)}</text>
    <text x="${x0 + colWidth - 16}" y="${y0 + 13}" text-anchor="end" class="mono" font-size="10" font-weight="700" fill="${tone.accent}">${pct}%</text>
    <text x="${x0 + 16}" y="${y0 + 27}" class="mono" font-size="9.2" fill="${theme.dim}">${escapeXml(sublabel)}</text>
    <rect x="${x0 + 16}" y="${y0 + 34}" width="${barMaxW}" height="5" fill="${theme.trackBg}"/>
    <rect x="${x0 + 16}" y="${y0 + 34}" width="${fillW}" height="5" fill="${tone.accent}"/>`;
      })
      .join('\n');

    const divider =
      colIdx > 0
        ? `  <line x1="${x0}" y1="${headerH}" x2="${x0}" y2="${STACK_HEIGHT}" stroke="${theme.rule}" stroke-width="1"/>`
        : '';

    return `${divider}
  <rect x="${x0 + 1}" y="${headerH + 0.5}" width="${colWidth - 2}" height="${colHeaderH}" fill="${theme.bgAlt}"/>
  <rect x="${x0 + 16}" y="${headerH + 14}" width="6" height="6" fill="${colAccent}"/>
  <text x="${x0 + 28}" y="${headerH + 21}" class="mono" font-size="10.5" font-weight="800" letter-spacing="1.0" fill="${theme.ink}">${escapeXml(col.title)}</text>
  <text x="${x0 + colWidth - 16}" y="${headerH + 21}" text-anchor="end" class="mono" font-size="9.5" fill="${theme.dim}">${col.code}</text>
  <line x1="${x0}" y1="${headerH + colHeaderH}" x2="${x0 + colWidth}" y2="${headerH + colHeaderH}" stroke="${theme.rule}" stroke-width="1"/>
${itemsSvg}`;
  }).join('\n');

  const body = `  <!-- Outer container -->
  <rect x="0.5" y="0.5" width="${CANVAS_WIDTH - 1}" height="${STACK_HEIGHT - 1}" fill="${theme.bg}" stroke="${theme.rule}" stroke-width="1"/>

  <!-- Section header bar -->
  <rect x="0.5" y="0.5" width="${CANVAS_WIDTH - 1}" height="${headerH}" fill="${theme.bgAlt}" stroke="${theme.rule}" stroke-width="1"/>
  <rect x="0" y="0" width="6" height="${headerH}" fill="${theme.violet}"/>
  <text x="20" y="25" class="mono" font-size="11.5" font-weight="800" letter-spacing="1.5" fill="${theme.ink}">STACK &amp; TOOLING // BENTO MATRIX</text>
  <text x="${CANVAS_WIDTH - 20}" y="25" text-anchor="end" class="mono" font-size="10" letter-spacing="1.1" fill="${theme.dim}">${skills.length} MODULES · 4 DOMAINS</text>

${columnsSvg}`;

  return renderSvgDocument({
    height: STACK_HEIGHT,
    title: 'Technical Stack Bento Matrix',
    desc: `4-column matrix showcasing ${skills.length} skills across IA & Datos, Lenguajes & Web, DevOps & Cloud, and Bases de Datos.`,
    style,
    body,
  });
}
