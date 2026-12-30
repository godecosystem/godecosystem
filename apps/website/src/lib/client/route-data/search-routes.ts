import type { GroupInputData } from '@repo/ui/search-dialog';

import type {
	ExtendedRouteMetadata,
	RouteGroup,
	RouteLookup
} from '#lib/shared/route-data/index.ts';

export function toSearchGroup(
	group: RouteGroup,
	routes: RouteLookup,
	getHref: (route: ExtendedRouteMetadata) => string = (route) => route.path ?? route.href
): GroupInputData {
	const landing = group.href ? routes[group.href] : undefined;
	if (group.href && !landing) {
		throw new Error(`Missing landing route "${group.href}" for group "${group.title}".`);
	}

	return {
		title: group.title,
		icon: group.icon,
		keywords: group.keywords,
		associatedItem: landing && !landing.href.includes('[') ? landing : undefined,
		items: group.routes
			.filter(
				(route) => (route.path || !route.href.includes('[')) && route.href !== landing?.href
			)
			.map((route) => ({ ...route, href: getHref(route) })),
		subGroups: Object.values(group.subGroups ?? {}).map((child) =>
			toSearchGroup(child, routes, getHref)
		)
	};
}
