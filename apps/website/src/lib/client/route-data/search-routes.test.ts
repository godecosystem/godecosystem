import { describe, expect, it } from 'vitest';

import type {
	ExtendedRouteMetadata,
	RouteGroup,
	RouteLookup
} from '#lib/shared/route-data/index.ts';

import { toSearchGroup } from './search-routes';

describe('route search groups', () => {
	it('preserves nested groups and indexes a landing route only once', () => {
		const main: RouteGroup = {
			title: 'Main',
			href: '/',
			keywords: ['starter'],
			routes: []
		};
		const examples: RouteGroup = { title: 'Examples', routes: [] };
		const home: ExtendedRouteMetadata = {
			href: '/',
			title: 'Home',
			description: 'Start here',
			group: main
		};
		const view: ExtendedRouteMetadata = {
			href: '/docs/[...slug]',
			path: '/docs/view',
			title: 'View transitions',
			description: 'See examples',
			keywords: ['animation'],
			group: examples
		};
		main.routes.push(home);
		main.subGroups = { Examples: examples };
		examples.routes.push(view);
		const routes: RouteLookup = { '/': home, '/docs/[...slug]': view };

		const result = toSearchGroup(main, routes);

		expect(result.title).toBe('Main');
		expect(result.keywords).toEqual(['starter']);
		expect(result.associatedItem).toMatchObject({
			href: '/',
			title: 'Home'
		});
		expect(result.items).toEqual([]);
		expect(result.subGroups).toMatchObject([
			{
				title: 'Examples',
				items: [
					{
						href: '/docs/view',
						title: 'View transitions',
						keywords: ['animation']
					}
				]
			}
		]);
		expect(
			toSearchGroup(main, routes, (route) => `/base${route.path ?? route.href}`)
				.subGroups?.[0].items[0].href
		).toBe('/base/docs/view');
	});

	it('reports a landing route missing from the lookup', () => {
		const group: RouteGroup = { title: 'Main', href: '/', routes: [] };
		expect(() => toSearchGroup(group, {})).toThrow(
			'Missing landing route "/" for group "Main".'
		);
	});

	it('indexes each concrete dynamic entry using its own path', () => {
		const group: RouteGroup = { title: 'Components', routes: [] };
		group.routes.push(
			{
				href: '/docs/[...slug]',
				path: '/docs/components/button',
				title: 'Button',
				description: 'Component',
				group
			},
			{
				href: '/docs/[...slug]',
				path: '/docs/components/switch',
				title: 'Switch',
				description: 'Component',
				group
			}
		);
		expect(toSearchGroup(group, {}).items.map((item) => item.href)).toEqual([
			'/docs/components/button',
			'/docs/components/switch'
		]);
	});
});
