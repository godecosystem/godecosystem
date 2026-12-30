import type { Component } from 'svelte';

type Link = {
	/** Display name. */
	text?: string;
	/** URL. */
	href: string;
	/** Icon. */
	icon?: Component;
};

export type AppConfig = {
	/** Canonical site origin, without a deployment base path. */
	origin: string;
	/** Website name used in page titles, metadata, and site chrome. */
	name: string;
	/** Default site description used by SEO metadata. */
	description: string;
	/** Public social destinations shown by the site. */
	links?: {
		[key: string]: Link;
	};
	contact?: {
		[key: string]: Link;
	};
};
