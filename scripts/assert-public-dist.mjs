import { readdir, readFile } from 'node:fs/promises';
import { resolve, extname, join, relative } from 'node:path';
import process from 'node:process';

const DIST_DIR = resolve(process.cwd(), 'dist');
const TEXT_EXTENSIONS = new Set(['.html', '.js', '.css', '.json', '.map', '.txt', '.xml']);

export const forbiddenSentinels = [
  'fixture-egg-tomato',
  'fixture-rice-mung-soup',
  'fixture-mustard-ginger-soup',
  'fixture-lemongrass-ginger-tea',
  'fixture-dish',
  'fixture-beef',
  'fixture-beef-stir-fry',
  'fixture-soup',
  'fixture-drink',
  'fixture-side-soup',
  'fixture-test-drink',
  'fixture-test-dish',
  'fixture-tampered-dish',
  'fixture-revoked-dish',
  'dish-thit-kho-trung',
  'dish-ga-rang-gung',
  'dish-bo-xao-hanh-tay',
  'dish-bo-kho',
  'dish-bo-luc-lac',
  'drink-tra-chanh-sa',
  'dish-pho-bo',
  'Master Chef Reviewer',
  'Điện máy XANH — luộc trứng gà',
  'HLstar — nước chanh truyền thống',
];

export const forbiddenPatterns = [
  /sk-ant-[a-zA-Z0-9_-]{20,}/,
  /AIzaSy[a-zA-Z0-9_-]{33}/,
  /ghp_[a-zA-Z0-9]{36}/,
];

export async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...await walk(path));
    } else if (entry.isFile() && TEXT_EXTENSIONS.has(extname(entry.name))) {
      files.push(path);
    }
  }
  return files;
}

export async function assertPublicDist(distPath = DIST_DIR, options = {}) {
  const sentinels = options.sentinels ?? forbiddenSentinels;
  const patterns = options.patterns ?? forbiddenPatterns;
  const files = await walk(distPath);
  const hits = [];

  for (const file of files) {
    const content = await readFile(file, 'utf8');
    for (const sentinel of sentinels) {
      if (content.includes(sentinel)) {
        hits.push({ file: relative(distPath, file), match: sentinel, type: 'sentinel' });
      }
    }
    for (const pattern of patterns) {
      const match = content.match(pattern);
      if (match) {
        hits.push({ file: relative(distPath, file), match: match[0], type: 'pattern' });
      }
    }
  }

  return { files, hits };
}

if (process.argv[1] && process.argv[1].endsWith('assert-public-dist.mjs')) {
  try {
    const { files, hits } = await assertPublicDist(DIST_DIR);
    if (hits.length > 0) {
      process.stderr.write('Public dist leakage audit failed. Synthetic/HOLD sentinels or secrets found:\n');
      for (const hit of hits) {
        process.stderr.write(`- ${hit.file}: [${hit.type}] ${hit.match}\n`);
      }
      process.exit(1);
    }
    process.stdout.write(`Public dist leakage audit passed: scanned ${files.length} text artifact(s), no forbidden synthetic/HOLD sentinels found.\n`);
  } catch (err) {
    process.stderr.write(`Public dist audit error: ${err instanceof Error ? err.message : String(err)}\n`);
    process.exit(1);
  }
}
