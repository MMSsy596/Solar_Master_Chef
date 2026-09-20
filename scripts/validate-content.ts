import { readFile, readdir, stat } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { validateBundle } from '../src/domain/contract.ts';

// Deliberately reads repository-local files only. A schema pass never approves sources or food safety.
const MAX_JSON_BYTES = 2_000_000;

async function readJson(file: string): Promise<unknown> {
  const metadata = await stat(file);
  if (metadata.size > MAX_JSON_BYTES) throw new Error(`${file}: JSON exceeds 2 MB limit`);
  return JSON.parse(await readFile(file, 'utf8')) as unknown;
}

async function jsonFiles(directory: string): Promise<unknown[]> {
  let filenames: string[];
  try { filenames = await readdir(directory); }
  catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return [];
    throw error;
  }
  const result: unknown[] = [];
  for (const filename of filenames.sort()) {
    if (filename.endsWith('.json')) result.push(await readJson(join(directory, filename)));
  }
  return result;
}

async function run(): Promise<void> {
  const [, , option, bundleFile] = process.argv;
  let payload: unknown;
  if (option === '--bundle') {
    if (!bundleFile || process.argv.length !== 4) throw new Error('Usage: validate-content.ts --bundle <local.json>');
    payload = await readJson(resolve(bundleFile));
  } else if (option !== undefined) throw new Error('Usage: validate-content.ts [--bundle <local.json>]');
  else {
    const root = resolve('content');
    let sources: unknown = [];
    try { sources = await readJson(join(root, 'sources.json')); }
    catch (error) { if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error; }
    payload = {
      ingredients: await jsonFiles(join(root, 'ingredients')),
      recipes: await jsonFiles(join(root, 'recipes')),
      sources, selections: [], lots: [],
    };
  }
  const result = validateBundle(payload);
  if (!result.ok) {
    for (const error of result.errors) console.error(`CONTENT INVALID: ${error}`);
    process.exitCode = 1;
    return;
  }
  console.log(`Content schemaVersion=1: ${result.value.ingredients.length} ingredient(s), ${result.value.recipes.length} recipe(s), ${result.value.sources.length} source(s) structurally valid. Content is NOT automatically verified or licensed.`);
}

run().catch((error: unknown) => {
  console.error(`CONTENT INVALID: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
});
