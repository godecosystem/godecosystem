// @vitest-environment node
import { createServer } from 'vite';
import { expect, it } from 'vitest';

it('isolates state across server renders in the same process', { timeout: 30_000 }, async () => {
	const server = await createServer({
		configFile: 'vite.config.js',
		server: { middlewareMode: true, hmr: false, ws: false },
		appType: 'custom',
		logLevel: 'error'
	});
	try {
		const module: unknown = await server.ssrLoadModule(
			'/src/notification/test/notification-ssr-harness.ts'
		);
		if (
			typeof module !== 'object' ||
			module === null ||
			!('renderNotification' in module) ||
			typeof module.renderNotification !== 'function'
		)
			throw new Error('The SSR fixture does not export renderNotification.');
		const first: unknown = module.renderNotification('First request');
		const second: unknown = module.renderNotification('Second request');
		expect(first).toContain('1: First request');
		expect(second).toContain('1: Second request');
		expect(second).not.toContain('First request');
	} finally {
		await server.close();
	}
});
