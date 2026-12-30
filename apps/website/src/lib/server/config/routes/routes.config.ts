import type { RouteDefinition, RouteGroupDefinition } from '../../route-data';

export const routeDefinitions = {
	'/': {
		title: 'Home',
		description: 'Explore Godecosystem addons and templates for building Godot projects.',
		seo: {
			title: 'Godot Addons and Documentation',
			description:
				'Discover Godot addons for routing, settings, commands, UI, and Git versioning.'
		},
		icon: 'House',
		access: 'public'
	},
	'/docs': {
		title: 'Documentation',
		description: 'Browse guides and reference documentation for Godeco Godot addons.',
		icon: 'Book',
		access: 'public'
	},
	'/docs/[...slug]': {
		title: 'Addon documentation',
		description: 'Explore guides and reference documentation for Godeco Godot addons.',
		icon: 'Book',
		access: 'public'
	},
	'/[...404]': {
		title: 'Page not found',
		description: 'The requested page could not be found.',
		icon: 'SearchX',
		access: 'public'
	}
} satisfies RouteDefinition;

export const routeGroupDefinitions = {
	Overview: {
		icon: 'Goal',
		routes: ['/']
	},
	Documentation: {
		icon: 'Book',
		href: '/docs',
		routes: ['/docs/[...slug]']
	}
} as const satisfies RouteGroupDefinition<keyof typeof routeDefinitions>;
