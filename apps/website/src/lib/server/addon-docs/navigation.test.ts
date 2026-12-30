import { describe, expect, it } from 'vitest';

import { getConfiguredTabs } from '#lib/server/config/routes/docs.config.js';
import type { RouteGroupInput } from '#lib/shared/route-data/index.js';

import { projectDocNavigation } from './navigation.js';

const tabs = getConfiguredTabs().map((tab) => ({
	...tab,
	description: `${tab.title} introduction`,
	github: `https://github.com/godecosystem/${tab.repository}`,
	groups: [],
	pages: [
		{ slug: '', title: 'Introduction', description: `${tab.title} introduction`, icon: undefined },
		...(tab.slug === 'commands'
			? [{ slug: 'installation', title: 'Installation', description: 'Install Commands', icon: undefined }]
			: [])
	]
}));
const getPath = (tab: string, page: string) => `/base/docs/${tab}${page ? `/${page}` : ''}`;
const group: RouteGroupInput = {
	title: 'Documentation',
	routes: tabs.flatMap((tab) =>
		tab.pages.map((page) => ({
			href: '/docs/[...slug]' as const,
			path: getPath(tab.slug, page.slug),
			title: `${tab.title}: ${page.title}`,
			description: page.description
		}))
	)
};

describe('documentation navigation', () => {
	it('shows addon landing links and groups all authorized pages for search', () => {
		const result = projectDocNavigation(group, tabs, getPath);

		expect(result.headerItems.map((item) => item.type === 'route' && item.route.title))
			.toEqual(['Commands', 'Git Version', 'Router', 'Settings', 'UI']);
		expect(result.headerItems[0]).toMatchObject({
			type: 'route',
			route: {
				title: 'Commands',
				description: tabs[0].description,
				path: '/base/docs/commands',
				icon: 'Terminal'
			}
		});
		expect(result.searchGroups[0]).toMatchObject({
			title: 'Commands',
			items: [
				{ title: 'Introduction', href: '/base/docs/commands', description: 'Commands introduction' },
				{ title: 'Installation', href: '/base/docs/commands/installation', description: 'Install Commands' }
			]
		});
	});

	it('includes only permitted pages and omits unavailable addon landing links', () => {
		const filtered = {
			...group,
			routes: group.routes.filter((route) =>
				route.path !== '/base/docs/commands' && route.path !== '/base/docs/router'
			)
		};
		const result = projectDocNavigation(filtered, tabs, getPath);

		expect(result.headerItems.map((item) => item.type === 'route' && item.route.title))
			.toEqual(['Git Version', 'Settings', 'UI']);
		expect(result.searchGroups.map((tab) => tab.title))
			.toEqual(['Commands', 'Git Version', 'Settings', 'UI']);
		expect(result.searchGroups[0].items).toMatchObject([
			{ title: 'Installation', href: '/base/docs/commands/installation' }
		]);
		expect(projectDocNavigation(undefined, tabs, getPath))
			.toEqual({ headerItems: [], searchGroups: [] });
	});

	it('includes pages and addon links without descriptions', () => {
		const withoutDescriptions = tabs.map((tab) => ({
			...tab,
			description: undefined,
			pages: tab.pages.map((page) => ({ ...page, description: undefined }))
		}));
		const result = projectDocNavigation(group, withoutDescriptions, getPath);

		expect(result.headerItems[0]).toMatchObject({ type: 'route', route: { description: '' } });
		expect(result.searchGroups[0].items).toMatchObject([
			{ title: 'Introduction', description: '' },
			{ title: 'Installation', description: '' }
		]);
	});
});
