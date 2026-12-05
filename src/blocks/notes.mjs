/**
 * @fileoverview Field Notes & OutRun Suncard block (`960x220`).
 * Left 65% (`624px`): Pastel paper editorial card (`#f7dbe8 -> #e4d4f6 -> #c9e7ef`)
 * with dark `#1a1719` ink, field notes, and 4 key-value facts (`BASE`,
 * `CARRERA`, `IDIOMAS`, `EDICIÓN`).
 * Right 35% (`336px`): OutRun Suncard featuring a striped sunset disc and
 * glowing horizon grid.
 */

import { CANVAS_WIDTH, FONT_STACKS } from '../theme.mjs';
import { escapeXml, renderSvgDocument, truncateText, wrapText } from '../svg-utils.mjs';

/** Canonical height of the Notes & Suncard block in pixels. */
export const NOTES_HEIGHT = 220;

/** Width of the left pastel editorial note card (65% of 960px). */
const LEFT_WIDTH = 624;

/** Width of the right OutRun suncard panel (35% of 960px). */
const RIGHT_WIDTH = CANVAS_WIDTH - LEFT_WIDTH;

/**
 * Renders the OutRun perspective grid lines for the right suncard panel.
 *
 * @param {import('../theme.mjs').ThemePalette} theme - Active theme palette.
 * @returns {string} SVG `<g>` markup for the horizon grid.
 */
function buildSuncardGrid(theme) {
  const horizonY = 148;
  const centerX = LEFT_WIDTH + RIGHT_WIDTH / 2;
  const lines = [];

  // Horizontal perspective lines accelerating toward the bottom edge
  const yOffsets = [0, 8, 18, 30, 46, 66];
  for (const dy of yOffsets) {
    const y = horizonY + dy;
    lines.push(
      `    <line x1="${LEFT_WIDTH + 1}" y1="${y}" x2="${CANVAS_WIDTH - 1}" y2="${y}" stroke="${theme.gridLine}" stroke-width="0.9" opacity="0.72"/>`
    );
  }

  // Radiating perspective diagonals
  for (let i = -5; i <= 5; i += 1) {
    const topX = centerX + i * 24;
    const botX = centerX + i * 68;
    lines.push(
      `    <line x1="${topX}" y1="${horizonY}" x2="${botX}" y2="${NOTES_HEIGHT - 1}" stroke="${theme.gridLine}" stroke-width="0.9" opacity="0.62"/>`
    );
  }

  return `  <g clip-path="url(#suncardClip)">
${lines.join('\n')}
  </g>`;
}

/**
 * Renders the Notes + OutRun Suncard SVG block.
 *
 * @param {Object} data - Portfolio payload.
 * @param {Object} data.profile - Profile object with fact fields and `site_content`.
 * @param {import('../theme.mjs').ThemePalette} theme - Active theme palette.
 * @returns {string} Complete SVG markup for the notes block.
 */
export function renderNotes(data, theme) {
  const profile = data.profile ?? {};
  const siteContent = profile.site_content ?? {};
  const noteIntro =
    siteContent.branding_meta && siteContent.projects_meta
      ? `${siteContent.projects_meta} · ${siteContent.branding_meta}. Construyendo infraestructura resiliente, pipelines RAG y sistemas visuales de alto contraste.`
      : 'Construyendo infraestructura resiliente, pipelines RAG y sistemas visuales de alto contraste desde Monterrey.';

  const noteLines = wrapText(noteIntro, 74, 2);

  const facts = [
    { label: 'BASE', value: truncateText(profile.fact_base || 'Monterrey, N.L.', 30) },
    { label: 'CARRERA', value: truncateText(profile.fact_career || 'Ing. en IA (FIME UANL)', 44) },
    { label: 'IDIOMAS', value: truncateText(profile.fact_languages || 'Español · Inglés', 32) },
    {
      label: 'EDICIÓN',
      value: truncateText(
        `${siteContent.hero_edition || 'AI & ML Engineer'} · ${profile.fact_generation || '2026'}`,
        42
      ),
    },
  ];

  const defs = `    <linearGradient id="pastelPaper" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${theme.paperGradStart}"/>
      <stop offset="52%" stop-color="${theme.paperGradMid}"/>
      <stop offset="100%" stop-color="${theme.paperGradEnd}"/>
    </linearGradient>
    <linearGradient id="outrunSun" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${theme.sunTop}"/>
      <stop offset="52%" stop-color="${theme.sunMid}"/>
      <stop offset="100%" stop-color="${theme.sunBottom}"/>
    </linearGradient>
    <linearGradient id="sunSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#0f0a1a"/>
      <stop offset="68%" stop-color="${theme.sunCardBg}"/>
      <stop offset="100%" stop-color="#3a1746"/>
    </linearGradient>
    <clipPath id="suncardClip">
      <rect x="${LEFT_WIDTH + 1}" y="1" width="${RIGHT_WIDTH - 2}" height="${NOTES_HEIGHT - 2}"/>
    </clipPath>`;

  const style = `    .display { font-family: ${FONT_STACKS.display}; }
    .sans { font-family: ${FONT_STACKS.sans}; }
    .mono { font-family: ${FONT_STACKS.mono}; }`;

  const noteSvg = noteLines
    .map(
      (line, idx) =>
        `  <text x="26" y="${74 + idx * 18}" class="sans" font-size="12.5" font-weight="600" fill="${theme.paperInk}">${escapeXml(line)}</text>`
    )
    .join('\n');

  // 2x2 fact grid inside pastel paper card
  const factCells = facts
    .map((fact, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const x = col === 0 ? 26 : 326;
      const y = row === 0 ? 124 : 172;
      return `  <line x1="${x}" y1="${y - 10}" x2="${x + 272}" y2="${y - 10}" stroke="${theme.paperRule}" stroke-width="1"/>
  <text x="${x}" y="${y + 4}" class="mono" font-size="9.5" font-weight="700" letter-spacing="1.4" fill="${theme.paperDim}">${escapeXml(fact.label)}</text>
  <text x="${x}" y="${y + 22}" class="mono" font-size="11.5" font-weight="700" fill="${theme.paperInk}">${escapeXml(fact.value)}</text>`;
    })
    .join('\n');

  const sunCx = LEFT_WIDTH + RIGHT_WIDTH / 2;
  const sunCy = 104;
  const sunR = 54;

  const body = `  <!-- Left 65%: Pastel editorial paper card -->
  <rect x="0.5" y="0.5" width="${LEFT_WIDTH - 1}" height="${NOTES_HEIGHT - 1}" fill="url(#pastelPaper)" stroke="${theme.rule}" stroke-width="1"/>
  <rect x="26" y="20" width="128" height="20" fill="${theme.paperInk}"/>
  <text x="36" y="33.5" class="mono" font-size="10" font-weight="700" letter-spacing="1.4" fill="${theme.paperGradStart}">FIELD NOTES // 01</text>
  <text x="${LEFT_WIDTH - 24}" y="33.5" text-anchor="end" class="mono" font-size="10" font-weight="700" letter-spacing="1.1" fill="${theme.paperDim}">ARCHIVO EDITORIAL</text>

${noteSvg}
${factCells}

  <!-- Right 35%: OutRun Suncard -->
  <rect x="${LEFT_WIDTH + 0.5}" y="0.5" width="${RIGHT_WIDTH - 1}" height="${NOTES_HEIGHT - 1}" fill="url(#sunSky)" stroke="${theme.rule}" stroke-width="1"/>

  <!-- Striped synthwave sunset disc -->
  <circle cx="${sunCx}" cy="${sunCy}" r="${sunR}" fill="url(#outrunSun)" clip-path="url(#suncardClip)"/>
  <g clip-path="url(#suncardClip)">
    <rect x="${sunCx - sunR - 2}" y="${sunCy + 6}" width="${sunR * 2 + 4}" height="3" fill="${theme.sunCardBg}"/>
    <rect x="${sunCx - sunR - 2}" y="${sunCy + 15}" width="${sunR * 2 + 4}" height="4" fill="${theme.sunCardBg}"/>
    <rect x="${sunCx - sunR - 2}" y="${sunCy + 25}" width="${sunR * 2 + 4}" height="5" fill="${theme.sunCardBg}"/>
    <rect x="${sunCx - sunR - 2}" y="${sunCy + 36}" width="${sunR * 2 + 4}" height="6" fill="${theme.sunCardBg}"/>
    <rect x="${sunCx - sunR - 2}" y="${sunCy + 47}" width="${sunR * 2 + 4}" height="10" fill="${theme.sunCardBg}"/>
  </g>

  <!-- Horizon neon glow and grid -->
  <line x1="${LEFT_WIDTH + 1}" y1="148" x2="${CANVAS_WIDTH - 1}" y2="148" stroke="${theme.neon}" stroke-width="2"/>
${buildSuncardGrid(theme)}

  <!-- Suncard corner telemetry -->
  <text x="${LEFT_WIDTH + 16}" y="26" class="mono" font-size="9.5" font-weight="700" letter-spacing="1.3" fill="${theme.sodium}">OUTRUN // 84</text>
  <text x="${CANVAS_WIDTH - 16}" y="26" text-anchor="end" class="mono" font-size="9.5" letter-spacing="1.1" fill="${theme.teal}">SYNTH.FM</text>
  <text x="${LEFT_WIDTH + 16}" y="${NOTES_HEIGHT - 14}" class="mono" font-size="9.5" letter-spacing="1.1" fill="#ece6da">MONTERREY NIGHT DRIVE</text>`;

  return renderSvgDocument({
    height: NOTES_HEIGHT,
    title: 'Field notes and OutRun suncard',
    desc: `Base: ${facts[0].value}. Career: ${facts[1].value}. Languages: ${facts[2].value}.`,
    defs,
    style,
    body,
  });
}
