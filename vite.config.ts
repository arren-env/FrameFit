import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'jsdom',
    // One jsdom per worker, each test file still in its own VM context: about 3x faster than a
    // fresh environment per file. Not isolate: false, as tests patch browser built-ins.
    pool: 'vmThreads',
    include: ['tests/**/*.test.ts'],
    testTimeout: 60000,
    hookTimeout: 60000,
  },
});
