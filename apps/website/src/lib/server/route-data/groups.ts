import type { RouteGroupInput, RouteMetadataInput, RoutePath } from '../../shared/route-data';
import { routeEntries } from '../config/routes/route-entries.config';
import { routeDefinitions, routeGroupDefinitions } from '../config/routes/routes.config';
import type { RouteDefinition, RouteGroupDefinition } from './types';

export function getRouteMetadata(
	href: RoutePath,
	isAllowed: (href: RoutePath, route: RouteDefinition[RoutePath]) => boolean
): RouteMetadataInput | null {
	const definitions: Partial<RouteDefinition> = routeDefinitions;
	const route = definitions[href];
	if (!route) throw new Error(`Unknown route "${href}".`);
	if (!isAllowed(href, route)) return null;

	return {
		href,
		title: route.title,
		...(route.seo !== undefined ? { seo: route.seo } : {}),
		description: route.description,
		keywords: route.keywords,
		image: route.image,
		icon: route.icon,
		...(route.metadata !== undefined ? { metadata: route.metadata } : {})
	};
}

export function buildRouteGroups(
	isAllowed: (href: RoutePath, route: RouteDefinition[RoutePath]) => boolean
): RouteGroupInput[] {
	const definitions: RouteDefinition = routeDefinitions;
	const owners = new Map<RoutePath, { name: string }>();

	const getRoute = (href: RoutePath) => getRouteMetadata(href, isAllowed);

	const getGroups = (groups: RouteGroupDefinition, parents: string[] = []): RouteGroupInput[] =>
		Object.entries(groups)
			.map(([title, { href, routes: paths, subGroups, ...group }]) => {
				const name = [...parents, title].join('.');
				const owner = { name };
				for (const path of [...(href ? [href] : []), ...paths]) {
					if (!Object.hasOwn(definitions, path)) {
						throw new Error(`Unknown route "${path}" in group "${name}".`);
					}
					const previous = owners.get(path);
					if (previous && previous !== owner) {
						throw new Error(
							`Route "${path}" belongs to multiple groups: "${previous.name}" and "${name}".`
						);
					}
					owners.set(path, owner);
				}
				const routeTemplates: RouteMetadataInput[] = [];
				const routes = paths.flatMap((path) => {
					const route = getRoute(path);
					if (!route) return [];
					const provider = routeEntries[path];
					if (!provider) return [route];
					routeTemplates.push(route);
					const entries = provider();
					if (!entries.length) return [];

					const seen = new Set<string>();
					return entries.map((entry) => {
						const url = new URL(entry.path, 'https://route.invalid');
						if (
							!entry.path.startsWith('/') ||
							url.origin !== 'https://route.invalid' ||
							url.search ||
							url.hash ||
							url.pathname !== entry.path
						) {
							throw new Error(
								`Invalid entry path "${entry.path}" for route "${path}".`
							);
						}
						const concretePath = url.pathname;
						if (seen.has(concretePath)) {
							throw new Error(
								`Duplicate entry path "${concretePath}" for route "${path}".`
							);
						}
						seen.add(concretePath);
						return { ...route, title: entry.title, path: concretePath };
					});
				});
				const landingRoute = href ? getRoute(href) : null;
				const children = subGroups ? getGroups(subGroups, [...parents, title]) : [];

				return {
					...group,
					title,
					href: landingRoute?.href,
					landingRoute: landingRoute ?? undefined,
					routes,
					...(routeTemplates.length ? { routeTemplates } : {}),
					...(children.length
						? {
								subGroups: Object.fromEntries(
									children.map((child) => [child.title, child])
								)
							}
						: {})
				};
			})
			.filter(
				(group) =>
					group.landingRoute ||
					group.routes.length > 0 ||
					group.routeTemplates?.length ||
					group.subGroups
			);

	return getGroups(routeGroupDefinitions);
}
