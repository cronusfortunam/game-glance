import { defineConfig } from 'vitest/config';
import { fileURLToPath } from 'node:url';
export default defineConfig({
    resolve: { alias: { '@decky/api': fileURLToPath(new URL('./bridge.ts', import.meta.url)) } },
    test: { include: ['windows/*.test.ts'], environment: 'node' }
});
