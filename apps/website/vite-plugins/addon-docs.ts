import { execFileSync } from 'node:child_process';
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
			for (const tab of getConfiguredTabs()) {
				const headers: Record<string, string> = {
					Accept: 'application/vnd.github+json',
					'User-Agent': 'godeco-docs'
				};
				if (githubToken) headers.Authorization = `Bearer ${githubToken}`;
				const response = await fetch(
					`https://api.github.com/repos/godecosystem/${tab.repository}/releases/latest`,
					{ headers }
				);
				if (response.status === 404) {
					const repository = await fetch(
						`https://api.github.com/repos/godecosystem/${tab.repository}`,
						{ headers }
					);
					if (repository.status === 404) {
						logger.warn(
							`Repository ${tab.repository} was not found or is inaccessible; skipping its documentation.`
						);
						continue;
					}
					if (!repository.ok) {
						throw new Error(
							`Could not access ${tab.repository}: GitHub returned ${repository.status}`
						);
					}
					logger.warn(
						`No published stable release for ${tab.repository}; skipping its documentation.`
					);
					continue;
				}
				if (!response.ok) {
					throw new Error(
						`Could not fetch the latest published release for ${tab.repository}: GitHub returned ${response.status}`
					);
				}
				const release: unknown = await response.json();
				if (
					!release ||
					typeof release !== 'object' ||
					!('tag_name' in release) ||
					typeof release.tag_name !== 'string' ||
					!/^v\d+\.\d+\.\d+$/.test(release.tag_name)
				) {
					throw new Error(`Invalid stable release tag for ${tab.repository}`);
				}
				execFileSync(
					'git',
					[
						'clone',
						'--quiet',
						'--depth',
						'1',
						'--branch',
						release.tag_name,
						'--single-branch',
						'--',
						`https://github.com/godecosystem/${tab.repository}.git`,
						join(directory, tab.repository)
					],
					{ stdio: 'pipe', env: { ...process.env, GIT_TERMINAL_PROMPT: '0' } }
				);
			}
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
