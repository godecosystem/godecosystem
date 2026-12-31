import {
	cpSync,
	existsSync,
	mkdirSync,
	mkdtempSync,
	readdirSync,
	readFileSync,
	rmSync,
	statSync
} from 'node:fs';
import { tmpdir } from 'node:os';
import { isAbsolute, join, relative, resolve } from 'node:path';

import type { Logger, Plugin } from 'vite';

import { getConfiguredTabs } from '../src/lib/server/config/routes/docs.config.ts';
import { downloadReleases } from './releases.ts';

function syncDirectory(source: string, destination: string) {
	mkdirSync(destination, { recursive: true });
	cpSync(source, destination, {
		recursive: true,
		filter: (from, to) => {
			if (!existsSync(to)) return true;
			const sourceStat = statSync(from);
			const destinationStat = statSync(to);
			if (sourceStat.isDirectory() !== destinationStat.isDirectory()) {
				rmSync(to, { recursive: true, force: true });
				return true;
			}
			return (
				!sourceStat.isFile() ||
				!destinationStat.isFile() ||
				!readFileSync(from).equals(readFileSync(to))
			);
		}
	});

	removeStaleFiles(source, destination);
}

function removeStaleFiles(source: string, destination: string) {
	for (const entry of readdirSync(destination, { withFileTypes: true })) {
		const from = join(source, entry.name);
		const to = join(destination, entry.name);
		if (!existsSync(from)) rmSync(to, { recursive: true, force: true });
		else if (entry.isDirectory()) removeStaleFiles(from, to);
	}
}

export function addonDocs(modulesPath: string | undefined, githubToken?: string): Plugin {
	let sources: string[] = [];
	let projectRoot: string;
	let logger: Logger;

	function sync(root: string) {
		const output = resolve(projectRoot, 'src/lib/server/addon-docs/content');
		sources = getConfiguredTabs().map((tab) => resolve(root, tab.repository, 'docs'));
		mkdirSync(output, { recursive: true });
		for (const [index, tab] of getConfiguredTabs().entries()) {
			const destination = join(output, tab.repository);
			if (!existsSync(sources[index])) {
				logger.warn(`Skipping missing addon documentation: ${sources[index]}`);
				rmSync(destination, { recursive: true, force: true });
				continue;
			}
			syncDirectory(sources[index], destination);
		}
	}

	async function syncPublished() {
		const directory = mkdtempSync(join(tmpdir(), 'godeco-docs-'));
		try {
			await downloadReleases(
				getConfiguredTabs().map((tab) => tab.repository),
				directory,
				{ token: githubToken, warn: (message) => logger.warn(message) }
			);
			sync(directory);
		} finally {
			rmSync(directory, { recursive: true, force: true });
			sources = [];
		}
	}

	return {
		name: 'addon-docs',
		async configResolved(config) {
			projectRoot = config.root;
			logger = config.logger;
			if (modulesPath && !existsSync(modulesPath)) {
				throw new Error(`Addon modules directory does not exist: ${modulesPath}`);
			}
			if (modulesPath) sync(modulesPath);
			else await syncPublished();
		},
		configureServer(server) {
			server.watcher.add(sources);
			server.watcher.on('all', (_event, file) => {
				if (
					!sources.some((source) => {
						const path = relative(source, file);
						return !path.startsWith('..') && !isAbsolute(path);
					})
				)
					return;
				try {
					if (modulesPath) sync(modulesPath);
					server.ws.send({ type: 'full-reload' });
				} catch (error) {
					server.config.logger.error(`Could not sync addon docs: ${String(error)}`);
				}
			});
		}
	};
}
