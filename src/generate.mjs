/**
 * @fileoverview Main generator entrypoint for the Xraight Brutalist Synthwave
 * GitHub Profile README. Fetches live data from `https://butzmann.dev/api/portfolio`
 * with automatic fallback to `data/portfolio-fallback.json`, renders `dark` and
 * `light` SVG block suites, and compiles `README.md`.
 */

import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { THEMES } from './theme.mjs';
import { escapeXml } from './svg-utils.mjs';
import { renderStrip } from './blocks/strip.mjs';
import { renderHero } from './blocks/hero.mjs';
import { renderMarquee } from './blocks/marquee.mjs';
import { renderNotes } from './blocks/notes.mjs';
import { renderProjectRow } from './blocks/project-row.mjs';
import { renderStack } from './blocks/stack.mjs';
import { renderFooter } from './blocks/footer.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const FALLBACK_PATH = path.join(ROOT_DIR, 'data', 'portfolio-fallback.json');
const ASSETS_DIR = path.join(ROOT_DIR, 'assets');
const README_PATH = path.join(ROOT_DIR, 'README.md');

const DEFAULT_API_URL = 'https://butzmann.dev/api/portfolio';
const PORTFOLIO_WEB_URL = 'https://butzmann.dev';

/**
 * Normalizes a string into a safe lowercase filename slug.
 *
 * @param {string} value - Raw code or identifier.
 * @returns {string} Filesystem-safe slug.
 */
export function slugify(value) {
  return String(value ?? 'item')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'item';
}

/**
 * Validates that a parsed portfolio payload contains the minimum required
 * sections (`profile`, `projects`, `skills`).
 *
 * @param {unknown} payload - Parsed JSON candidate.
 * @returns {boolean} True when payload has valid structure.
 */
export function isValidPortfolioPayload(payload) {
  return Boolean(
    payload &&
      typeof payload === 'object' &&
      payload.profile &&
      typeof payload.profile === 'object' &&
      Array.isArray(payload.projects) &&
      Array.isArray(payload.skills)
  );
}

/**
 * Fetches live portfolio JSON from `butzmann.dev`, falling back to
 * `data/portfolio-fallback.json` if the network is unavailable or invalid.
 *
 * @param {string} [apiUrl=DEFAULT_API_URL] - Portfolio API endpoint.
 * @returns {Promise<{ data: Object, source: 'live' | 'fallback' }>} Loaded portfolio data and source tag.
 */
export async function loadPortfolioData(apiUrl = process.env.PORTFOLIO_API_URL || DEFAULT_API_URL) {
  try {
    const response = await fetch(apiUrl, {
      headers: { Accept: 'application/json', 'User-Agent': 'xraight-readme-generator/1.0' },
      signal: AbortSignal.timeout(8000),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status} ${response.statusText}`);
    }

    const json = await response.json();
    if (!isValidPortfolioPayload(json)) {
      throw new Error('Portfolio API returned an unexpected schema');
    }

    return { data: json, source: 'live' };
  } catch (error) {
    console.warn(`[generate] Live fetch failed (${error.message}); using local fallback.`);
    const raw = await readFile(FALLBACK_PATH, 'utf8');
    const fallback = JSON.parse(raw);
    if (!isValidPortfolioPayload(fallback)) {
      throw new Error(`Invalid fallback payload at ${FALLBACK_PATH}`);
    }
    return { data: fallback, source: 'fallback' };
  }
}

/**
 * Removes existing `.svg` files in a theme output directory so deleted
 * projects do not leave stale assets behind.
 *
 * @param {string} dirPath - Theme asset directory path.
 * @returns {Promise<void>}
 */
async function cleanSvgDirectory(dirPath) {
  await mkdir(dirPath, { recursive: true });
  const entries = await readdir(dirPath);
  await Promise.all(
    entries
      .filter((name) => name.endsWith('.svg'))
      .map((name) => rm(path.join(dirPath, name), { force: true }))
  );
}

/**
 * Builds a GitHub-compatible `<picture>` block with `prefers-color-scheme`
 * dark/light switching and optional hyperlink wrapper.
 *
 * @param {Object} options - Picture block configuration.
 * @param {string} options.filename - Relative SVG filename inside `assets/<theme>/`.
 * @param {string} options.alt - Accessible alternative text.
 * @param {string} [options.href] - Optional destination URL.
 * @returns {string} HTML block snippet.
 */
function buildPictureBlock({ filename, alt, href }) {
  const safeAlt = escapeXml(alt);
  const picture = `<picture><source media="(prefers-color-scheme: dark)" srcset="./assets/dark/${filename}"><source media="(prefers-color-scheme: light)" srcset="./assets/light/${filename}"><img alt="${safeAlt}" src="./assets/dark/${filename}" width="960"></picture>`;
  if (href) {
    return `<a href="${escapeXml(href)}">${picture}</a>`;
  }
  return picture;
}

/**
 * Resolves the best clickable destination URL for a portfolio project.
 *
 * @param {Object} project - Project record.
 * @param {Object} profile - Profile record.
 * @returns {string} External HTTPS URL.
 */
function resolveProjectUrl(project, profile) {
  const candidates = [project.demo_url, project.repo_url, profile.github_url, PORTFOLIO_WEB_URL];
  for (const url of candidates) {
    if (typeof url === 'string' && /^https?:\/\//i.test(url.trim())) {
      return url.trim();
    }
  }
  return PORTFOLIO_WEB_URL;
}

/**
 * Compiles the full `README.md` containing flush-stacked `<picture>` blocks
 * and a collapsible `<details>` plain-text fallback for screen readers and
 * minimal text clients.
 *
 * @param {Object} data - Portfolio payload.
 * @param {Array<{ project: Object, filename: string }>} projectEntries - Ordered rendered project entries.
 * @returns {string} Complete `README.md` contents.
 */
export function buildReadme(data, projectEntries) {
  const profile = data.profile ?? {};
  const skills = Array.isArray(data.skills) ? data.skills : [];

  const blocks = [
    buildPictureBlock({
      filename: 'strip.svg',
      alt: `${profile.handle || '@Xraight'} — Telemetry strip (${profile.open_to || 'Available'})`,
    }),
    buildPictureBlock({
      filename: 'hero.svg',
      alt: `${profile.name || 'Sergio Jaziel Butzmann Martínez'} — ${profile.role || 'AI & ML Engineer'}`,
    }),
    buildPictureBlock({
      filename: 'marquee.svg',
      alt: `Highlights: ${(profile.site_content?.ticker_items || []).join(', ')}`,
    }),
    buildPictureBlock({
      filename: 'notes.svg',
      alt: `Field notes — ${profile.fact_base || 'Monterrey, N.L.'} · ${profile.fact_career || 'FIME UANL'}`,
    }),
    ...projectEntries.map(({ project, filename }) =>
      buildPictureBlock({
        filename,
        alt: `${project.code || 'PROJ'}: ${project.title || project.t} (${project.st || 'active'})`,
        href: resolveProjectUrl(project, profile),
      })
    ),
    buildPictureBlock({
      filename: 'stack.svg',
      alt: `Technical Stack Bento Matrix (${skills.length} skills across 4 domains)`,
    }),
    buildPictureBlock({
      filename: 'footer.svg',
      alt: 'Visit butzmann.dev full interactive portfolio',
      href: PORTFOLIO_WEB_URL,
    }),
  ];

  const projectLinksMarkdown = projectEntries
    .map(({ project }) => {
      const url = resolveProjectUrl(project, profile);
      const code = project.code || 'PROJ';
      const title = project.title || project.t || 'Proyecto';
      const desc = project.description || project.d || '';
      return `- **${code} — [${title}](${url})** (${project.st || 'activo'}): ${desc}`;
    })
    .join('\n');

  const skillSummary = skills.map((s) => s.name).join(' · ');

  return `<!-- Auto-generated by src/generate.mjs. Do not edit manually. -->
<div align="center">
${blocks.join('<br/>\n')}
</div>

<details>
<summary>Quick Links &amp; Plain-Text Profile (Screen Reader / Text Fallback)</summary>

### ${profile.name || 'Sergio Jaziel Butzmann Martínez'} (${profile.handle || '@Xraight'})
- **Role**: ${profile.role || ''}
- **Focus**: ${profile.current_activity || ''} · ${profile.team || ''}
- **Base**: ${profile.fact_base || 'Monterrey, N.L.'} · **Availability**: ${profile.open_to || ''}
- **Portfolio**: [butzmann.dev](${PORTFOLIO_WEB_URL}) · **GitHub**: [github.com/Xraight](${profile.github_url || 'https://github.com/Xraight'}) · **LinkedIn**: [sergio-butzmann](${profile.linkedin_url || 'https://linkedin.com/in/sergio-butzmann'}) · **X**: [@xraight](${profile.twitter_url || 'https://x.com/xraight'}) · **Email**: ${profile.email || ''}

### Featured Projects
${projectLinksMarkdown}

### Technical Stack
${skillSummary}

</details>
`;
}

/**
 * Generates all `dark` and `light` SVGs and writes `README.md`.
 *
 * @returns {Promise<{ source: string, generatedFiles: string[] }>} Generation summary.
 */
export async function generateAll() {
  const { data, source } = await loadPortfolioData();
  const timestamp = process.env.BUILD_TIMESTAMP
    ? new Date(process.env.BUILD_TIMESTAMP)
    : new Date();

  const sortedProjects = [...(data.projects ?? [])].sort(
    (a, b) => (a.sort_order ?? 99) - (b.sort_order ?? 99)
  );

  const projectEntries = sortedProjects.map((project, index) => ({
    project,
    index,
    filename: `project-${slugify(project.code || project.id || `item-${index + 1}`)}.svg`,
  }));

  const generatedFiles = [];

  for (const theme of Object.values(THEMES)) {
    const outDir = path.join(ASSETS_DIR, theme.id);
    await cleanSvgDirectory(outDir);

    const files = [
      { name: 'strip.svg', content: renderStrip(data, theme, timestamp) },
      { name: 'hero.svg', content: renderHero(data, theme) },
      { name: 'marquee.svg', content: renderMarquee(data, theme) },
      { name: 'notes.svg', content: renderNotes(data, theme) },
      ...projectEntries.map(({ project, index, filename }) => ({
        name: filename,
        content: renderProjectRow(project, theme, index),
      })),
      { name: 'stack.svg', content: renderStack(data, theme) },
      { name: 'footer.svg', content: renderFooter(data, theme) },
    ];

    for (const file of files) {
      const targetPath = path.join(outDir, file.name);
      await writeFile(targetPath, file.content, 'utf8');
      generatedFiles.push(path.relative(ROOT_DIR, targetPath));
    }
  }

  const readme = buildReadme(data, projectEntries);
  await writeFile(README_PATH, readme, 'utf8');

  return { source, generatedFiles };
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
  const { source, generatedFiles } = await generateAll();
  console.log(
    `[generate] Completed using ${source} data. Wrote ${generatedFiles.length} SVGs and README.md.`
  );
}
