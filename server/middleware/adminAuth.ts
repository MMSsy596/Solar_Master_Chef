import { createHash, timingSafeEqual } from 'node:crypto';
import type { MiddlewareHandler } from 'hono';

export const MIN_ADMIN_TOKEN_LENGTH = 16;

function sha256Bytes(value: string): Buffer {
  return createHash('sha256').update(value, 'utf8').digest();
}

export function extractProvidedAdminToken(headers: {
  authorization?: string | null;
  adminToken?: string | null;
}): string | null {
  const bearer = headers.authorization?.trim();
  if (bearer && /^Bearer\s+\S+/i.test(bearer)) {
    return bearer.replace(/^Bearer\s+/i, '').trim();
  }
  const custom = headers.adminToken?.trim();
  if (custom) {
    return custom;
  }
  return null;
}

/**
 * Fail-closed Admin API middleware:
 * - Returns 503 if `SMC_ADMIN_TOKEN` is unset or shorter than 16 chars.
 * - Uses constant-time SHA-256 digest comparison (`timingSafeEqual`) to prevent timing side-channels.
 */
export function createAdminAuthMiddleware(
  getConfiguredToken: () => string | undefined,
): MiddlewareHandler {
  return async (c, next) => {
    const configured = getConfiguredToken()?.trim();
    if (!configured || configured.length < MIN_ADMIN_TOKEN_LENGTH) {
      return c.json(
        {
          ok: false,
          code: 'ADMIN_NOT_CONFIGURED',
          message:
            'Cổng quản trị đang khóa an toàn (SMC_ADMIN_TOKEN chưa được cấu hình tối thiểu 16 ký tự trên máy chủ).',
        },
        503,
      );
    }

    const provided = extractProvidedAdminToken({
      authorization: c.req.header('Authorization'),
      adminToken: c.req.header('X-Admin-Token'),
    });

    if (!provided) {
      return c.json(
        {
          ok: false,
          code: 'UNAUTHORIZED',
          message: 'Thiếu mã xác thực quản trị (Authorization: Bearer <token>).',
        },
        401,
      );
    }

    const expectedHash = sha256Bytes(configured);
    const actualHash = sha256Bytes(provided);
    if (!timingSafeEqual(expectedHash, actualHash)) {
      return c.json(
        {
          ok: false,
          code: 'UNAUTHORIZED',
          message: 'Mã xác thực quản trị không hợp lệ.',
        },
        401,
      );
    }

    await next();
  };
}
