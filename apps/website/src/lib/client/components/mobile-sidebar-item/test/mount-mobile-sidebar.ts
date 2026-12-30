import { mount } from 'svelte';
import { SvelteMap } from 'svelte/reactivity';

import MobileSidebarItem from '../mobile-sidebar-item.svelte';

export function mountMobileSidebar() {
	const target = document.createElement('ul');
	target.dataset.testid = 'nested-sidebar';
	document.body.appendChild(target);
	mount(MobileSidebarItem, {
		target,
		props: {
			openStates: new SvelteMap<string, boolean>(),
			item: {
				type: 'section',
				id: 'outer',
				title: 'Outer',
				landingRoute: { href: '/', title: 'Home', description: 'Home' },
				items: [
					{
						type: 'section',
						id: 'inner',
						title: 'Inner',
						items: [
							{
								type: 'route',
								route: {
									href: '/',
									title: 'Nested home',
									description: 'Home'
								}
							}
						]
					}
				]
			}
		}
	});
}
