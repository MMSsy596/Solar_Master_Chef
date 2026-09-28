import { describe, expect, it } from 'vitest';
import {
  extractExcerpts,
  sanitizeHtmlToText,
  validateSafeUrl,
} from '../../src/research/securityGuard.ts';
import {
  MockSearchProvider,
  MockSourceFetchProvider,
} from '../../src/research/providers/mockProvider.ts';
import { ManualProvider } from '../../src/research/providers/manualProvider.ts';
import { RemoteSearchProvider } from '../../src/research/providers/remoteSearchProvider.ts';
import { RemoteLlmProvider } from '../../src/research/providers/remoteLlmProvider.ts';
import type { ManualSourcePack } from '../../src/research/types.ts';

describe('C05: Providers and Security Matrix', () => {
  describe('SSRF and Safe URL Validation', () => {
    it('allows safe public https URLs', () => {
      const url = validateSafeUrl('https://example.com/mon-ngon');
      expect(url.hostname).toBe('example.com');
      expect(url.protocol).toBe('https:');
    });

    it('blocks localhost, loopback, and 0.0.0.0 (S06)', () => {
      expect(() => validateSafeUrl('http://localhost:8080')).toThrowError(/bị chặn/);
      expect(() => validateSafeUrl('http://127.0.0.1/admin')).toThrowError(/bị chặn/);
      expect(() => validateSafeUrl('http://0.0.0.0/')).toThrowError(/bị chặn/);
      expect(() => validateSafeUrl('http://app.localhost/')).toThrowError(/bị chặn/);
    });

    it('blocks private IP ranges: 10.x, 192.168.x, 172.16-31.x (S06)', () => {
      expect(() => validateSafeUrl('http://10.0.0.1/secret')).toThrowError(/bị chặn/);
      expect(() => validateSafeUrl('http://192.168.1.1/router')).toThrowError(/bị chặn/);
      expect(() => validateSafeUrl('http://172.20.0.5/api')).toThrowError(/bị chặn/);
    });

    it('blocks cloud metadata endpoints (S07)', () => {
      expect(() => validateSafeUrl('http://169.254.169.254/latest/meta-data')).toThrowError(/bị chặn/);
      expect(() => validateSafeUrl('http://metadata.google.internal/computeMetadata/v1/')).toThrowError(/bị chặn/);
    });

    it('blocks non-http protocols (S05)', () => {
      expect(() => validateSafeUrl('javascript:alert(1)')).toThrowError(/Giao thức bị cấm/);
      expect(() => validateSafeUrl('file:///etc/passwd')).toThrowError(/Giao thức bị cấm/);
      expect(() => validateSafeUrl('ftp://server/file')).toThrowError(/Giao thức bị cấm/);
    });
  });

  describe('HTML Sanitization & Anti-XSS (S03, S04, S12)', () => {
    it('strips script, style, and comments completely', () => {
      const rawHtml = `
        <html>
          <head>
            <style>body { color: red; }</style>
            <script>alert("hacked!");</script>
          </head>
          <body>
            <!-- Secret developer note -->
            <h1>Món Trứng Chiên</h1>
            <p>Đập 2 quả trứng &amp; nêm 5ml nước mắm.</p>
            <script type="text/javascript">fetch('/leak');</script>
          </body>
        </html>
      `;

      const text = sanitizeHtmlToText(rawHtml);
      expect(text).not.toContain('alert');
      expect(text).not.toContain('color: red');
      expect(text).not.toContain('Secret developer note');
      expect(text).not.toContain('fetch');
      expect(text).toContain('Món Trứng Chiên');
      expect(text).toContain('Đập 2 quả trứng & nêm 5ml nước mắm.');
    });

    it('extracts meaningful excerpts from sanitized text', () => {
      const text = 'Đập 2 quả trứng vào bát. Nêm 5ml nước mắm và hành lá. Chiên vàng 2 mặt trên chảo nóng.';
      const excerpts = extractExcerpts(text);
      expect(excerpts.length).toBeGreaterThan(0);
      expect(excerpts[0]).toContain('Đập 2 quả trứng vào bát.');
    });
  });

  describe('Mock & Manual Providers', () => {
    it('runs Mock providers offline and deterministically', async () => {
      const search = new MockSearchProvider();
      const results = await search.search({ query: 'trứng chiên' });
      expect(results).toHaveLength(2);
      expect(results[0].domain).toBe('mock-bep.vn');

      const fetcher = new MockSourceFetchProvider();
      const doc = await fetcher.fetchSource(results[0].url);
      expect(doc.statusCode).toBe(200);
      expect(doc.excerpts.length).toBeGreaterThan(0);
    });

    it('runs ManualProvider using a pre-packaged source pack without network', async () => {
      const pack: ManualSourcePack = {
        schemaVersion: 1,
        query: 'trứng chiên',
        generatedAt: '2026-09-27T00:00:00Z',
        sources: [
          {
            url: 'https://example.com/tc-pack',
            title: 'Trứng chiên gia đình',
            excerpt: 'Công thức trứng chiên cho 2 người ăn, dùng 3 quả trứng gà và 10ml dầu ăn.',
          },
        ],
      };

      const manual = new ManualProvider(pack);
      const searchResults = await manual.search({ query: 'trứng chiên' });
      expect(searchResults).toHaveLength(1);
      expect(searchResults[0].url).toBe('https://example.com/tc-pack');

      const doc = await manual.fetchSource('https://example.com/tc-pack');
      expect(doc.statusCode).toBe(200);
      expect(doc.textContent).toContain('Công thức trứng chiên');
    });
  });

  describe('Remote Providers Fail-Closed Configuration', () => {
    it('throws PROVIDER_NOT_CONFIGURED when remote search endpoint is absent', async () => {
      const remoteSearch = new RemoteSearchProvider({ endpoint: '' });
      expect(remoteSearch.isConfigured()).toBe(false);
      await expect(remoteSearch.search({ query: 'trứng chiên' })).rejects.toThrowError(
        /Dịch vụ tìm kiếm từ xa \(Search API\) chưa được cấu hình/,
      );
    });

    it('throws PROVIDER_NOT_CONFIGURED when remote LLM endpoint is absent', async () => {
      const remoteLlm = new RemoteLlmProvider({ endpoint: '' });
      expect(remoteLlm.isConfigured()).toBe(false);
      await expect(
        remoteLlm.generateJson({ task: 'extract', schemaName: 'test', payload: {} }),
      ).rejects.toThrowError(/Dịch vụ AI cấu trúc từ xa \(LLM API\) chưa được cấu hình/);
    });
  });

  describe('Comprehensive SSRF Guard and safeFetch (NET-R01..R05)', () => {
    it('NET-R01: blocks public to private redirect', async () => {
      const { safeFetch } = await import('../../src/research/securityGuard.ts');
      const fakeFetch: typeof fetch = async (url) => {
        if (url.toString() === 'https://example.com/redirect-to-private') {
          return new Response(null, {
            status: 302,
            headers: { location: 'http://192.168.1.1/admin' },
          });
        }
        return new Response('ok');
      };

      await expect(
        safeFetch('https://example.com/redirect-to-private', {
          fetchFn: fakeFetch,
          dnsLookup: async () => ['93.184.216.34'], // public IP for example.com
        }),
      ).rejects.toThrowError(/Truy cập vào IP riêng tư \/ link-local \/ loopback bị chặn/);
    });

    it('NET-R02: blocks hostname whose DNS resolves to private IPv4', async () => {
      const { safeFetch } = await import('../../src/research/securityGuard.ts');
      const fakeDns = async (hostname: string) => {
        if (hostname === 'innocent-looking-public.com') {
          return ['10.0.0.5']; // Private IPv4!
        }
        return ['93.184.216.34'];
      };

      await expect(
        safeFetch('https://innocent-looking-public.com/recipe', {
          dnsLookup: fakeDns,
          fetchFn: async () => new Response('ok'),
        }),
      ).rejects.toThrowError(/phân giải sang địa chỉ IP nội bộ bị chặn: '10.0.0.5'/);
    });

    it('NET-R03: blocks hostname whose DNS resolves to private IPv6 (e.g. ::1 or fc00::/7)', async () => {
      const { safeFetch } = await import('../../src/research/securityGuard.ts');
      const fakeDns = async () => ['fd12:3456:789a::1']; // fc00::/7 ULA!

      await expect(
        safeFetch('https://ipv6-internal.example.org/recipe', {
          dnsLookup: fakeDns,
          fetchFn: async () => new Response('ok'),
        }),
      ).rejects.toThrowError(/phân giải sang địa chỉ IP nội bộ bị chặn: 'fd12:3456:789a::1'/);
    });

    it('NET-R04: allows public resolution and fetches successfully', async () => {
      const { safeFetch } = await import('../../src/research/securityGuard.ts');
      const fakeDns = async () => ['93.184.216.34']; // Public IP
      const fakeFetch: typeof fetch = async () => new Response('<html><title>Món ngon</title></html>', {
        status: 200,
        headers: { 'content-type': 'text/html' },
      });

      const { response, finalUrl } = await safeFetch('https://example.com/mon-ngon', {
        dnsLookup: fakeDns,
        fetchFn: fakeFetch,
      });

      expect(response.status).toBe(200);
      expect(finalUrl).toBe('https://example.com/mon-ngon');
    });

    it('NET-R05: enforces redirect cap and rejects when exceeded', async () => {
      const { safeFetch } = await import('../../src/research/securityGuard.ts');
      let redirectIndex = 0;
      const fakeFetch: typeof fetch = async () => {
        redirectIndex++;
        return new Response(null, {
          status: 302,
          headers: { location: `https://example.com/step-${redirectIndex}` },
        });
      };

      await expect(
        safeFetch('https://example.com/infinite-loop', {
          dnsLookup: async () => ['93.184.216.34'],
          fetchFn: fakeFetch,
          maxRedirects: 3,
        }),
      ).rejects.toThrowError(/Vượt quá giới hạn chuyển hướng \(redirect cap: 3\)/);
    });
  });
});
