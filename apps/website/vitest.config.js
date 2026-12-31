import { resolve } from 'node:path';

import { svelte } from '@sveltejs/vite-plugin-svelte';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vitest/config';

export default defineConfig({
	plugins: [tailwindcss(), svelte()],
	resolve: {
		conditions: ['browser'],
		alias: { '$app/paths': resolve(import.meta.dirname, 'vitest.app-paths.ts') }
	},
	test: {
		environment: 'jsdom',
		include: ['src/**/*.test.ts']
	}
});
