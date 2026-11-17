import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { extname, join, posix, resolve } from 'node:path';
import process from 'node:process';

const DEFAULT_DIST_DIR = resolve(process.cwd(), 'dist');

const START_MARKER = '// __SMC_SW_MANIFEST_START__';
const END_MARKER = '// __SMC_SW_MANIFEST_END__';

const REQUIRED_ROOT_SHELL_FILES = [
  'index.html',
  'manifest.json',
  'icon-192.svg',
  'icon-512.svg',
] as const;

const PRECACHED_ASSET_EXTENSIONS = new Set([
  '.js',
  '.css',
  '.woff2',
  '.woff',
]);

export interface StampServiceWorkerResult {
  cacheVersion: string;
  precacheRelativeUrls: string[];
}

function toPosixRelative(basePrefix: string, rawRef: string): string | null {
  let clean = rawRef.trim().split('#')[0]?.split('?')[0] ?? '';
  if (!clean || /^https?:\/\//i.test(clean) || clean.startsWith('data:')) {
    return null;
  }
  if (basePrefix && basePrefix !== '/' && clean.startsWith(basePrefix)) {
    clean = clean.slice(basePrefix.length);
  }
  clean = clean.replace(/^\.\//, '').replace(/^\/+/, '');
  if (!clean || clean.includes('..')) {
    return null;
  }
  return posix.normalize(clean);
}

function detectHtmlBasePrefix(indexHtml: string): string {
  const match = indexHtml.match(/<script[^>]+src=["']([^"']*assets\/[^"']+\.js)["']/i);
  if (!match?.[1]) {
    return '/';
  }
  const src = match[1];
  const idx = src.indexOf('assets/');
  if (idx <= 0) {
    return '/';
  }
  return src.slice(0, idx);
}

function extractHtmlShellAssetRefs(indexHtml: string): Set<string> {
  const basePrefix = detectHtmlBasePrefix(indexHtml);
  const refs = new Set<string>();
  const tagAttrPattern = /<(?:script|link)\b[^>]*?\b(?:src|href)=["']([^"']+)["'][^>]*>/gi;
  let match: RegExpExecArray | null;
  while ((match = tagAttrPattern.exec(indexHtml)) !== null) {
    const attrVal = match[1];
    if (!attrVal) continue;
    const rel = toPosixRelative(basePrefix, attrVal);
    if (rel && rel.startsWith('assets/')) {
      refs.add(rel);
    }
  }
  return refs;
}

async function collectBuiltAssets(distDir: string): Promise<string[]> {
  const assetsDir = join(distDir, 'assets');
  if (!existsSync(assetsDir)) {
    return [];
  }
  const entries = await readdir(assetsDir, { withFileTypes: true });
  const results: string[] = [];
  for (const entry of entries) {
    if (!entry.isFile()) continue;
    const ext = extname(entry.name).toLowerCase();
    if (PRECACHED_ASSET_EXTENSIONS.has(ext)) {
      results.push(`assets/${entry.name}`);
    }
  }
  return results.sort();
}

export async function stampServiceWorkerBuild(
  distDir: string = DEFAULT_DIST_DIR,
): Promise<StampServiceWorkerResult> {
  const swFile = join(distDir, 'sw.js');
  const indexFile = join(distDir, 'index.html');

  if (!existsSync(swFile)) {
    throw new Error(`Missing built service worker at ${swFile}`);
  }
  if (!existsSync(indexFile)) {
    throw new Error(`Missing built index.html at ${indexFile}`);
  }

  for (const requiredFile of REQUIRED_ROOT_SHELL_FILES) {
    const fullPath = join(distDir, requiredFile);
    if (!existsSync(fullPath)) {
      throw new Error(`Missing required app-shell file in dist: ${requiredFile}`);
    }
  }

  const indexHtml = await readFile(indexFile, 'utf8');
  const htmlRefs = extractHtmlShellAssetRefs(indexHtml);
  const builtAssets = await collectBuiltAssets(distDir);

  const assetSet = new Set<string>([...htmlRefs, ...builtAssets]);
  for (const rel of assetSet) {
    const fullPath = join(distDir, ...rel.split('/'));
    if (!existsSync(fullPath)) {
      throw new Error(`Referenced app-shell asset does not exist in dist: ${rel}`);
    }
  }

  const sortedAssets = [...assetSet].sort();
  const hasJsBundle = sortedAssets.some((item) => item.endsWith('.js'));
  const hasCssBundle = sortedAssets.some((item) => item.endsWith('.css'));
  if (!hasJsBundle || !hasCssBundle) {
    throw new Error(
      `Incomplete built app-shell assets in ${distDir}: expected both .js and .css bundles, found [${sortedAssets.join(', ')}]`,
    );
  }

  const precacheRelativeUrls: string[] = [
    '',
    ...REQUIRED_ROOT_SHELL_FILES,
    ...sortedAssets,
  ];

  const hash = createHash('sha256');
  for (const rel of precacheRelativeUrls) {
    const diskRel = rel === '' ? 'index.html' : rel;
    const content = await readFile(join(distDir, ...diskRel.split('/')));
    hash.update(`${rel}\0`);
    hash.update(content);
    hash.update('\0');
  }
  const digest = hash.digest('hex').slice(0, 12);
  const cacheVersion = `smc-pwa-${digest}`;

  const swContent = await readFile(swFile, 'utf8');
  const startIdx = swContent.indexOf(START_MARKER);
  const endIdx = swContent.indexOf(END_MARKER);
  if (startIdx === -1 || endIdx === -1 || endIdx <= startIdx) {
    throw new Error('Could not find manifest stamp markers in dist/sw.js');
  }

  const formattedUrls = precacheRelativeUrls
    .map((url) => `  ${JSON.stringify(url).replace(/"/g, "'")},`)
    .join('\n');

  const replacementBlock = [
    START_MARKER,
    `const CACHE_VERSION = '${cacheVersion}';`,
    'const PRECACHE_RELATIVE_URLS = [',
    formattedUrls,
    '];',
    END_MARKER,
  ].join('\n');

  const updatedSw =
    swContent.slice(0, startIdx) +
    replacementBlock +
    swContent.slice(endIdx + END_MARKER.length);

  await writeFile(swFile, updatedSw, 'utf8');

  return {
    cacheVersion,
    precacheRelativeUrls,
  };
}

if (process.argv[1] && process.argv[1].endsWith('stamp-sw-build.ts')) {
  try {
    const { cacheVersion, precacheRelativeUrls } = await stampServiceWorkerBuild(DEFAULT_DIST_DIR);
    process.stdout.write(
      `[stamp-sw] Stamped dist/sw.js with version=${cacheVersion} and ${precacheRelativeUrls.length} app-shell URLs.\n`,
    );
  } catch (err) {
    process.stderr.write(
      `[stamp-sw] Failed to stamp service worker: ${err instanceof Error ? err.message : String(err)}\n`,
    );
    process.exit(1);
  }
}
