import { builtinEnvironments } from 'vitest/environments';
import type { Environment } from 'vitest';

// Real DOM globals for React, with server-side resolution for Node built-ins.
export default {
  ...builtinEnvironments.jsdom,
  name: 'jsdom-ssr',
  viteEnvironment: 'ssr',
} satisfies Environment;
