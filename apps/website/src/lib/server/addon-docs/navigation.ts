import type { RouteGroupInput, SidebarItem } from '#lib/shared/route-data/index.js';

import type { getDocNavigation } from './index.js';

type DocTabs = ReturnType<typeof getDocNavigation>;

export function projectDocNavigation(
	group: RouteGroupInput | undefined,
	tabs: DocTabs,
	getPath: (tab: string, page: string) => string
) {
	const routes = new Map(
		(group?.routes ?? []).flatMap((route) =>
			route.href === '/docs/[...slug]' && route.path ? [[route.path, route] as const] : []
		)
	);
	const headerItems: SidebarItem[] = [];
	const searchGroups = tabs.flatMap((tab) => {
		const pages = tab.pages.flatMap((page) => {
			const path = getPath(tab.slug, page.slug);
			const route = routes.get(path);
			return route ? [{ page, route, path }] : [];
		});
		const index = pages.find(({ page }) => page.slug === '');
		if (!pages.length) return [];
		if (index) {
			headerItems.push({
				type: 'route',
				route: {
					...index.route,
					title: tab.title,
					description: tab.description ?? '',
					icon: tab.icon
				}
			});
		}
		const itemsFor = (groupPages: typeof tab.pages) =>
			groupPages.flatMap((page) => {
				const path = getPath(tab.slug, page.slug);
				if (!routes.has(path)) return [];
				return [
					{
						href: path,
						title: page.title,
						description: page.description ?? '',
						icon: page.icon
					}
				];
			});
		return [
			{
				title: tab.title,
				icon: tab.icon,
				items: tab.groups
					.filter((group) => !group.showTitle)
					.flatMap((group) => itemsFor(group.pages)),
				subGroups: tab.groups.flatMap((group) => {
					const items = itemsFor(group.pages);
					return group.showTitle && items.length
						? [{ title: group.title, icon: group.icon, items }]
						: [];
				})
			}
		];
	});

	return { headerItems, searchGroups };
}

export function projectDocSearchTexts(
	group: RouteGroupInput | undefined,
	tabs: DocTabs,
	getPath: (tab: string, page: string) => string,
	searchTexts: ReadonlyMap<string, string>
): Record<string, string> {
	const allowedPaths = new Set(
		(group?.routes ?? []).flatMap((route) =>
			route.href === '/docs/[...slug]' && route.path ? [route.path] : []
		)
	);
	return Object.fromEntries(
		tabs.flatMap((tab) =>
			tab.pages.flatMap((page) => {
				const path = getPath(tab.slug, page.slug);
				if (!allowedPaths.has(path)) return [];
				const content = searchTexts.get(`${tab.slug}/${page.slug}`);
				if (content === undefined)
					throw new Error(`Missing search text for "${tab.slug}/${page.slug}".`);
				return [[path, content]];
			})
		)
	);
}
