// @vitest-environment node
import {
	existsSync,
	mkdirSync,
	mkdtempSync,
	readFileSync,
	rmSync,
	statSync,
	unlinkSync,
	utimesSync,
	writeFileSync
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { createServer } from 'vite';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { addonDocs } from '../../../../vite-plugins/addon-docs';
import { getConfiguredTabs } from '../config/routes/docs.config';
import { createDocsManifest } from './manifest';

vi.mock('node:child_process', async (importOriginal) => ({
	...(await importOriginal<typeof import('node:child_process')>()),
	execFileSync: vi.fn((_command: string, args: string[]) => {
		const destination = args.at(-1);
		if (!destination) throw new Error('Missing checkout path');
		mkdirSync(join(destination, 'docs'), { recursive: true });
		writeFileSync(join(destination, 'docs', 'index.md'), args[5]);
	})
}));

const directories: string[] = [];
afterEach(() => {
	vi.unstubAllGlobals();
	for (const directory of directories.splice(0))
		rmSync(directory, { recursive: true, force: true });
});

function temporaryDirectory() {
	const directory = mkdtempSync(join(tmpdir(), 'godeco-sync-test-'));
	directories.push(directory);
	return directory;
}

describe('addon docs sync', () => {
	it('copies local addon docs', async () => {
		const root = temporaryDirectory();
		const modules = join(root, 'modules');
		for (const tab of getConfiguredTabs()) {
			const docs = join(modules, tab.repository, 'docs');
			mkdirSync(docs, { recursive: true });
			writeFileSync(join(docs, 'index.md'), tab.title);
		}
		const server = await createServer({
			configFile: false,
			root,
			plugins: [addonDocs(modules)]
		});
		try {
			expect(
				readFileSync(
					join(root, 'src/lib/server/addon-docs/content/godeco-commands/index.md'),
					'utf8'
				)
			).toBe('Commands');
		} finally {
			await server.close();
		}
	});

	it('removes stale content when a local addon docs directory disappears', async () => {
		const root = temporaryDirectory();
		const modules = join(root, 'modules');
		const source = join(modules, 'godeco-commands', 'docs');
		mkdirSync(source, { recursive: true });
		writeFileSync(join(source, 'index.md'), 'Commands');
		const server = await createServer({
			configFile: false,
			root,
			plugins: [addonDocs(modules)]
		});
		try {
			const output = join(root, 'src/lib/server/addon-docs/content/godeco-commands/index.md');
			expect(existsSync(output)).toBe(true);
			rmSync(source, { recursive: true });
			server.watcher.emit('all', 'unlinkDir', source);
			expect(existsSync(output)).toBe(false);
		} finally {
			await server.close();
		}
	});

	it('updates changed docs without removing unchanged landing pages', async () => {
		const root = temporaryDirectory();
		const modules = join(root, 'modules');
		for (const tab of getConfiguredTabs()) {
			const docs = join(modules, tab.repository, 'docs');
			mkdirSync(join(docs, 'nested'), { recursive: true });
			writeFileSync(join(docs, 'index.md'), tab.title);
			writeFileSync(join(docs, 'nested', 'old.md'), 'Old');
		}
		const source = join(modules, 'godeco-commands', 'docs');
		const output = join(root, 'src/lib/server/addon-docs/content/godeco-commands');
		const server = await createServer({
			configFile: false,
			root,
			plugins: [addonDocs(modules)]
		});
		try {
			const landing = join(output, 'index.md');
			const date = new Date('2020-01-01T00:00:00Z');
			utimesSync(landing, date, date);
			const directory = statSync(output).ino;
			unlinkSync(join(source, 'nested', 'old.md'));
			writeFileSync(join(source, 'nested', 'new.md'), 'New');
			writeFileSync(join(source, 'installation.md'), 'Updated');
			server.watcher.emit('all', 'add', join(source, 'nested', 'new.md'));

			expect(statSync(output).ino).toBe(directory);
			expect(statSync(landing).mtimeMs).toBe(date.getTime());
			expect(readFileSync(landing, 'utf8')).toBe('Commands');
			expect(readFileSync(join(output, 'nested', 'new.md'), 'utf8')).toBe('New');
			expect(readFileSync(join(output, 'installation.md'), 'utf8')).toBe('Updated');
			expect(existsSync(join(output, 'nested', 'old.md'))).toBe(false);
		} finally {
			await server.close();
		}
	});

	it('loads the manifest on repeated requests from a path containing spaces', async () => {
		const root = join(temporaryDirectory(), 'site with spaces');
		const modules = join(root, 'modules');
		const page = '---\ndescription: Test page\n---\n\nContent.';
		for (const tab of getConfiguredTabs()) {
			const docs = join(modules, tab.repository, 'docs');
			mkdirSync(docs, { recursive: true });
			if (tab.slug === 'router') {
				mkdirSync(join(docs, 'getting-started'));
				writeFileSync(join(docs, 'getting-started', 'introduction.md'), page);
				writeFileSync(join(docs, 'getting-started', 'quick-start.md'), page);
			} else {
				writeFileSync(join(docs, 'index.md'), page);
			}
		}
		const entry = join(root, 'src/lib/server/addon-docs');
		mkdirSync(entry, { recursive: true });
		writeFileSync(
			join(entry, 'index.js'),
			"export const sources = import.meta.glob('./content/**/*.md', { query: '?raw', import: 'default', eager: true });"
		);
		const server = await createServer({
			configFile: false,
			root,
			appType: 'custom',
			server: { port: 0 },
			plugins: [addonDocs(modules)]
		});
		server.middlewares.use('/docs/router', async (_request, response, next) => {
			try {
				const { sources } = await server.ssrLoadModule(
					'/src/lib/server/addon-docs/index.js'
				);
				createDocsManifest(sources);
				response.end('OK');
			} catch (error) {
				next(error);
			}
		});
		try {
			await server.listen();
			const address = server.httpServer?.address();
			if (!address || typeof address === 'string')
				throw new Error('Missing test server address');
			for (let i = 0; i < 3; i++) {
				const response = await fetch(`http://localhost:${address.port}/docs/router`, {
					headers: { 'cache-control': 'no-cache' }
				});
				expect(response.status).toBe(200);
				expect(await response.text()).toBe('OK');
			}
		} finally {
			await server.close();
		}
	});

	it('checks out GitHub latest release tags when no local path is set', async () => {
		const root = temporaryDirectory();
		const request = vi.fn(async () => new Response(JSON.stringify({ tag_name: 'v1.2.3' })));
		vi.stubGlobal('fetch', request);
		const server = await createServer({
			configFile: false,
			root,
			plugins: [addonDocs(undefined, 'test-token')]
		});
		try {
			expect(request).toHaveBeenCalledTimes(getConfiguredTabs().length);
			expect(request).toHaveBeenCalledWith(
				expect.any(String),
				expect.objectContaining({
					headers: expect.objectContaining({ Authorization: 'Bearer test-token' })
				})
			);
			expect(
				readFileSync(
					join(root, 'src/lib/server/addon-docs/content/godeco-commands/index.md'),
					'utf8'
				)
			).toBe('v1.2.3');
		} finally {
			await server.close();
		}
	});

	it('skips addons without releases and clears their stale content', async () => {
		const root = temporaryDirectory();
		const stale = join(root, 'src/lib/server/addon-docs/content/godeco-router');
		mkdirSync(stale, { recursive: true });
		writeFileSync(join(stale, 'index.md'), 'Old docs');
		vi.stubGlobal(
			'fetch',
			vi.fn(async (url: string) => {
				if (url.endsWith('/godeco-commands/releases/latest')) {
					return new Response(JSON.stringify({ tag_name: 'v1.2.3' }));
				}
				return new Response(null, { status: url.endsWith('/releases/latest') ? 404 : 200 });
			})
		);
		const server = await createServer({
			configFile: false,
			root,
			plugins: [addonDocs(undefined)]
		});
		try {
			expect(existsSync(stale)).toBe(false);
			expect(
				readFileSync(
					join(root, 'src/lib/server/addon-docs/content/godeco-commands/index.md'),
					'utf8'
				)
			).toBe('v1.2.3');
		} finally {
			await server.close();
		}
	});

	it('skips repositories GitHub cannot find or access', async () => {
		const root = temporaryDirectory();
		vi.stubGlobal(
			'fetch',
			vi.fn(async () => new Response(null, { status: 404 }))
		);
		const server = await createServer({
			configFile: false,
			root,
			plugins: [addonDocs(undefined)]
		});
		try {
			expect(
				existsSync(join(root, 'src/lib/server/addon-docs/content/godeco-commands'))
			).toBe(false);
		} finally {
			await server.close();
		}
	});

	it('fails explicitly when repository access is forbidden', async () => {
		const root = temporaryDirectory();
		vi.stubGlobal(
			'fetch',
			vi.fn(
				async (url: string) =>
					new Response(null, { status: url.endsWith('/releases/latest') ? 404 : 403 })
			)
		);
		await expect(
			createServer({ configFile: false, root, plugins: [addonDocs(undefined)] })
		).rejects.toThrow('Could not access godeco-commands: GitHub returned 403');
	});

	it('fails explicitly on release API errors', async () => {
		const root = temporaryDirectory();
		vi.stubGlobal(
			'fetch',
			vi.fn(async () => new Response(null, { status: 503 }))
		);
		await expect(
			createServer({ configFile: false, root, plugins: [addonDocs(undefined)] })
		).rejects.toThrow('GitHub returned 503');
	});
});
