<script lang="ts">
	import '../app.css';
	import { onNavigate } from '$app/navigation';
	import { asset, resolve } from '$app/paths';
	import { page } from '$app/state';
	import { SEO, setSEOContext } from '@repo/components/seo';
	import { Button } from '@repo/ui/button';
	import * as SearchDialog from '@repo/ui/search-dialog';
	import * as Tooltip from '@repo/ui/tooltip';
	import { ModeWatcher } from 'mode-watcher';
	import { SvelteMap } from 'svelte/reactivity';

	import { setHeaderContext } from '#lib/client/components/header/index.js';
	import { setMobileSidebarState } from '#lib/client/contexts/mobile-sidebar-context.svelte.js';
	import { getLucideIcon, setRouteContext } from '#lib/client/contexts/route-context.svelte.js';
	import { toSearchGroup } from '#lib/client/route-data/search-routes.ts';
	import { appConfig } from '#lib/shared/config/app/app.config.ts';

	import type { LayoutProps } from './$types';

	let { children, data }: LayoutProps = $props();

	setMobileSidebarState(new SvelteMap());

	setHeaderContext();

	setSEOContext({
		origin: appConfig.origin,
		appName: appConfig.name,
		getPathname: () => page.url.pathname
	});

	const routeContext = setRouteContext({
		getRouteGroups: () => data.routeGroups
	});

	let searchOpen = $state(false);
	let searchQuery = $state('');
	let docSearchTexts = $state<Record<string, string> | null>(null);
	let docSearchStatus = $state<'idle' | 'loading' | 'ready' | 'error'>('idle');

	function isSearchTexts(value: unknown): value is Record<string, string> {
		return (
			typeof value === 'object' &&
			value !== null &&
			!Array.isArray(value) &&
			Object.values(value).every((item) => typeof item === 'string')
		);
	}

	async function loadDocSearchTexts() {
		if (docSearchStatus === 'loading') return;
		docSearchStatus = 'loading';
		try {
			const response = await fetch(resolve('/(static)/doc-search.json'));
			if (!response.ok) throw new Error(`Search data request failed: ${response.status}`);
			const result: unknown = await response.json();
			if (!isSearchTexts(result)) throw new Error('Invalid documentation search data.');
			for (const tab of data.docSearchGroups) {
				for (const item of [
					...tab.items,
					...tab.subGroups.flatMap((group) => group.items)
				]) {
					if (!Object.hasOwn(result, item.href)) {
						throw new Error(`Missing search text for "${item.href}".`);
					}
				}
			}
			docSearchTexts = result;
			docSearchStatus = 'ready';
		} catch (error) {
			console.error('Could not load documentation search data:', error);
			docSearchStatus = 'error';
		}
	}

	$effect(() => {
		if (searchOpen && docSearchStatus === 'idle') void loadDocSearchTexts();
	});

	onNavigate(({ shallow }) => {
		if (shallow) return;

		searchOpen = false;
		searchQuery = '';
	});

	function resolveDocIcons(items: LayoutProps['data']['docSearchGroups'][number]['items']) {
		return items.map((item) => ({
			...item,
			icon: getLucideIcon(item.icon),
			...(docSearchTexts ? { content: docSearchTexts[item.href] } : {})
		}));
	}

	let searchGroups = $derived(
		routeContext.getAllGroups().map((group) => {
			const searchGroup = toSearchGroup(
				group,
				routeContext.routes,
				(route) => route.path ?? resolve(route.href.slice(1))
			);
			if (group.title !== 'Documentation') return searchGroup;
			return {
				...searchGroup,
				items: [],
				subGroups: data.docSearchGroups.map((tab) => ({
					...tab,
					icon: getLucideIcon(tab.icon),
					items: resolveDocIcons(tab.items),
					subGroups: tab.subGroups.map((group) => ({
						...group,
						icon: getLucideIcon(group.icon),
						items: resolveDocIcons(group.items)
					}))
				}))
			};
		})
	);
</script>

{#if page.route.id !== '/(app)/docs/[...slug]' && routeContext.activeRoute}
	<SEO
		title={routeContext.activeRoute.seo?.title ?? routeContext.activeRoute.title}
		description={routeContext.activeRoute.seo?.description ??
			routeContext.activeRoute.description}
		image={asset('og.png')}
		imageAlt="Godecosystem - Godot addons and documentation"
		schemaType="WebPage"
	/>
{/if}

<ModeWatcher />

<Tooltip.Provider>
	<SearchDialog.Provider bind:open={searchOpen} groups={searchGroups}>
		<SearchDialog.Content bind:query={searchQuery}>
			{#snippet status()}
				{#if docSearchStatus === 'loading'}
					<p class="text-muted-foreground px-4 py-2 text-sm" role="status">
						Loading documentation search…
					</p>
				{:else if docSearchStatus === 'error'}
					<div
						class="flex items-center justify-between gap-2 px-4 py-2 text-sm"
						role="alert"
					>
						<span>Documentation content search could not be loaded.</span>
						<Button variant="outline" size="sm" onclick={loadDocSearchTexts}
							>Retry</Button
						>
					</div>
				{/if}
			{/snippet}
			{#snippet empty()}
				<p class="text-muted-foreground py-4 text-center">
					{#if docSearchStatus === 'loading'}
						Searching documentation…
					{:else if docSearchStatus === 'error'}
						No matching titles or descriptions.
					{:else}
						No results found.
					{/if}
				</p>
			{/snippet}
			{#snippet groupAction({ item, title, props })}
				<Button
					{...props}
					href={routeContext.getRoute(item.href)?.path ?? resolve(item.href.slice(1))}
					variant="ghost"
					size="sm"
					aria-label={`View all ${title}`}
					data-search-dialog-link
				>
					View All
				</Button>
			{/snippet}
		</SearchDialog.Content>
		{@render children?.()}
	</SearchDialog.Provider>
</Tooltip.Provider>
