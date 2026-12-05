/**
 * @fileoverview Deterministic SVG and README integrity verifier.
 * Validates every generated SVG for XML well-formedness (balanced tags,
 * valid root `<svg>`, no unescaped `&`), absence of `<script` tags or inline
 * event handlers, file size under 150 KB, expected `viewBox="0 0 960 ..."`,
 * and confirms every asset referenced in `README.md` exists on disk.
 */

import { access, readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { CANVAS_WIDTH, THEMES } from './theme.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const ASSETS_DIR = path.join(ROOT_DIR, 'assets');
const README_PATH = path.join(ROOT_DIR, 'README.md');

/** Maximum permitted SVG file size in bytes (150 KB). */
const MAX_SVG_BYTES = 150 * 1024;

/**
 * Checks that an SVG string has no unescaped ampersands outside valid XML
 * character/entity references.
 *
 * @param {string} xml - Raw SVG string.
 * @returns {string[]} List of validation error messages.
 */
function checkUnescapedAmpersands(xml) {
  const errors = [];
  const unescapedAmp = /&(?!(?:amp|lt|gt|quot|apos|#\d+|#x[0-9a-fA-F]+);)/g;
  const match = unescapedAmp.exec(xml);
  if (match) {
    errors.push(`Unescaped "&" found near index ${match.index}`);
  }
  return errors;
}

/**
 * Validates XML tag balance and nesting using a strict stack-based tag parser.
 * Comments are stripped and `<style>` inner CSS text is validated to contain
 * no raw angle brackets before parsing element tags.
 *
 * @param {string} xml - Raw SVG string.
 * @returns {string[]} List of structural XML errors.
 */
function checkBalancedXmlTags(xml) {
  const errors = [];

  // Strip XML comments
  let cleaned = xml.replace(/<!--[\s\S]*?-->/g, '');

  // Ensure <style> blocks contain no raw < or > that break XML parsing
  cleaned = cleaned.replace(/<style\b[^>]*>([\s\S]*?)<\/style>/g, (full, cssText) => {
    if (/[<>]/.test(cssText)) {
      errors.push('<style> block contains raw "<" or ">" characters');
    }
    return '<style></style>';
  });

  const tagRegex = /<\/?([a-zA-Z_][\w:.-]*)(?:\s+[^<>]*?)?\/?>/g;
  const stack = [];
  let match;

  while ((match = tagRegex.exec(cleaned)) !== null) {
    const rawTag = match[0];
    const tagName = match[1];

    if (rawTag.startsWith('</')) {
      const expected = stack.pop();
      if (expected !== tagName) {
        errors.push(`Mismatched closing tag </${tagName}> (expected </${expected || 'none'}>)`);
        return errors;
      }
    } else if (!rawTag.endsWith('/>')) {
      stack.push(tagName);
    }
  }

  if (stack.length > 0) {
    errors.push(`Unclosed XML tag(s): ${stack.join(', ')}`);
  }

  return errors;
}

/**
 * Validates a single SVG file against security, size, viewport, and XML rules.
 *
 * @param {string} filePath - Absolute path to the SVG file.
 * @returns {Promise<{ relativePath: string, bytes: number, viewBox: string, errors: string[] }>} Validation report.
 */
export async function verifySvgFile(filePath) {
  const relativePath = path.relative(ROOT_DIR, filePath);
  const errors = [];
  const info = await stat(filePath);
  const bytes = info.size;
  const content = await readFile(filePath, 'utf8');
  const trimmed = content.trim();

  if (bytes === 0) {
    errors.push('File is empty');
  }
  if (bytes >= MAX_SVG_BYTES) {
    errors.push(`File size ${bytes} bytes exceeds 150 KB limit (${MAX_SVG_BYTES})`);
  }
  if (!trimmed.startsWith('<svg ') || !trimmed.endsWith('</svg>')) {
    errors.push('Document must start with <svg ...> and end with </svg>');
  }
  if (/<script\b/i.test(content)) {
    errors.push('Forbidden <script> tag detected');
  }
  if (/\son[a-z]+\s*=/i.test(content)) {
    errors.push('Forbidden inline event handler attribute detected');
  }

  const viewBoxMatch = content.match(/viewBox="([^"]+)"/);
  const viewBox = viewBoxMatch ? viewBoxMatch[1] : 'missing';
  const expectedViewBox = new RegExp(`^0 0 ${CANVAS_WIDTH} \\d+$`);
  if (!expectedViewBox.test(viewBox)) {
    errors.push(`Unexpected viewBox="${viewBox}" (expected "0 0 ${CANVAS_WIDTH} <height>")`);
  }

  errors.push(...checkUnescapedAmpersands(content));
  errors.push(...checkBalancedXmlTags(content));

  return { relativePath, bytes, viewBox, errors };
}

/**
 * Extracts all local asset paths referenced in `README.md` via `src` or
 * `srcset` attributes and verifies each exists on disk.
 *
 * @returns {Promise<{ referenced: string[], missing: string[] }>} Reference check summary.
 */
export async function verifyReadmeReferences() {
  const readme = await readFile(README_PATH, 'utf8');
  const attrRegex = /(?:src|srcset)="(\.?\/?assets\/[^"]+\.svg)"/g;
  const referencedSet = new Set();
  let match;

  while ((match = attrRegex.exec(readme)) !== null) {
    const normalized = match[1].replace(/^\.\//, '');
    referencedSet.add(normalized);
  }

  const referenced = [...referencedSet].sort();
  const missing = [];

  for (const relPath of referenced) {
    try {
      await access(path.join(ROOT_DIR, relPath));
    } catch {
      missing.push(relPath);
    }
  }

  return { referenced, missing };
}

/**
 * Runs the complete verification suite across all theme SVG directories and
 * `README.md`.
 *
 * @returns {Promise<{ ok: boolean, reports: Array<Object>, referencedCount: number, missingRefs: string[] }>} Verification result.
 */
export async function runVerification() {
  const reports = [];

  for (const themeId of Object.keys(THEMES)) {
    const dir = path.join(ASSETS_DIR, themeId);
    const entries = (await readdir(dir)).filter((name) => name.endsWith('.svg')).sort();
    for (const name of entries) {
      reports.push(await verifySvgFile(path.join(dir, name)));
    }
  }

  const { referenced, missing } = await verifyReadmeReferences();
  const hasSvgErrors = reports.some((r) => r.errors.length > 0);
  const ok = reports.length > 0 && referenced.length > 0 && !hasSvgErrors && missing.length === 0;

  return { ok, reports, referencedCount: referenced.length, missingRefs: missing };
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
  const result = await runVerification();

  console.log(`[verify] Checked ${result.reports.length} SVGs and ${result.referencedCount} README references:`);
  for (const report of result.reports) {
    const status = report.errors.length === 0 ? 'OK' : 'FAIL';
    console.log(
      `  [${status}] ${report.relativePath} (${report.bytes} bytes, viewBox="${report.viewBox}")`
    );
    for (const err of report.errors) {
      console.error(`         -> ${err}`);
    }
  }

  if (result.missingRefs.length > 0) {
    console.error(`[verify] Missing README asset references: ${result.missingRefs.join(', ')}`);
  }

  if (!result.ok) {
    console.error('[verify] Verification FAILED.');
    process.exit(1);
  }

  console.log('[verify] All checks PASSED.');
}
