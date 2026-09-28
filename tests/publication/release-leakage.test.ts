import { describe, expect, it } from 'vitest';
import { assertPublicDist } from '../../scripts/assert-public-dist.mjs';
import { mkdir, writeFile, rm } from 'node:fs/promises';
import { join } from 'node:path';

describe('C11: Release Hardening & Dist Leakage Audit (Hermetic)', () => {
  const tmpDist = join(process.cwd(), 'tests', 'fixtures', 'tmp-dist-test');

  it('CI-R01: throws descriptive error if target scan directory does not exist', async () => {
    const nonExistent = join(process.cwd(), 'tests', 'fixtures', 'non-existent-dir');
    await expect(assertPublicDist(nonExistent)).rejects.toThrow();
  });

  describe('assertPublicDist detection capability on hermetic fixtures', () => {
    it('detects forbidden synthetic fixture sentinels in scanned artifacts', async () => {
      await mkdir(tmpDist, { recursive: true });
      const testFile = join(tmpDist, 'bundle.js');
      await writeFile(testFile, 'const x = "fixture-dish";', 'utf8');

      const { hits } = await assertPublicDist(tmpDist);
      expect(hits.length).toBe(1);
      expect(hits[0].match).toBe('fixture-dish');
      expect(hits[0].type).toBe('sentinel');

      await rm(tmpDist, { recursive: true, force: true });
    });

    it('detects secret API token leakage patterns in scanned artifacts', async () => {
      await mkdir(tmpDist, { recursive: true });
      const testFile = join(tmpDist, 'bundle.js');
      await writeFile(testFile, 'const secretKey = "sk-ant-abcdef1234567890abcdef1234";', 'utf8');

      const { hits } = await assertPublicDist(tmpDist);
      expect(hits.length).toBe(1);
      expect(hits[0].type).toBe('pattern');
      expect(hits[0].match).toContain('sk-ant-');

      await rm(tmpDist, { recursive: true, force: true });
    });

    it('detects Google API key pattern (AIzaSy) in scanned artifacts', async () => {
      await mkdir(tmpDist, { recursive: true });
      const testFile = join(tmpDist, 'app.js');
      await writeFile(testFile, 'const key = "AIzaSyD-1234567890abcdefghijklmnopqrstuv";', 'utf8');

      const { hits } = await assertPublicDist(tmpDist);
      expect(hits.length).toBe(1);
      expect(hits[0].type).toBe('pattern');
      expect(hits[0].match).toContain('AIzaSy');

      await rm(tmpDist, { recursive: true, force: true });
    });

    it('passes cleanly with zero hits on benign release artifacts', async () => {
      await mkdir(tmpDist, { recursive: true });
      const testFile = join(tmpDist, 'bundle.js');
      await writeFile(testFile, 'console.log("Safe production bundle");', 'utf8');

      const { hits, files } = await assertPublicDist(tmpDist);
      expect(files.length).toBe(1);
      expect(hits).toHaveLength(0);

      await rm(tmpDist, { recursive: true, force: true });
    });
  });
});
