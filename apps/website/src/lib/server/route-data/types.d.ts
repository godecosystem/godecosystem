import type { IconName, RouteMetadataInput, RoutePath } from '#lib/shared/route-data/index.js';

/** A public, guest-only, signed-in, or role-restricted route. */
export type RouteAccess = string | readonly [string, ...string[]];
export type AccessRule = 'any' | 'all';
export type AccessContext = {
	isLoggedIn: boolean;
	effectiveRoles: readonly string[];
};

/** Route metadata and server-only access policy. */
export type RouteDefinition = {
	[Path in RoutePath]: Omit<RouteMetadataInput<Path>, 'href'> & {
		access: RouteAccess;
		accessRule?: AccessRule;
		devOnly?: boolean;
	};
};

/** Ordered routes and nested navigation groups. */
export type RouteGroupDefinition<Path extends RoutePath = RoutePath> = Record<
	string,
	{
		href?: Path;
		keywords?: string[];
		icon?: IconName;
		routes: readonly Path[];
		subGroups?: RouteGroupDefinition<Path>;
	}
>;

export type SidebarItemDefinition<Path extends RoutePath = RoutePath> =
	| { type: 'route'; href: Path }
	| { type: 'group'; name: string }
	| { type: 'section'; title: string; items: readonly SidebarItemDefinition<Path>[] };
