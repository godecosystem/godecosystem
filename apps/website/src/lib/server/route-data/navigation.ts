import type { RouteGroupInput, RoutePath, SidebarItem } from '../../shared/route-data';
import { routeDefinitions, routeGroupDefinitions } from '../config/routes/routes.config';
import { buildRouteGroups, getRouteMetadata } from './groups';
import type {
	AccessContext,
	AccessRule,
	RouteAccess,
	RouteDefinition,
	RouteGroupDefinition,
	SidebarItemDefinition
} from './types';

export function canAccessRoute(
	access: RouteAccess,
	context: AccessContext,
	rule: AccessRule = 'any'
): boolean {
	if (access === 'public') return true;
	if (access === 'guest') return !context.isLoggedIn;
	if (access === 'loggedin') return context.isLoggedIn;
	if (!context.isLoggedIn) return false;

	const roles = typeof access === 'string' ? [access] : access;
	if (roles.length === 0 || roles.some((role) => !role)) return false;
	return rule === 'all'
		? roles.every((role) => context.effectiveRoles.includes(role))
		: roles.some((role) => context.effectiveRoles.includes(role));
}

export function getAllowedRouteGroups(
	context: AccessContext,
	authEnabled: boolean
): RouteGroupInput[] {
	return buildRouteGroups((_href, route) => isAllowed(route, context, authEnabled));
}

function isAllowed(
	route: RouteDefinition[RoutePath],
	context: AccessContext,
	authEnabled: boolean
) {
	return (
		(!route.devOnly || import.meta.env.DEV) &&
		(authEnabled || route.access === 'public') &&
		canAccessRoute(route.access, context, route.accessRule)
	);
}

export function getAllowedNavigation(
	items: readonly SidebarItemDefinition[],
	context: AccessContext,
	authEnabled: boolean,
	headerItems: readonly SidebarItemDefinition[] = []
): {
	routeGroups: RouteGroupInput[];
	mobileSidebarItems: SidebarItem[];
	headerNavigationItems: SidebarItem[];
} {
	const groups = getAllowedRouteGroups(context, authEnabled);
	const definitions: RouteGroupDefinition = routeGroupDefinitions;

	const groupExists = (name: string): boolean => {
		let current: RouteGroupDefinition | undefined = definitions;
		for (const part of name.split('.')) {
			if (!current || !Object.hasOwn(current, part)) return false;
			current = current[part].subGroups;
		}
		return true;
	};

	const findGroup = (name: string): RouteGroupInput | undefined => {
		let current = Object.fromEntries(groups.map((group) => [group.title, group]));
		let group: RouteGroupInput | undefined;
		for (const part of name.split('.')) {
			group = Object.hasOwn(current, part) ? current[part] : undefined;
			if (!group) return undefined;
			current = group.subGroups ?? {};
		}
		return group;
	};

	const fromGroup = (group: RouteGroupInput, path: (string | number)[]): SidebarItem | null => {
		const children: SidebarItem[] = group.routes
			.filter((route) => route.path || !route.href.includes('['))
			.map((route) => ({ type: 'route', route }));
		for (const child of Object.values(group.subGroups ?? {})) {
			const item = fromGroup(child, [...path, child.title]);
			if (item) children.push(item);
		}
		const landingRoute = group.landingRoute?.href.includes('[')
			? undefined
			: group.landingRoute;
		if (!children.length && !landingRoute) return null;
		return {
			type: 'section',
			id: JSON.stringify(path),
			title: group.title,
			icon: group.icon,
			landingRoute,
			items: children
		};
	};

	const resolve = (
		entries: readonly SidebarItemDefinition[],
		path: number[] = []
	): SidebarItem[] =>
		entries.flatMap((entry, index): SidebarItem[] => {
			const entryPath = [...path, index];
			if (entry.type === 'route') {
				if (!Object.hasOwn(routeDefinitions, entry.href)) {
					throw new Error(`Unknown sidebar route "${entry.href}".`);
				}
				const route = getRouteMetadata(entry.href, (_href, definition) =>
					isAllowed(definition, context, authEnabled)
				);
				return route && !route.href.includes('[') ? [{ type: 'route', route }] : [];
			}
			if (entry.type === 'group') {
				if (!groupExists(entry.name))
					throw new Error(`Unknown sidebar group "${entry.name}".`);
				const group = findGroup(entry.name);
				const item = group && fromGroup(group, entryPath);
				return item ? [item] : [];
			}
			const children = resolve(entry.items, entryPath);
			return children.length
				? [
						{
							type: 'section',
							id: JSON.stringify(entryPath),
							title: entry.title,
							items: children
						}
					]
				: [];
		});

	return {
		routeGroups: groups,
		mobileSidebarItems: resolve(items),
		headerNavigationItems: resolve(headerItems)
	};
}
