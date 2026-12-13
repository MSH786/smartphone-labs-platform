import path from 'node:path';
import type { NextConfig } from 'next';

const config: NextConfig = {
  // Workspace packages ship compiled ESM in dist/, but transpiling keeps dev/HMR smooth.
  transpilePackages: ['@spl/contracts', '@spl/api-client', '@spl/ui-tokens'],
  // The monorepo root holds node_modules (npm workspaces hoisting).
  turbopack: { root: path.join(__dirname, '../..') },
};

export default config;
