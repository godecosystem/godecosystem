import { describe, expect, it } from 'vitest';

import { getConfiguredTabs } from '#lib/server/config/routes/docs.config.js';
import type { RouteGroupInput } from '#lib/shared/route-data/index.js';

import { projectDocNavigation, projectDocSearchTexts } from './navigation.js';

const tabs = getConfiguredTabs().map((tab) => {
	const pages = [
		{
			slug: '',
			title: 'Introduction',
			description: `${tab.title} introduction`,
			icon: 'book-open-check'
		},
		...(tab.slug === 'commands'
			? [
					{
						slug: 'installation',
						title: 'Installation',
						description: 'Install Commands',
						icon: undefined
					}
				]
			: [])
	];
	const integration = {
		slug: 'integration/discovery',
		title: 'Discovery',
		description: 'Discover commands',
		icon: 'route'
	};
	if (tab.slug === 'commands') pages.push(integration);
	return {
		...tab,
		description: `${tab.title} introduction`,
		github: `https://github.com/godecosystem/${tab.repository}`,
		groups: [
			{
				title: 'Getting Started',
				showTitle: false,
				collapsible: false,
				pages: pages.slice(0, tab.slug === 'commands' ? 2 : 1)
			},
			...(tab.slug === 'commands'
				? [
						{
							title: 'Integration',
							icon: 'route',
							showTitle: true,
							collapsible: true,
							pages: [integration]
						}
					]
				: [])
		],
		pages
	};
});
const getPath = (tab: string, page: string) => `/base/docs/${tab}${page ? `/${page}` : ''}`;
const searchTexts = new Map(
	tabs.flatMap((tab) =>
		tab.pages.map((page) => [`${tab.slug}/${page.slug}`, `Text for ${page.title}`] as const)
	)
);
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

		expect(result.headerItems.map((item) => item.type === 'route' && item.route.title)).toEqual(
			['Commands', 'Git Version', 'Router', 'Settings', 'UI']
		);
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
				{
					title: 'Introduction',
					href: '/base/docs/commands',
					description: 'Commands introduction',
					icon: 'book-open-check'
				},
				{
					title: 'Installation',
					href: '/base/docs/commands/installation',
					description: 'Install Commands'
				}
			],
			subGroups: [
				{
					title: 'Integration',
					icon: 'route',
					items: [
						{
							title: 'Discovery',
							href: '/base/docs/commands/integration/discovery',
							icon: 'route'
						}
					]
				}
			]
		});
	});

	it('includes only permitted pages and omits unavailable addon landing links', () => {
		const filtered = {
			...group,
			routes: group.routes.filter(
				(route) =>
					route.path !== '/base/docs/commands' && route.path !== '/base/docs/router'
			)
		};
		const result = projectDocNavigation(filtered, tabs, getPath);

		expect(result.headerItems.map((item) => item.type === 'route' && item.route.title)).toEqual(
			['Git Version', 'Settings', 'UI']
		);
		expect(result.searchGroups.map((tab) => tab.title)).toEqual([
			'Commands',
			'Git Version',
			'Settings',
			'UI'
		]);
		expect(result.searchGroups[0].items).toMatchObject([
			{ title: 'Installation', href: '/base/docs/commands/installation' }
		]);
		expect(result.searchGroups[0].subGroups[0].items).toHaveLength(1);
		expect(projectDocNavigation(undefined, tabs, getPath)).toEqual({
			headerItems: [],
			searchGroups: []
		});
	});

	it('omits empty navigation groups when their pages are not permitted', () => {
		const filtered = {
			...group,
			routes: group.routes.filter(
				(route) => route.path !== '/base/docs/commands/integration/discovery'
			)
		};
		expect(projectDocNavigation(filtered, tabs, getPath).searchGroups[0].subGroups).toEqual([]);
	});

	it('rejects missing search text for an allowed page', () => {
		expect(() => projectDocSearchTexts(group, tabs, getPath, new Map())).toThrow(
			'Missing search text for "commands/".'
		);
	});

	it('includes search text only for permitted paths, including the base path', () => {
		const filtered = {
			...group,
			routes: group.routes.filter((route) => route.path !== '/base/docs/commands')
		};
		const result = projectDocSearchTexts(filtered, tabs, getPath, searchTexts);
		expect(result['/base/docs/commands']).toBeUndefined();
		expect(result['/base/docs/commands/integration/discovery']).toBe('Text for Discovery');
		expect(projectDocSearchTexts(undefined, tabs, getPath, searchTexts)).toEqual({});
	});

	it('includes pages and addon links without descriptions', () => {
		const withoutDescriptions = tabs.map((tab) => ({
			...tab,
			description: undefined,
			pages: tab.pages.map((page) => ({
				...page,
				description: undefined
			})),
			groups: tab.groups.map((group) => ({
				...group,
				pages: group.pages.map((page) => ({
					...page,
					description: undefined
				}))
			}))
		}));
		const result = projectDocNavigation(group, withoutDescriptions, getPath);

		expect(result.headerItems[0]).toMatchObject({
			type: 'route',
			route: { description: '' }
		});
		expect(result.searchGroups[0].items).toMatchObject([
			{ title: 'Introduction', description: '' },
			{ title: 'Installation', description: '' }
		]);
	});
});
