import { builtinEnvironments } from 'vitest/environments';

// Real DOM globals for React, with server-side resolution for Node built-ins.
export default {
  ...builtinEnvironments.jsdom,
  name: 'jsdom-ssr',
  viteEnvironment: 'ssr',
} satisfies typeof builtinEnvironments.jsdom;
