import { readdir, readFile } from 'node:fs/promises';
import { extname, join, relative } from 'node:path';
import process from 'node:process';
import { fileURLToPath, URL } from 'node:url';

const DIST_DIR = fileURLToPath(new URL('../dist/', import.meta.url));
const TEXT_EXTENSIONS = new Set(['.html', '.js', '.css', '.json', '.map', '.txt']);

const forbiddenSentinels = [
  'fixture-egg-tomato',
  'fixture-rice-mung-soup',
  'fixture-mustard-ginger-soup',
  'fixture-lemongrass-ginger-tea',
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

async function walk(directory) {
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

const distPath = DIST_DIR;
const files = await walk(distPath);
const hits = [];

for (const file of files) {
  const content = await readFile(file, 'utf8');
  for (const sentinel of forbiddenSentinels) {
    if (content.includes(sentinel)) {
      hits.push({ file: relative(distPath, file), sentinel });
    }
  }
}

if (hits.length > 0) {
  process.stderr.write('Public dist leakage audit failed. Synthetic/HOLD sentinels found:\n');
  for (const hit of hits) {
    process.stderr.write(`- ${hit.file}: ${hit.sentinel}\n`);
  }
  process.exit(1);
}

process.stdout.write(`Public dist leakage audit passed: scanned ${files.length} text artifact(s), no forbidden synthetic/HOLD sentinels found.\n`);
