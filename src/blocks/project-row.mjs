/**
 * @fileoverview Clickable brutalist project row block (`960x136`).
 * Renders one project per SVG so `README.md` can wrap each block in an
 * independent `<a href="...">` pointing to the project's demo or repository.
 */

import { CANVAS_WIDTH, FONT_STACKS, resolveTone } from '../theme.mjs';
import { escapeXml, renderSvgDocument, truncateText, wrapText } from '../svg-utils.mjs';

/** Canonical height of each project row in pixels. */
export const PROJECT_ROW_HEIGHT = 136;

/**
 * Renders an individual brutalist project row SVG.
 *
 * @param {Object} project - Project record from portfolio API.
 * @param {import('../theme.mjs').ThemePalette} theme - Active theme palette.
 * @param {number} [index=0] - Zero-based display index.
 * @returns {string} Complete SVG markup for the project row.
 */
export function renderProjectRow(project, theme, index = 0) {
  const tone = resolveTone(theme, project.tone);
  const code = truncateText(project.code || `PR-0${index + 1}`, 10).toUpperCase();
  const title = truncateText(project.title || project.t || 'Proyecto', 54);
  const status = truncateText(project.st || 'activo', 20).toUpperCase();
  const area = truncateText(project.area || 'ingeniería', 34).toUpperCase();
  const descLines = wrapText(project.description || project.d || '', 96, 2);
  const rawTags = Array.isArray(project.tags)
    ? project.tags
    : Array.isArray(project.s)
      ? project.s
      : [];
  const tags = rawTags.slice(0, 6).map((t) => truncateText(String(t), 18));

  const style = `    .display { font-family: ${FONT_STACKS.display}; }
    .sans { font-family: ${FONT_STACKS.sans}; }
    .mono { font-family: ${FONT_STACKS.mono}; }`;

  // Measure status pill dynamically based on character length
  const statusPillW = Math.max(96, status.length * 7.2 + 22);
  const statusPillX = CANVAS_WIDTH - 24 - statusPillW;

  // Render up to 6 tech tags left-to-right
  let tagX = 104;
  const tagChips = tags
    .map((tag) => {
      const chipW = Math.max(46, Math.round(tag.length * 6.4 + 16));
      if (tagX + chipW > CANVAS_WIDTH - 148) return '';
      const x = tagX;
      tagX += chipW + 8;
      return `  <rect x="${x}" y="102" width="${chipW}" height="20" fill="${theme.chipBg}" stroke="${theme.chipStroke}" stroke-width="1"/>
  <text x="${x + 8}" y="115.5" class="mono" font-size="9.5" font-weight="600" fill="${theme.inkSoft}">${escapeXml(tag)}</text>`;
    })
    .filter(Boolean)
    .join('\n');

  const descSvg = descLines
    .map(
      (line, idx) =>
        `  <text x="104" y="${66 + idx * 16}" class="sans" font-size="12" fill="${theme.inkSoft}">${escapeXml(line)}</text>`
    )
    .join('\n');

  const body = `  <!-- Row background and brutalist border -->
  <rect x="0.5" y="0.5" width="${CANVAS_WIDTH - 1}" height="${PROJECT_ROW_HEIGHT - 1}" fill="${theme.bg}" stroke="${theme.rule}" stroke-width="1"/>

  <!-- Left tone accent bar -->
  <rect x="0" y="0" width="6" height="${PROJECT_ROW_HEIGHT}" fill="${tone.accent}"/>

  <!-- Left index/code column -->
  <rect x="6" y="0.5" width="80" height="${PROJECT_ROW_HEIGHT - 1}" fill="${theme.bgAlt}"/>
  <line x1="86" y1="0" x2="86" y2="${PROJECT_ROW_HEIGHT}" stroke="${theme.rule}" stroke-width="1"/>
  <text x="46" y="34" text-anchor="middle" class="mono" font-size="9.5" letter-spacing="1.2" fill="${theme.dim}">PROJ</text>
  <text x="46" y="64" text-anchor="middle" class="display" font-size="20" font-weight="900" letter-spacing="0.8" fill="${tone.accent}">${escapeXml(code)}</text>
  <line x1="22" y1="78" x2="70" y2="78" stroke="${theme.rule}" stroke-width="1"/>
  <text x="46" y="98" text-anchor="middle" class="mono" font-size="9" letter-spacing="1.0" fill="${theme.dim}">${escapeXml((project.tone || 'core').toUpperCase())}</text>

  <!-- Top metadata row: Title + Status pill -->
  <text x="104" y="31" class="sans" font-size="17" font-weight="800" fill="${theme.ink}">${escapeXml(title)}</text>
  <text x="104" y="47" class="mono" font-size="10" font-weight="700" letter-spacing="1.2" fill="${tone.accent}">${escapeXml(area)}</text>

  <rect x="${statusPillX}" y="16" width="${statusPillW}" height="21" fill="${theme.chipBg}" stroke="${tone.accent}" stroke-width="1"/>
  <rect x="${statusPillX + 8}" y="23.5" width="6" height="6" fill="${tone.accent}"/>
  <text x="${statusPillX + 20}" y="30" class="mono" font-size="9.5" font-weight="700" letter-spacing="1.0" fill="${tone.accent}">${escapeXml(status)}</text>

  <!-- 2-line wrapped description -->
${descSvg}

  <!-- Tech stack tags -->
${tagChips}

  <!-- Right CTA badge -->
  <rect x="${CANVAS_WIDTH - 124}" y="99" width="100" height="24" fill="${tone.accent}"/>
  <text x="${CANVAS_WIDTH - 74}" y="114.5" text-anchor="middle" class="mono" font-size="10.5" font-weight="800" letter-spacing="1.2" fill="${theme.bg}">OPEN -&gt;</text>`;

  return renderSvgDocument({
    height: PROJECT_ROW_HEIGHT,
    title: `${code} ${title}`,
    desc: `${area} — ${project.description || project.d || ''}`,
    style,
    body,
  });
}
