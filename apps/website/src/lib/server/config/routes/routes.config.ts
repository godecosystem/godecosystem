import type { RouteDefinition, RouteGroupDefinition } from '../../route-data';

export const routeDefinitions = {
	'/': {
		title: 'Home',
		description: 'A clean starting point for your next web application.',
		icon: 'House',
		access: 'public'
	},
	'/docs': {
		title: 'Documentation',
		description: 'Explore the documentation.',
		icon: 'Book',
		access: 'public'
	},
	'/docs/[...slug]': {
		title: 'Addon documentation',
		description: 'Explore the addon documentation.',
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
		routes: ['/docs/[...slug]'],
	}
} as const satisfies RouteGroupDefinition<keyof typeof routeDefinitions>;
