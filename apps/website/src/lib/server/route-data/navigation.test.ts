import { beforeEach, describe, expect, it, vi } from 'vitest';

import { canAccessRoute, getAllowedNavigation, getAllowedRouteGroups } from './navigation';
import { getSeoRouteGroups } from './seo';
import type { AccessContext } from './types';

const config = vi.hoisted(() => {
	const mainRoutes: string[] = [];
	const example: {
		title: string;
		description: string;
		icon: string;
		access: string | [string, ...string[]];
		accessRule?: 'any' | 'all';
	} = { title: 'Example', description: 'Example page', icon: 'Layers', access: 'public' };

	return {
		routeDefinitions: {
			'/': { title: 'Home', description: 'Home page', icon: 'House', access: 'public' },
			'/features/view': example,
			'/features/components/[slug]': {
				title: 'Component documentation',
				description: 'Component page',
				icon: 'Layers',
				access: 'public'
			}
		},
		routeGroupDefinitions: {
			Main: {
				href: '/',
				routes: mainRoutes,
				subGroups: { Examples: { routes: ['/features/view'], icon: 'Layers' } }
			}
		}
	};
});

vi.mock('../config/routes/routes.config', () => config);
const entries = vi.hoisted(() => ({
	values: [
		{ title: 'Button', path: '/features/components/button' },
		{ title: 'Switch', path: '/features/components/switch' }
	]
}));
vi.mock('../config/routes/route-entries.config', () => ({
	routeEntries: { '/features/components/[slug]': () => entries.values }
}));

const guest = { isLoggedIn: false, effectiveRoles: [] };
const member = { isLoggedIn: true, effectiveRoles: ['member'] };

beforeEach(() => {
	config.routeDefinitions['/features/view'].access = 'public';
	config.routeDefinitions['/features/view'].accessRule = undefined;
	config.routeDefinitions['/features/components/[slug]'].access = 'public';
	config.routeGroupDefinitions.Main.href = '/';
	config.routeGroupDefinitions.Main.routes = [];
	config.routeGroupDefinitions.Main.subGroups.Examples.routes = ['/features/view'];
	entries.values = [
		{ title: 'Button', path: '/features/components/button' },
		{ title: 'Switch', path: '/features/components/switch' }
	];
});

describe('getAllowedRouteGroups', () => {
	it('returns serializable landing routes and nested public groups', () => {
		const groups = getAllowedRouteGroups(guest, false);

		expect(groups).toMatchObject([
			{
				title: 'Main',
				href: '/',
				landingRoute: { href: '/', title: 'Home', icon: 'House' },
				routes: [],
				subGroups: {
					Examples: {
						title: 'Examples',
						icon: 'Layers',
						routes: [{ href: '/features/view', title: 'Example', icon: 'Layers' }]
					}
				}
			}
		]);
		const serialized = JSON.stringify(groups);
		expect(serialized).not.toContain('"access"');
		expect(serialized).not.toContain('"accessRule"');
		expect(JSON.parse(serialized)[0].subGroups.Examples.routes[0].icon).toBe('Layers');
	});

	it('hides restricted routes when auth is disabled and retains a public landing-only group', () => {
		config.routeDefinitions['/features/view'].access = 'member';
		const groups = getAllowedRouteGroups(member, false);

		expect(groups).toHaveLength(1);
		expect(groups[0]?.landingRoute?.href).toBe('/');
		expect(groups[0]?.subGroups).toBeUndefined();
	});

	it('filters nested routes using the authenticated visitor roles', () => {
		config.routeDefinitions['/features/view'].access = ['member', 'admin'];
		config.routeDefinitions['/features/view'].accessRule = 'all';
		expect(getAllowedRouteGroups(member, true)[0]?.subGroups).toBeUndefined();

		const admin = { isLoggedIn: true, effectiveRoles: ['member', 'admin'] };
		expect(getAllowedRouteGroups(admin, true)[0]?.subGroups?.Examples?.routes).toHaveLength(1);
	});

	it('does not expose a restricted landing route when its group has public children', () => {
		config.routeDefinitions['/features/view'].access = 'guest';
		config.routeGroupDefinitions.Main.href = '/features/view';
		config.routeGroupDefinitions.Main.subGroups.Examples.routes = ['/'];

		const group = getAllowedRouteGroups(guest, false)[0];
		expect(group?.href).toBeUndefined();
		expect(group?.landingRoute).toBeUndefined();
		expect(group?.subGroups?.Examples?.routes[0]?.href).toBe('/');
	});

	it('rejects duplicate membership, even when the route would be filtered out', () => {
		config.routeDefinitions['/features/view'].access = 'admin';
		config.routeGroupDefinitions.Main.routes = ['/features/view'];

		expect(() => getAllowedRouteGroups(guest, false)).toThrow(
			'Route "/features/view" belongs to multiple groups: "Main" and "Main.Examples".'
		);
		expect(() => getSeoRouteGroups()).toThrow('belongs to multiple groups');
	});

	it('allows a landing route to also appear in its own group', () => {
		config.routeGroupDefinitions.Main.routes = ['/'];
		expect(getAllowedRouteGroups(guest, false)[0]?.routes[0]?.href).toBe('/');
	});

	it('rejects group paths that are missing from the registry', () => {
		config.routeGroupDefinitions.Main.subGroups.Examples.routes = ['/missing'];
		expect(() => getAllowedRouteGroups(guest, false)).toThrow(
			'Unknown route "/missing" in group "Main.Examples".'
		);
	});

	it('expands registered dynamic entries and applies the template access policy', () => {
		config.routeGroupDefinitions.Main.subGroups.Examples.routes = [
			'/features/components/[slug]'
		];
		const group = getAllowedRouteGroups(guest, false)[0]?.subGroups?.Examples;
		expect(group?.routes).toMatchObject([
			{
				href: '/features/components/[slug]',
				path: '/features/components/button',
				title: 'Button'
			},
			{
				href: '/features/components/[slug]',
				path: '/features/components/switch',
				title: 'Switch'
			}
		]);
		expect(group?.routeTemplates).toMatchObject([{ href: '/features/components/[slug]' }]);
		const navigation = getAllowedNavigation(
			[{ type: 'group', name: 'Main.Examples' }],
			guest,
			false
		);
		expect(navigation.mobileSidebarItems).toMatchObject([
			{ items: [{ route: { title: 'Button' } }, { route: { title: 'Switch' } }] }
		]);
		config.routeDefinitions['/features/components/[slug]'].access = 'member';
		expect(getAllowedRouteGroups(guest, true)[0]?.subGroups).toBeUndefined();
		expect(getAllowedRouteGroups(member, true)[0]?.subGroups?.Examples?.routes).toHaveLength(2);
		expect(getSeoRouteGroups()[0]?.subGroups).toBeUndefined();
	});

	it('rejects duplicate and external entry paths', () => {
		config.routeGroupDefinitions.Main.subGroups.Examples.routes = [
			'/features/components/[slug]'
		];
		entries.values[1] = { title: 'Duplicate', path: entries.values[0].path };
		expect(() => getAllowedRouteGroups(guest, false)).toThrow('Duplicate entry path');
		entries.values[1] = { title: 'External', path: 'https://other.example/component' };
		expect(() => getAllowedRouteGroups(guest, false)).toThrow('Invalid entry path');
	});

	it('preserves a provider’s base path and handles an empty entry list', () => {
		config.routeGroupDefinitions.Main.subGroups.Examples.routes = [
			'/features/components/[slug]'
		];
		entries.values = [{ title: 'Button', path: '/base/features/components/button' }];
		const group = getAllowedRouteGroups(guest, false)[0]?.subGroups?.Examples;
		expect(group?.routes[0]?.path).toBe('/base/features/components/button');
		entries.values = [];
		const empty = getAllowedRouteGroups(guest, false)[0]?.subGroups?.Examples;
		expect(empty?.routes).toEqual([]);
		expect(empty?.routeTemplates).toHaveLength(1);
	});
});

describe('canAccessRoute', () => {
	it('checks public, guest, logged-in, and single-role access', () => {
		expect(canAccessRoute('public', guest)).toBe(true);
		expect(canAccessRoute('guest', guest)).toBe(true);
		expect(canAccessRoute('guest', member)).toBe(false);
		expect(canAccessRoute('loggedin', guest)).toBe(false);
		expect(canAccessRoute('loggedin', member)).toBe(true);
		expect(canAccessRoute('member', member)).toBe(true);
		expect(canAccessRoute('admin', member)).toBe(false);
		expect(canAccessRoute('member', { isLoggedIn: false, effectiveRoles: ['member'] })).toBe(
			false
		);
	});

	describe('getAllowedNavigation', () => {
		it('resolves and filters header entries independently from the mobile menu', () => {
			config.routeDefinitions['/features/view'].access = 'member';
			const header = [
				{ type: 'group', name: 'Main.Examples' },
				{ type: 'route', href: '/' }
			] as const;

			expect(
				getAllowedNavigation([], guest, true, header).headerNavigationItems
			).toMatchObject([{ type: 'route', route: { href: '/' } }]);
			const result = getAllowedNavigation([], member, true, header);
			expect(result.mobileSidebarItems).toEqual([]);
			expect(result.headerNavigationItems).toMatchObject([
				{ type: 'section', title: 'Examples', items: [{ type: 'route' }] },
				{ type: 'route', route: { href: '/' } }
			]);
		});

		it('resolves standalone routes, nested groups, and custom sections in configured order', () => {
			const { mobileSidebarItems: items } = getAllowedNavigation(
				[
					{ type: 'route', href: '/' },
					{
						type: 'section',
						title: 'Custom',
						items: [{ type: 'group', name: 'Main.Examples' }]
					},
					{ type: 'group', name: 'Main' }
				],
				guest,
				false
			);

			expect(items).toMatchObject([
				{ type: 'route', route: { href: '/' } },
				{
					type: 'section',
					title: 'Custom',
					items: [{ type: 'section', title: 'Examples', items: [{ type: 'route' }] }]
				},
				{
					type: 'section',
					title: 'Main',
					landingRoute: { href: '/' },
					items: [{ type: 'section', title: 'Examples' }]
				}
			]);
			expect(JSON.stringify(items)).not.toContain('"access"');
		});

		it('filters unauthorized items and removes empty sections without leaking their titles', () => {
			config.routeDefinitions['/features/view'].access = 'member';
			const entries = [
				{
					type: 'section',
					title: 'Secret',
					items: [{ type: 'group', name: 'Main.Examples' }]
				},
				{ type: 'route', href: '/features/view' }
			] as const;
			expect(getAllowedNavigation(entries, guest, true).mobileSidebarItems).toEqual([]);
			expect(getAllowedNavigation(entries, member, true).mobileSidebarItems).toHaveLength(2);
			expect(getAllowedNavigation(entries, member, false).mobileSidebarItems).toEqual([]);
		});

		it('resolves a route that is not assigned to a group', () => {
			config.routeGroupDefinitions.Main.subGroups.Examples.routes = [];
			const { mobileSidebarItems: items } = getAllowedNavigation(
				[{ type: 'route', href: '/features/view' }],
				guest,
				false
			);
			expect(items).toMatchObject([{ type: 'route', route: { href: '/features/view' } }]);
		});

		it('keeps section identities distinct and stable when access filtering changes', () => {
			config.routeDefinitions['/features/view'].access = 'member';
			const entries = [
				{ type: 'route', href: '/features/view' },
				{ type: 'group', name: 'Main' },
				{ type: 'group', name: 'Main' }
			] as const;
			const sectionIds = (context: AccessContext) =>
				getAllowedNavigation(entries, context, true)
					.mobileSidebarItems.filter((item) => item.type === 'section')
					.map((item) => item.id);
			const guestIds = sectionIds(guest);
			expect(guestIds).toHaveLength(2);
			expect(new Set(guestIds).size).toBe(2);
			expect(sectionIds(member)).toEqual(guestIds);
		});

		it('rejects unknown routes and groups', () => {
			expect(() =>
				getAllowedNavigation([{ type: 'group', name: 'Main.Missing' }], guest, false)
			).toThrow('Unknown sidebar group "Main.Missing".');
			expect(() =>
				getAllowedNavigation(
					// @ts-expect-error Runtime validation also protects against invalid configuration.
					[{ type: 'route', href: '/missing' }],
					guest,
					false
				)
			).toThrow('Unknown sidebar route "/missing".');
		});
	});

	it('supports any or all roles and rejects an empty role name', () => {
		expect(canAccessRoute(['member', 'admin'], member)).toBe(true);
		expect(canAccessRoute(['member', 'admin'], member, 'all')).toBe(false);
		expect(canAccessRoute('', member)).toBe(false);
	});
});
