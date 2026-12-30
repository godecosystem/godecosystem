import { resolve } from '$app/paths';
import { getRequestEvent } from '$app/server';

import { getDocNavigation } from '#lib/server/addon-docs/index.js';
import { projectDocNavigation } from '#lib/server/addon-docs/navigation.js';
import {
	headerNavigationItems,
	mobileSidebarItems
} from '#lib/server/config/routes/navigation.config.js';
import { getAllowedNavigation } from '#lib/server/route-data/index.js';
import type { SidebarItem } from '#lib/shared/route-data/index.js';

import type { LayoutServerLoad } from './$types';

export const prerender = true;

export const load: LayoutServerLoad = () => {
	const context = { isLoggedIn: false, effectiveRoles: [] };
	const authEnabled = false;
	const navigation = getAllowedNavigation(mobileSidebarItems, context, authEnabled, headerNavigationItems);
	const docGroup = navigation.routeGroups.find((group) => group.title === 'Documentation');
	const docs = projectDocNavigation(docGroup, getDocNavigation(), (tab, page) =>
		new URL(
			resolve('/(app)/docs/[...slug]', { slug: [tab, page].filter(Boolean).join('/') }),
			getRequestEvent().url
		).pathname
	);
	const showAddonLinks = (items: SidebarItem[]): SidebarItem[] =>
		items.map((item) =>
			item.type === 'section' && item.title === 'Documentation'
				? { ...item, items: docs.headerItems }
				: item
		);
	return {
		...navigation,
		headerNavigationItems: showAddonLinks(navigation.headerNavigationItems),
		mobileSidebarItems: showAddonLinks(navigation.mobileSidebarItems),
		docSearchGroups: docs.searchGroups
	};
};
