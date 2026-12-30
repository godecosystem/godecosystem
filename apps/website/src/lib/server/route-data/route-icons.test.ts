import { createServer } from 'vite';
import { expect, it } from 'vitest';

import { routeIcons } from '../../../../vite-plugins/route-icons';

it('extracts route and group icons without interpreting metadata as icons', async () => {
	const server = await createServer({
		configFile: false,
		plugins: [
			routeIcons({
				filePaths: [
					'src/lib/server/route-data/test/route-icons.config.ts',
					'src/lib/server/config/routes/docs.config.ts'
				]
			})
		],
		server: { middlewareMode: true },
		appType: 'custom'
	});

	try {
		const resolved = await server.pluginContainer.resolveId('virtual:route-icons');
		if (!resolved) throw new Error('Route icon module was not resolved.');
		const source = await server.pluginContainer.load(resolved.id);
		if (!source) throw new Error('Route icon module was not loaded.');
		const code = typeof source === 'string' ? source : source.code;

		expect(code).toContain("import House from '@lucide/svelte/icons/house'");
		expect(code).toContain("import Layers from '@lucide/svelte/icons/layers'");
		expect(code).toContain('"book-open-check": BookOpenCheck');
		expect(code.match(/import Route from /g)).toHaveLength(1);
		expect(code).not.toContain('not-a-lucide-icon');
	} finally {
		await server.close();
	}
});

it('resolves kebab-case documentation icons', async () => {
	const server = await createServer({
		configFile: false,
		plugins: [routeIcons({ filePaths: ['src/lib/server/config/routes/docs.config.ts'] })],
		server: { middlewareMode: true },
		appType: 'custom'
	});
	try {
		const resolved = await server.pluginContainer.resolveId('virtual:route-icons');
		if (!resolved) throw new Error('Route icon module was not resolved.');
		const source = await server.pluginContainer.load(resolved.id);
		if (!source) throw new Error('Route icon module was not loaded.');
		const code = typeof source === 'string' ? source : source.code;
		expect(code).toContain('"book-open-check": BookOpenCheck');
		expect(code).toContain('"rocket": Rocket');
	} finally {
		await server.close();
	}
});
