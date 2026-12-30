import { page } from '$app/state';
import { createContext } from 'svelte';
import type { Component } from 'svelte';
import routeIcons from 'virtual:route-icons';

import type {
	ExtendedRouteMetadata,
	RouteGroup,
	RouteGroupInput,
	RouteGroupLookup,
	RouteLookup,
	RoutePath
} from '#lib/shared/route-data/index.ts';

import { findRoute } from './route-lookup';

export type RouteContextProps = {
	getRouteGroups: () => RouteGroupInput[];
	getActiveRoutePath?: () => string;
};

export const getLucideIcon = (name?: string): Component | undefined => {
	if (!name) return undefined;

	const icon = routeIcons[name];
	if (!icon) throw new Error(`Route icon not configured: ${name}`);
	return icon;
};

class RouteContext {
	readonly #getRouteGroups: RouteContextProps['getRouteGroups'];
	readonly #getActiveRoutePath: RouteContextProps['getActiveRoutePath'];

	readonly groups = $derived.by(() => this.#processedMaps.groups);
	readonly routes = $derived.by(() => this.#processedMaps.routes);
	readonly activeRoute = $derived.by(() =>
		this.getRoute(this.#getActiveRoutePath?.() ?? page.url.pathname)
	);

	readonly #processedMaps = $derived.by(() => this.#processGroups(this.#getRouteGroups()));

	#processGroups(sourceGroups: RouteGroupInput[]) {
		const nextGroups: RouteGroupLookup = {};
		const nextRoutes: RouteLookup = {};

		const processGroup = (sourceGroup: RouteGroupInput): RouteGroup => {
			const group: RouteGroup = {
				title: sourceGroup.title,
				href: sourceGroup.href,
				keywords: sourceGroup.keywords,
				icon: getLucideIcon(sourceGroup.icon),
				routes: []
			};

			const processRoute = (sourceRoute: RouteGroupInput['routes'][number]) => {
				const route: ExtendedRouteMetadata = {
					...sourceRoute,
					icon: getLucideIcon(sourceRoute.icon),
					group
				};

				nextRoutes[route.path ?? route.href] = route;
				return route;
			};

			if (sourceGroup.landingRoute) {
				processRoute(sourceGroup.landingRoute);
			}
			for (const template of sourceGroup.routeTemplates ?? []) {
				processRoute(template);
			}
			for (const sourceRoute of sourceGroup.routes) {
				group.routes.push(processRoute(sourceRoute));
			}
			if (sourceGroup.subGroups) {
				group.subGroups = Object.fromEntries(
					Object.entries(sourceGroup.subGroups).map(([name, child]) => [
						name,
						processGroup(child)
					])
				);
			}
			return group;
		};

		for (const sourceGroup of sourceGroups) {
			nextGroups[sourceGroup.title] = processGroup(sourceGroup);
		}

		return { groups: nextGroups, routes: nextRoutes };
	}

	constructor(props: RouteContextProps) {
		this.#getRouteGroups = props.getRouteGroups;
		this.#getActiveRoutePath = props.getActiveRoutePath;
	}

	getAllGroups(): RouteGroup[] {
		return this.groups ? Object.values(this.groups) : [];
	}

	getAllRoutes(): ExtendedRouteMetadata[] {
		return this.routes
			? Object.values(this.routes).filter(
					(route): route is ExtendedRouteMetadata => route !== undefined
				)
			: [];
	}

	getGroup(title: string): RouteGroup | null {
		let groups: RouteGroupLookup | undefined = this.groups;
		let group: RouteGroup | undefined;
		for (const name of title.split('.')) {
			group = groups && Object.hasOwn(groups, name) ? groups[name] : undefined;
			groups = group?.subGroups;
		}
		return group ?? null;
	}

	getGroups(...titles: string[]): RouteGroup[] {
		return titles
			.map((title) => this.getGroup(title))
			.filter((group): group is RouteGroup => !!group);
	}

	getRoute<Path extends RoutePath>(href: Path): ExtendedRouteMetadata<Path> | null;
	getRoute(href: string): ExtendedRouteMetadata | null;
	getRoute(href: string): ExtendedRouteMetadata | null {
		return findRoute(this.routes, href, page.url.pathname, page.route.id);
	}

	getRoutes(...hrefs: RoutePath[]): ExtendedRouteMetadata[] {
		return hrefs
			.map((href) => this.getRoute(href))
			.filter((route): route is ExtendedRouteMetadata => !!route);
	}

	isActiveRoute(href: string): boolean {
		const active = this.activeRoute;
		return active !== null && active === this.getRoute(href);
	}
}

const [getRouteContext, set] = createContext<RouteContext>();

export { getRouteContext };

export function setRouteContext(props: RouteContextProps) {
	return set(new RouteContext(props));
}
