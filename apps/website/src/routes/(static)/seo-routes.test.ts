import { describe, expect, it, vi } from 'vitest';

import { routeDefinitions } from '#lib/server/config/routes/routes.config.ts';
import { getRouteMetadata } from '#lib/server/route-data/groups.ts';

import { GET as getLlms } from './llms.txt/+server';
import { GET as getSitemap } from './sitemap.xml/+server';

vi.mock('#lib/server/config/routes/routes.config.ts', () => ({
	routeDefinitions: {
		'/': {
			title: 'Home',
			description: 'Public',
			seo: { title: 'Public home page', description: 'Public SEO description' },
			access: 'public'
		},
		'/view-example': { title: 'Guest', description: 'Guest route', access: 'guest' },
		'/guest-landing': { title: 'Guest landing', description: 'Landing', access: 'guest' },
		'/docs/[...slug]': { title: 'Docs', description: 'Docs', access: 'public' },
		'/test/[id]': { title: 'Dynamic', description: 'Needs an ID', access: 'public' },
		'/signed-in': { title: 'Signed in', description: 'Private', access: 'loggedin' },
		'/admin': { title: 'Admin', description: 'Restricted', access: 'admin' },
		'/member': { title: 'Member', description: 'Restricted', access: ['member'] }
	},
	routeGroupDefinitions: {
		Main: {
			href: '/',
			routes: ['/', '/view-example', '/test/[id]', '/signed-in', '/admin', '/member'],
			subGroups: {
				Guest: { href: '/guest-landing', routes: [] }
			}
		}
	}
}));
vi.mock('#lib/server/addon-docs/index.js', () => ({
	getDocSlugs: () => [{ slug: 'router' }, { slug: 'router/routing/navigation' }]
}));
vi.mock('#lib/server/config/site-url.ts', () => ({
	getAbsoluteSiteUrl: (path: string) => new URL(path, 'https://example.com/').href
}));
vi.mock('../../lib/server/config/routes/route-entries.config', () => ({ routeEntries: {} }));

describe('anonymous SEO route listings', () => {
	it('preserves SEO overrides without changing navigation and search metadata', () => {
		expect(getRouteMetadata('/', () => true)).toMatchObject({
			title: 'Home',
			description: 'Public',
			seo: { title: 'Public home page', description: 'Public SEO description' }
		});
	});

	it('includes public and guest routes but excludes signed-in and role-restricted routes', async () => {
		const sitemap = await getSitemap().text();
		const llms = await getLlms().text();

		for (const text of [sitemap, llms]) {
			expect(text).toContain('https://example.com/');
			expect(text).toContain('https://example.com/view-example');
			expect(text).toContain('https://example.com/guest-landing');
			expect(text).not.toContain('https://example.com/signed-in');
			expect(text).not.toContain('https://example.com/admin');
			expect(text).not.toContain('https://example.com/member');
			expect(text).not.toContain('https://example.com/test/');
		}
		expect(llms.match(/\[Home\]/g)).toHaveLength(1);
		expect(sitemap).toContain('https://example.com/docs/router</loc>');
		expect(sitemap).toContain('https://example.com/docs/router/routing/navigation</loc>');
		expect(sitemap).not.toContain('https://example.com/docs/[...slug]');
	});

	it('excludes documentation entries when the route is restricted', async () => {
		const route = routeDefinitions['/docs/[...slug]'];
		const access = route.access;
		Object.assign(route, { access: 'loggedin' });
		try {
			const sitemap = await getSitemap().text();
			expect(sitemap).not.toContain('https://example.com/docs/router');
		} finally {
			Object.assign(route, { access });
		}
	});
});
