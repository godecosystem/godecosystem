// THIS IS AVAILABLE TO THE CLIENT

import type { PageRouteId } from '$app/types';
import type { icons } from '@lucide/svelte';
import type { Component } from 'svelte';

export type IconName = keyof typeof icons;

type StripRouteGroups<Path extends string> = Path extends `${infer Start}/(${string})${infer End}`
	? StripRouteGroups<`${Start}${End}`>
	: Path;

type NormalizePath<Path extends string> = Path extends ''
	? '/'
	: Path extends `//${infer Rest}`
		? NormalizePath<`/${Rest}`>
		: Path;

/** Group-free SvelteKit page route ID; dynamic routes retain their parameter placeholders. */
export type RoutePath = NormalizePath<StripRouteGroups<PageRouteId>>;

// Applications can augment this interface with route-specific public metadata.
// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface RouteMetadataExtensions {}

type RouteSeo = {
	title?: string;
	description?: string;
};

/** Public route metadata that can be serialized by a server load. */
export type RouteMetadataInput<Path extends RoutePath = RoutePath> = Path extends RoutePath
	? {
			href: Path;
			/** Concrete pathname, including the configured base path. */
			path?: string;
			title: string;
			seo?: RouteSeo;
			description: string;
			keywords?: string[];
			image?: string;
			icon?: IconName;
			metadata?: Path extends keyof RouteMetadataExtensions
				? RouteMetadataExtensions[Path]
				: never;
		}
	: never;

export interface RouteMetadata {
	/** Group-free route ID; dynamic route parameters must be resolved before linking. */
	href: RoutePath;
	/** Concrete pathname, including the configured base path. */
	path?: string;
	/** Short label used in navigation and page titles. */
	title: string;
	/** Optional SEO overrides for the navigation title and search description. */
	seo?: RouteSeo;
	/** Summary used by search and SEO metadata. */
	description: string;
	/** Search terms associated with this page. */
	keywords?: string[];
	/** Image displayed for this route. */
	image?: string;
	/** Icon displayed for this route. */
	icon?: Component;
	/** Navigation group containing this route. */
	group: RouteGroup;
}

/** Base route data extended only for paths opted in by the app's metadata configuration. */
export type ExtendedRouteMetadata<Path extends RoutePath = RoutePath> = Path extends RoutePath
	? RouteMetadata & {
			href: Path;
			/** Optional public data for this route; never include secrets. */
			metadata?: Path extends keyof RouteMetadataExtensions
				? RouteMetadataExtensions[Path]
				: never;
		}
	: never;

export interface RouteGroup {
	/** Display name for this navigation group. */
	title: string;
	/** Optional authorized landing route, separate from the child routes. */
	href?: RoutePath;
	/** Search terms associated with this group. */
	keywords?: string[];
	/** Icon displayed beside the group. */
	icon?: Component;
	/** Routes shown in this group, in display order. */
	routes: ExtendedRouteMetadata[];
	/** Nested groups keyed by name, resolved with dot-separated context paths. */
	subGroups?: Record<string, RouteGroup>;
}

export type RouteLookup = Record<string, ExtendedRouteMetadata | undefined>;
export type RouteGroupLookup = Record<string, RouteGroup>;
export type RouteGroupInput = Omit<RouteGroup, 'routes' | 'icon' | 'subGroups'> & {
	routes: RouteMetadataInput[];
	/** Dynamic route templates retained for active-route fallback. */
	routeTemplates?: RouteMetadataInput[];
	/** Authorized landing-page metadata used for active-route lookup and SEO. */
	landingRoute?: RouteMetadataInput;
	icon?: IconName;
	subGroups?: Record<string, RouteGroupInput>;
};

export type SidebarItem =
	| { type: 'route'; route: RouteMetadataInput }
	| {
			type: 'section';
			id: string;
			title: string;
			icon?: IconName;
			landingRoute?: RouteMetadataInput;
			items: SidebarItem[];
	  };
