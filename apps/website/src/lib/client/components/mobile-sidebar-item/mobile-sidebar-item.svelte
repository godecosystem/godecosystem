<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { Separator } from '@repo/ui/separator';
	import * as Sidebar from '@repo/ui/sidebar';
	import type { SvelteMap } from 'svelte/reactivity';

	import { getLucideIcon } from '#lib/client/contexts/route-context.svelte.js';
	import type { RoutePath, SidebarItem } from '#lib/shared/route-data/index.js';

	import MobileSidebarItem from './mobile-sidebar-item.svelte';

	let { item, openStates }: { item: SidebarItem; openStates: SvelteMap<string, boolean> } =
		$props();

	const Icon = $derived(getLucideIcon(item.type === 'route' ? item.route.icon : item.icon));
	const activePath = $derived(page.route.id?.replace(/\/\([^/]+\)/g, '') || '/');

	function isActive(href: RoutePath, path?: string): boolean {
		return path
			? page.url.pathname.replace(/\/$/, '') === path.replace(/\/$/, '')
			: activePath === href;
	}

	function hasActive(entry: SidebarItem): boolean {
		if (entry.type === 'route') return isActive(entry.route.href, entry.route.path);
		return (
			(entry.landingRoute !== undefined && isActive(entry.landingRoute.href)) ||
			entry.items.some(hasActive)
		);
	}
</script>

<Sidebar.MenuItem>
	{#if item.type === 'route'}
		<Sidebar.MenuButton
			href={item.route.path ?? resolve(item.route.href.slice(1))}
			isActive={isActive(item.route.href, item.route.path)}
		>
			{#if Icon}
				<Icon class="size-4 shrink-0" />
			{/if}
			{item.route.title}
		</Sidebar.MenuButton>
	{:else}
		{@const id = item.id}
		<Sidebar.Group
			collapsible
			bind:open={
				() => openStates.get(id) ?? false,
				(open) => {
					openStates.set(id, open);
				}
			}
			class="bg-card rounded border shadow"
		>
			<Sidebar.GroupLabel
				hasActive={hasActive(item)}
				class="z-1 rounded transition-all duration-300 focus-visible:outline-offset-0 data-[state=open]:rounded-b-none"
			>
				{#if Icon}
					<Icon class="size-4 shrink-0" />
				{/if}
				{item.title}
			</Sidebar.GroupLabel>
			<Sidebar.Menu class="border-t p-3">
				{#each item.items as child (child)}
					<MobileSidebarItem item={child} {openStates} />
				{/each}
				{#if item.landingRoute}
					{#if item.items.length > 0}
						<li role="presentation"><Separator class="my-3" /></li>
					{/if}
					<Sidebar.MenuItem>
						<Sidebar.MenuButton
							href={resolve(item.landingRoute.href.slice(1))}
							isActive={isActive(item.landingRoute.href)}
						>
							{#if Icon}
								<Icon class="size-4 shrink-0" />
							{/if}
							View All {item.title}
						</Sidebar.MenuButton>
					</Sidebar.MenuItem>
				{/if}
			</Sidebar.Menu>
		</Sidebar.Group>
	{/if}
</Sidebar.MenuItem>
