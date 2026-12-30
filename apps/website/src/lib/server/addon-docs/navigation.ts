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
		return [{
			title: tab.title,
			icon: tab.icon,
			items: pages.map(({ page, path }) => ({
				href: path,
				title: page.title,
				description: page.description ?? ''
			}))
		}];
	});

	return { headerItems, searchGroups };
}
