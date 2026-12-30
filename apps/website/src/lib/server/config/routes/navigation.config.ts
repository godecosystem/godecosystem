import type { AccessContext, SidebarItemDefinition } from '../../route-data';
import type { routeDefinitions } from './routes.config';

export const siteAccessContext: AccessContext = { isLoggedIn: false, effectiveRoles: [] };
export const siteAuthEnabled = false;

export const mobileSidebarItems = [
	{ type: 'route', href: '/' },
	{ type: 'group', name: 'Documentation' }
] as const satisfies readonly SidebarItemDefinition<keyof typeof routeDefinitions>[];

export const headerNavigationItems = [
	{ type: 'group', name: 'Documentation' }
] as const satisfies readonly SidebarItemDefinition<keyof typeof routeDefinitions>[];
