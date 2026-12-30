import type { RouteGroupInput } from '../../shared/route-data';
import { buildRouteGroups } from './groups';
import type { RouteAccess } from './types';

/** Unresolved dynamic routes have no concrete URL for a public listing. */
export function isSeoRoute(path: string, access: RouteAccess, devOnly = false): boolean {
	return (
		(!devOnly || import.meta.env.DEV) &&
		!path.includes('[') &&
		(access === 'public' || access === 'guest')
	);
}

export function getSeoRouteGroups(): RouteGroupInput[] {
	return buildRouteGroups((href, route) => isSeoRoute(href, route.access, route.devOnly));
}
