/**
 * @fileoverview Brutalist Synthwave Hero block (`960x350`).
 * Left column (`370px`): RainWindow scene with deterministic skyline, glowing
 * windows, CSS-animated falling rain streaks, subtle grain, and Monterrey
 * coordinates. Right column (`590px`): edition eyebrow, monumental stacked
 * display title with dusk gradient, role, wrapped bio, and 4-row hairline
 * `status-dl` telemetry table.
 */

import { CANVAS_WIDTH, FONT_STACKS } from '../theme.mjs';
import {
  escapeXml,
  renderGrainDefs,
  renderSvgDocument,
  seededRandom,
  truncateText,
  wrapText,
} from '../svg-utils.mjs';

/** Canonical height of the Hero block in pixels. */
export const HERO_HEIGHT = 350;

/** Split column width for the left RainWindow viewport. */
const LEFT_WIDTH = 370;

/**
 * Generates deterministic skyline silhouettes and glowing window rectangles
 * for the RainWindow viewport.
 *
 * @param {import('../theme.mjs').ThemePalette} theme - Active theme palette.
 * @returns {string} SVG `<g>` markup for the city skyline and windows.
 */
function buildSkyline(theme) {
  const rand = seededRandom(202604);
  const backBuildings = [];
  const frontBuildings = [];
  const windows = [];

  // Distant background skyline
  let bx = 14;
  while (bx < LEFT_WIDTH - 14) {
    const bw = 22 + Math.floor(rand() * 28);
    const bh = 85 + Math.floor(rand() * 115);
    const by = HERO_HEIGHT - 16 - bh;
    backBuildings.push(
      `      <rect x="${bx}" y="${by}" width="${bw}" height="${bh}" fill="${theme.buildingBack}"/>`
    );
    bx += bw + 4;
  }

  // Foreground brutalist towers + glowing windows
  let fx = 16;
  const windowPalette = [theme.sodium, theme.neon, theme.teal, theme.violet];
  while (fx < LEFT_WIDTH - 24) {
    const fw = 28 + Math.floor(rand() * 34);
    const fh = 64 + Math.floor(rand() * 136);
    const fy = HERO_HEIGHT - 16 - fh;
    const clampedW = Math.min(fw, LEFT_WIDTH - 16 - fx);

    frontBuildings.push(
      `      <rect x="${fx}" y="${fy}" width="${clampedW}" height="${fh}" fill="${theme.buildingFill}" stroke="${theme.ruleStrong}" stroke-width="0.6"/>`
    );

    // Roof antenna on taller towers
    if (fh > 145 && clampedW >= 32) {
      const ax = fx + Math.floor(clampedW / 2);
      frontBuildings.push(
        `      <line x1="${ax}" y1="${fy}" x2="${ax}" y2="${fy - 16}" stroke="${theme.neon}" stroke-width="1" opacity="0.75"/>`
      );
      frontBuildings.push(
        `      <rect x="${ax - 1.5}" y="${fy - 18}" width="3" height="3" fill="${theme.neon}"/>`
      );
    }

    // Lit window grid
    for (let wy = fy + 10; wy < HERO_HEIGHT - 34; wy += 12) {
      for (let wx = fx + 6; wx < fx + clampedW - 8; wx += 9) {
        if (rand() > 0.56) {
          const color = windowPalette[Math.floor(rand() * windowPalette.length)];
          const opacity = (0.35 + rand() * 0.55).toFixed(2);
          windows.push(
            `      <rect x="${wx}" y="${wy}" width="4" height="6" fill="${color}" opacity="${opacity}"/>`
          );
        }
      }
    }

    fx += clampedW + 5;
  }

  return `    <g clip-path="url(#rainClip)">
      ${backBuildings.join('\n')}
      ${frontBuildings.join('\n')}
      ${windows.join('\n')}
    </g>`;
}

/**
 * Generates deterministic CSS-animated falling rain streaks inside the
 * RainWindow viewport.
 *
 * @param {import('../theme.mjs').ThemePalette} theme - Active theme palette.
 * @returns {string} SVG `<g>` markup containing animated rain lines.
 */
function buildRainStreaks(theme) {
  const rand = seededRandom(88421);
  const streaks = [];

  for (let i = 0; i < 34; i += 1) {
    const x = 18 + Math.floor(rand() * (LEFT_WIDTH - 36));
    const y = -40 + Math.floor(rand() * (HERO_HEIGHT - 20));
    const len = 16 + Math.floor(rand() * 28);
    const opacity = (0.18 + rand() * 0.42).toFixed(2);
    const group = (i % 3) + 1;
    const stroke = i % 5 === 0 ? theme.neon : theme.rainStroke;

    streaks.push(
      `      <line class="rain-g${group}" x1="${x}" y1="${y}" x2="${x - 4}" y2="${y + len}" stroke="${stroke}" stroke-width="1" opacity="${opacity}"/>`
    );
  }

  return `    <g clip-path="url(#rainClip)">
      ${streaks.join('\n')}
    </g>`;
}

/**
 * Splits a full name into two monumental display lines.
 *
 * @param {string} fullName - Person's full name.
 * @returns {[string, string]} Pair of uppercase display lines.
 */
function splitDisplayName(fullName) {
  const tokens = String(fullName || 'SERGIO JAZIEL BUTZMANN MARTÍNEZ')
    .trim()
    .toUpperCase()
    .split(/\s+/);
  if (tokens.length <= 2) {
    return [tokens[0] || 'SERGIO', tokens[1] || 'BUTZMANN'];
  }
  return [tokens.slice(0, 2).join(' '), tokens.slice(2).join(' ')];
}

/**
 * Renders the split brutalist Hero SVG block.
 *
 * @param {Object} data - Portfolio payload.
 * @param {Object} data.profile - Profile object from portfolio API.
 * @param {import('../theme.mjs').ThemePalette} theme - Active theme palette.
 * @returns {string} Complete SVG markup for the hero block.
 */
export function renderHero(data, theme) {
  const profile = data.profile ?? {};
  const siteContent = profile.site_content ?? {};
  const edition = truncateText(siteContent.hero_edition || 'AI & ML Engineer', 34).toUpperCase();
  const [line1, line2] = splitDisplayName(profile.name);
  const role = truncateText(
    profile.role || 'Ingeniería en Inteligencia Artificial · CIAO & Tech Lead',
    82
  );
  const bioLines = wrapText(profile.bio || '', 68, 3);

  const statusRows = [
    { label: 'ENFOQUE', value: truncateText(profile.current_activity || 'AI & Full-Stack', 52), accent: theme.neon },
    { label: 'EQUIPO', value: truncateText(profile.team || 'USAIGE · FIME UANL', 52), accent: theme.teal },
    { label: 'LIGA', value: truncateText(profile.league || 'IEEE & IEEE CS', 52), accent: theme.violet },
    { label: 'DISPONIBLE', value: truncateText(profile.open_to || 'Medio Tiempo', 52), accent: theme.sodium },
  ];

  const defs = `    <linearGradient id="rainSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${theme.rainSkyTop}"/>
      <stop offset="62%" stop-color="${theme.rainSkyMid}"/>
      <stop offset="100%" stop-color="${theme.rainSkyBottom}"/>
    </linearGradient>
    <linearGradient id="duskTitle" x1="0" y1="0" x2="1" y2="0.25">
      <stop offset="0%" stop-color="${theme.heroGradStart}"/>
      <stop offset="56%" stop-color="${theme.heroGradMid}"/>
      <stop offset="100%" stop-color="${theme.heroGradEnd}"/>
    </linearGradient>
    <linearGradient id="rainSunGlow" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${theme.sodium}" stop-opacity="0.88"/>
      <stop offset="55%" stop-color="${theme.neon}" stop-opacity="0.72"/>
      <stop offset="100%" stop-color="${theme.violet}" stop-opacity="0.1"/>
    </linearGradient>
    <clipPath id="rainClip">
      <rect x="14" y="14" width="${LEFT_WIDTH - 28}" height="${HERO_HEIGHT - 28}"/>
    </clipPath>
    ${renderGrainDefs('heroGrain')}`;

  const style = `    .display { font-family: ${FONT_STACKS.display}; }
    .sans { font-family: ${FONT_STACKS.sans}; }
    .mono { font-family: ${FONT_STACKS.mono}; }
    @keyframes rainFallA {
      0% { transform: translate(0px, -45px); }
      100% { transform: translate(-18px, 340px); }
    }
    @keyframes rainFallB {
      0% { transform: translate(0px, -85px); }
      100% { transform: translate(-22px, 340px); }
    }
    @keyframes rainFallC {
      0% { transform: translate(0px, -20px); }
      100% { transform: translate(-15px, 340px); }
    }
    .rain-g1 { animation: rainFallA 1.7s linear infinite; }
    .rain-g2 { animation: rainFallB 2.3s linear infinite; }
    .rain-g3 { animation: rainFallC 1.35s linear infinite; }`;

  const rightX = LEFT_WIDTH + 28;
  const rightW = CANVAS_WIDTH - rightX - 24;

  const bioSvg = bioLines
    .map(
      (line, idx) =>
        `  <text x="${rightX}" y="${173 + idx * 17}" class="sans" font-size="12.5" fill="${theme.inkSoft}">${escapeXml(line)}</text>`
    )
    .join('\n');

  const statusStartY = 232;
  const statusRowH = 26;
  const statusSvg = statusRows
    .map((row, idx) => {
      const y = statusStartY + idx * statusRowH;
      return `  <line x1="${rightX}" y1="${y}" x2="${rightX + rightW}" y2="${y}" stroke="${theme.rule}" stroke-width="1"/>
  <rect x="${rightX}" y="${y + 10}" width="5" height="5" fill="${row.accent}"/>
  <text x="${rightX + 14}" y="${y + 16.5}" class="mono" font-size="10" font-weight="700" letter-spacing="1.2" fill="${theme.dim}">${escapeXml(row.label)}</text>
  <text x="${rightX + 124}" y="${y + 16.5}" class="mono" font-size="11" font-weight="600" fill="${theme.ink}">${escapeXml(row.value)}</text>`;
    })
    .join('\n');

  const body = `  <!-- Main canvas -->
  <rect x="0.5" y="0.5" width="${CANVAS_WIDTH - 1}" height="${HERO_HEIGHT - 1}" fill="${theme.bg}" stroke="${theme.rule}" stroke-width="1"/>
  <line x1="${LEFT_WIDTH}" y1="0" x2="${LEFT_WIDTH}" y2="${HERO_HEIGHT}" stroke="${theme.rule}" stroke-width="1"/>

  <!-- Left column: RainWindow viewport -->
  <rect x="14" y="14" width="${LEFT_WIDTH - 28}" height="${HERO_HEIGHT - 28}" fill="url(#rainSky)" stroke="${theme.ruleStrong}" stroke-width="1"/>

  <!-- Distant dusk moon/sun disc -->
  <circle cx="242" cy="128" r="54" fill="url(#rainSunGlow)" clip-path="url(#rainClip)"/>
  <g clip-path="url(#rainClip)" opacity="0.22">
    <line x1="14" y1="158" x2="${LEFT_WIDTH - 14}" y2="158" stroke="${theme.bg}" stroke-width="3"/>
    <line x1="14" y1="168" x2="${LEFT_WIDTH - 14}" y2="168" stroke="${theme.bg}" stroke-width="4"/>
    <line x1="14" y1="178" x2="${LEFT_WIDTH - 14}" y2="178" stroke="${theme.bg}" stroke-width="5"/>
  </g>

${buildSkyline(theme)}
${buildRainStreaks(theme)}

  <!-- Subtle film grain overlay inside RainWindow -->
  <rect x="14" y="14" width="${LEFT_WIDTH - 28}" height="${HERO_HEIGHT - 28}" filter="url(#heroGrain)" opacity="${theme.grainOpacity}" clip-path="url(#rainClip)"/>

  <!-- Window glass reflection and HUD overlay -->
  <rect x="22" y="22" width="128" height="20" fill="${theme.bgInset}" fill-opacity="0.82" stroke="${theme.teal}" stroke-width="0.8"/>
  <text x="30" y="35.5" class="mono" font-size="9.5" font-weight="700" letter-spacing="1.2" fill="${theme.teal}">CAM-01 // MTY</text>

  <rect x="22" y="${HERO_HEIGHT - 44}" width="${LEFT_WIDTH - 44}" height="22" fill="${theme.bgInset}" fill-opacity="0.84" stroke="${theme.ruleStrong}" stroke-width="0.8"/>
  <text x="30" y="${HERO_HEIGHT - 29.5}" class="mono" font-size="9.5" letter-spacing="1.0" fill="${theme.ink}">25.6866° N / 100.3161° W</text>
  <text x="${LEFT_WIDTH - 30}" y="${HERO_HEIGHT - 29.5}" text-anchor="end" class="mono" font-size="9.5" font-weight="700" fill="${theme.sodium}">RAIN.LOOP</text>

  <!-- Right column: Editorial masthead -->
  <rect x="${rightX}" y="22" width="164" height="20" fill="${theme.chipBg}" stroke="${theme.neon}" stroke-width="1"/>
  <text x="${rightX + 10}" y="35.5" class="mono" font-size="10" font-weight="700" letter-spacing="1.4" fill="${theme.neon}">${escapeXml(edition)}</text>
  <text x="${CANVAS_WIDTH - 24}" y="35.5" text-anchor="end" class="mono" font-size="10" letter-spacing="1.2" fill="${theme.dim}">ED. 2026 // FIME UANL</text>

  <!-- Monumental stacked display title -->
  <text x="${rightX}" y="87" class="display" font-size="37" font-weight="900" letter-spacing="1.5" fill="${theme.ink}">${escapeXml(line1)}</text>
  <text x="${rightX}" y="125" class="display" font-size="35" font-weight="900" letter-spacing="1.2" fill="url(#duskTitle)">${escapeXml(line2)}</text>

  <!-- Role and Bio -->
  <text x="${rightX}" y="148" class="mono" font-size="11" font-weight="700" letter-spacing="0.4" fill="${theme.teal}">${escapeXml(role)}</text>
${bioSvg}

  <!-- 4-row hairline status-dl -->
${statusSvg}
  <line x1="${rightX}" y1="${statusStartY + statusRows.length * statusRowH}" x2="${rightX + rightW}" y2="${statusStartY + statusRows.length * statusRowH}" stroke="${theme.rule}" stroke-width="1"/>`;

  return renderSvgDocument({
    height: HERO_HEIGHT,
    title: `${profile.name || 'Sergio Jaziel Butzmann Martínez'} — Brutalist Synthwave Hero`,
    desc: `${role}. ${profile.bio || ''}`,
    defs,
    style,
    body,
  });
}
