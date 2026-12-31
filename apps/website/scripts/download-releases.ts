// Used by CI so the Godot export and the docs are built from the same released addons.
// Usage: bun scripts/download-releases.ts <directory>
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

import { getConfiguredTabs } from '../src/lib/server/config/routes/docs.config.ts';
import { downloadReleases } from '../vite-plugins/releases.ts';

const [directory] = process.argv.slice(2);
if (!directory) throw new Error('Pass the directory to download the addons into');

mkdirSync(directory, { recursive: true });
await downloadReleases(
	getConfiguredTabs().map((tab) => tab.repository),
	resolve(directory),
	{ token: process.env.GITHUB_TOKEN, warn: (message) => console.warn(message) }
);
