import { defineConfig } from 'vitest/config';

export default defineConfig({
  base: './', // the same build runs inside Capacitor and on a static page in any folder
  build: { target: 'es2022' },
  test: { include: ['tests/**/*.test.ts'], testTimeout: 240_000 },
});
