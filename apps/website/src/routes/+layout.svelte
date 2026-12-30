<script lang="ts">
	import '../app.css';
	import { onNavigate } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { SEO, setSEOContext } from '@repo/components/seo';
	import { Badge } from '@repo/ui/badge';
	import { Button } from '@repo/ui/button';
	import { Highlighter } from '@repo/ui/highlighter';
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
		origin: page.url.origin,
		appName: appConfig.name,
		getPathname: () => page.url.pathname
	});

	const routeContext = setRouteContext({
		getRouteGroups: () => data.routeGroups
	});

	let searchOpen = $state(false);
	let searchQuery = $state('');

	onNavigate(({ shallow }) => {
		if (shallow) return;

		searchOpen = false;
		searchQuery = '';
	});

	let searchGroups = $derived(
		routeContext.getAllGroups().map((group) => {
			const searchGroup = toSearchGroup(group, routeContext.routes);
			if (group.title !== 'Documentation') return searchGroup;
			return {
				...searchGroup,
				items: [],
				subGroups: data.docSearchGroups.map((tab) => ({
					...tab,
					icon: getLucideIcon(tab.icon)
				}))
			};
		})
	);
</script>

{#if routeContext.activeRoute}
	<SEO
		title={page.route.id === '/(app)/docs/[...slug]' && page.data.tab && typeof page.data.title === 'string'
			? `${page.data.tab.title}: ${page.data.title}`
			: routeContext.activeRoute.title}
		description={page.route.id === '/(app)/docs/[...slug]'
			? page.data.description
			: routeContext.activeRoute.description}
	/>
{/if}

<ModeWatcher />

{#snippet SearchDialogTags(tags?: string[], query = '')}
	{#if tags?.length}
		<div class="flex flex-wrap gap-1">
			{#each tags as tag (tag)}
				<Badge variant="outline" class="gap-0">
					<Highlighter text={tag} {query} />
				</Badge>
			{/each}
		</div>
	{/if}
{/snippet}

<Tooltip.Provider>
	<SearchDialog.Provider bind:open={searchOpen} groups={searchGroups}>
		<SearchDialog.Content bind:query={searchQuery}>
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
			{#snippet item({ item, query, props })}
				<SearchDialog.Link
					{...props}
					href={routeContext.getRoute(item.href)?.path ?? resolve(item.href.slice(1))}
					icon={item.icon}
					title={item.title}
					{query}
					isActive={routeContext.isActiveRoute(item.href)}
					class={[props.class, 'bg-card focus-visible:bg-card bg-linear-to-br']}
				>
					{#if item.description}
						<p class="text-muted-foreground">
							<Highlighter text={item.description} {query} />
						</p>
					{/if}
					{@render SearchDialogTags(item.keywords, query)}
				</SearchDialog.Link>
			{/snippet}
		</SearchDialog.Content>
		{@render children?.()}
	</SearchDialog.Provider>
</Tooltip.Provider>
