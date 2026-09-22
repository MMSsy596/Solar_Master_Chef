import { describe, it, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';

describe('PWA & Android Readiness', () => {
  const rootDir = path.resolve(__dirname, '..');
  const manifestPath = path.join(rootDir, 'public', 'manifest.json');
  const indexPath = path.join(rootDir, 'index.html');

  it('tệp manifest.json tồn tại và chứa đầy đủ trường W3C PWA', () => {
    expect(fs.existsSync(manifestPath)).toBe(true);
    const raw = fs.readFileSync(manifestPath, 'utf-8');
    const manifest = JSON.parse(raw);

    expect(manifest.name).toBe('Solar Master Chef - Bếp Trưởng Thông Minh');
    expect(manifest.short_name).toBe('Master Chef');
    expect(manifest.start_url).toBe('/');
    expect(manifest.display).toBe('standalone');
    expect(manifest.theme_color).toBe('#d97706');
    expect(Array.isArray(manifest.icons)).toBe(true);
    expect(manifest.icons.length).toBeGreaterThanOrEqual(2);

    const has192 = manifest.icons.some((i: { sizes: string }) => i.sizes === '192x192');
    const has512 = manifest.icons.some((i: { sizes: string }) => i.sizes === '512x512');
    expect(has192).toBe(true);
    expect(has512).toBe(true);
  });

  it('tệp index.html liên kết chính xác manifest và thẻ meta hỗ trợ mobile', () => {
    const html = fs.readFileSync(indexPath, 'utf-8');
    expect(html).toContain('<link rel="manifest" href="/manifest.json" />');
    expect(html).toContain('<meta name="theme-color" content="#d97706" />');
    expect(html).toContain('<meta name="viewport" content="width=device-width, initial-scale=1.0" />');
    expect(html).toContain('name="mobile-web-app-capable"');
  });

  it('các tệp icon SVG 192 và 512 tồn tại trong thư mục public', () => {
    const icon192 = path.join(rootDir, 'public', 'icon-192.svg');
    const icon512 = path.join(rootDir, 'public', 'icon-512.svg');
    expect(fs.existsSync(icon192)).toBe(true);
    expect(fs.existsSync(icon512)).toBe(true);
  });
});
