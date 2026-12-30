import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { defineConfig } from 'playwright/test';

if (process.platform === 'win32') {
	const temp = fileURLToPath(new URL('./.svelte-kit/playwright-temp/', import.meta.url));
	mkdirSync(temp, { recursive: true });
	process.env.TEMP = temp;
	process.env.TMP = temp;
}

export default defineConfig({
	testDir: './e2e',
	workers: 1,
	timeout: 60_000,
	use: {
		baseURL: 'http://127.0.0.1:4174',
		browserName: 'chromium',
		headless: true
	},
	webServer: {
		command: 'bun run dev --host 127.0.0.1 --port 4174',
		url: `http://127.0.0.1:4174${process.env.SITE_BASE_PATH ?? ''}/`,
		timeout: 120_000,
		reuseExistingServer: false
	}
});
