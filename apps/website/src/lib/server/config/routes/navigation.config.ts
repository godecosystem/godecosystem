import type { SidebarItemDefinition } from '../../route-data';
import type { routeDefinitions } from './routes.config';

export const mobileSidebarItems = [
	{ type: 'route', href: '/' },
	{ type: 'group', name: 'Documentation' }
] as const satisfies readonly SidebarItemDefinition<keyof typeof routeDefinitions>[];

export const headerNavigationItems = [
	{ type: 'group', name: 'Documentation' }
] as const satisfies readonly SidebarItemDefinition<keyof typeof routeDefinitions>[];
