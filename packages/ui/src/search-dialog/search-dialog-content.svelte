<script lang="ts">
	import ChevronRightIcon from '@lucide/svelte/icons/chevron-right';
	import CornerDownLeftIcon from '@lucide/svelte/icons/corner-down-left';
	import MoveDownIcon from '@lucide/svelte/icons/move-down';
	import MoveUpIcon from '@lucide/svelte/icons/move-up';
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';
	import { fly } from 'svelte/transition';

	import * as Dialog from '../dialog';
	import { GradientFade } from '../gradient-fade';
	import Highlighter from '../highlighter';
	import { SearchInput } from '../input';
	import * as Tree from '../tree';
	import {
		getSearch,
		type ItemInputData,
		type SearchResult
	} from './search-dialog-context.svelte';

	const searchContext = getSearch();

	type Props = {
		query?: string;
		defaultResults?: Snippet<[{ defaultResults: SearchResult }]>;
		results?: Snippet<[{ cleanQuery: string; results: SearchResult }]>;
		empty?: Snippet;
		status?: Snippet;
		item?: Snippet<
			[
				{
					item: Omit<ItemInputData, 'group'>;
					query: string;
					props: HTMLAttributes<HTMLElement>;
				}
			]
		>;
		groupAction?: Snippet<
			[
				{
					item: Omit<ItemInputData, 'group'>;
					title: string;
					props: { tabindex: -1; 'data-tree-control': '' };
				}
			]
		>;
	};

	let {
		query = $bindable(''),
		defaultResults: defaultResultsSnippet,
		results: resultsSnippet,
		empty: emptySnippet,
		status: statusSnippet,
		item: itemSnippet,
		groupAction: groupActionSnippet
	}: Props = $props();

	const SEARCH_LINK_SELECTOR = '[data-search-dialog-link]';
	const treeId = $props.id();
	let browseExpanded = $state<Tree.TreeExpandedState>({});
	let searchExpanded = $state<Tree.TreeExpandedState>({});
	let resultsContainer = $state<HTMLDivElement | null>(null);
	let searchInput = $state<HTMLInputElement | null>(null);

	function setResultsContainer(node: HTMLDivElement) {
		resultsContainer = node;

		return () => {
			if (resultsContainer === node) {
				resultsContainer = null;
			}
		};
	}

	function getSearchLinks() {
		if (!resultsContainer) return [];
		return Array.from(resultsContainer.querySelectorAll<HTMLElement>(SEARCH_LINK_SELECTOR));
	}

	function getNavigableElements() {
		const links = getSearchLinks();
		return [searchInput, ...links].filter((item): item is HTMLElement => item !== null);
	}

	function keepFocusedElementVisible(element: HTMLElement) {
		if (!resultsContainer || element === searchInput) return;

		const sectionHeader = element.closest('section')?.querySelector('header');
		const stickyHeaderHeight =
			sectionHeader instanceof HTMLElement && !sectionHeader.contains(element)
				? sectionHeader.getBoundingClientRect().height
				: 0;

		const containerRect = resultsContainer.getBoundingClientRect();
		const elementRect = element.getBoundingClientRect();
		const topBoundary = containerRect.top + stickyHeaderHeight;
		const bottomBoundary = containerRect.bottom;

		if (elementRect.top < topBoundary) {
			resultsContainer.scrollTop -= topBoundary - elementRect.top + 8;
			return;
		}

		if (elementRect.bottom > bottomBoundary) {
			resultsContainer.scrollTop += elementRect.bottom - bottomBoundary + 16;
		}
	}

	let focusedIsLink = $state(false);

	function handleFocusIn(event: FocusEvent) {
		focusedIsLink =
			(event.target as HTMLElement | null)?.matches(SEARCH_LINK_SELECTOR) ?? false;
	}

	function handleArrowNavigation(event: KeyboardEvent) {
		if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
		if (event.defaultPrevented) return;

		const target = event.target;
		if (target instanceof Element && target.closest('[data-slot="tree"]')) return;
		if (target === searchInput && event.key === 'ArrowDown') {
			const first = resultsContainer?.querySelector<HTMLElement>(
				'[data-slot="tree"] [role="treeitem"][tabindex="0"]'
			);
			if (first) {
				event.preventDefault();
				first.focus();
				return;
			}
		}

		const navigableElements = getNavigableElements();
		if (!navigableElements.length) return;

		const activeElement = document.activeElement;
		const activeIndex = navigableElements.indexOf(activeElement as HTMLElement);
		if (activeIndex === -1) {
			event.preventDefault();
			navigableElements[0]?.focus({ preventScroll: true });
			return;
		}

		const delta = event.key === 'ArrowDown' ? 1 : -1;
		let nextIndex: number | null = null;

		const candidateIndex = activeIndex + delta;

		if (candidateIndex >= 0 && candidateIndex < navigableElements.length) {
			nextIndex = candidateIndex;
		}

		if (nextIndex === null) return;

		event.preventDefault();
		const nextElement = navigableElements[nextIndex];
		nextElement?.focus({ preventScroll: true });

		if (nextElement) {
			keepFocusedElementVisible(nextElement);
		}
	}

	const cleanQuery = $derived(query.replaceAll(/\s+/g, ' ').trim());
	const results: SearchResult = $derived(searchContext.getResults(cleanQuery));
	const defaultResults: SearchResult = $derived(searchContext.getDefaultResults());

	$effect(() => {
		if (cleanQuery) searchExpanded = {};
	});
</script>

{#snippet resultItem(item: Omit<ItemInputData, 'group'>, query: string, last: boolean)}
	{@const Icon = item.icon}
	<Tree.Item
		value={item.href}
		class={[
			'ps-[calc(var(--tree-inset,0.5rem)+var(--tree-level)*var(--tree-indent,1rem))]',
			last && 'mb-4'
		]}
	>
		<Tree.Button
			class="h-auto items-start ps-[calc(var(--tree-icon-size,1rem)+var(--spacing,0.25rem)*2)]"
		>
			{#snippet child({ props })}
				{#if itemSnippet}
					{@render itemSnippet({ item, query, props })}
				{:else}
					<a {...props} href={item.href} data-search-dialog-link>
						<span class="min-w-0 flex-1">
							<span class="flex items-center gap-2">
								{#if Icon}
									{#if typeof Icon === 'string'}
										<span
											class="size-[var(--tree-icon-size,1rem)] shrink-0"
											aria-hidden="true">{Icon}</span
										>
									{:else}
										<Icon
											class="size-[var(--tree-icon-size,1rem)] shrink-0"
											aria-hidden="true"
										/>
									{/if}
								{/if}
								<span class="text-foreground min-w-0 font-medium">
									<Highlighter text={item.title} {query} />
								</span>
							</span>
							{#if item.description}
								<span class="line-clamp-2">
									<Highlighter text={item.description} {query} />
								</span>
							{/if}
						</span>
					</a>
				{/if}
			{/snippet}
		</Tree.Button>
	</Tree.Item>
{/snippet}

{#snippet resultGroups(groups: SearchResult, query: string, parents: string[])}
	{#each groups.entries() as [id, data] (id)}
		{@const associatedItem = data.associatedItem}
		{@const path = [...parents, id]}
		{@const Icon = data.icon}
		<Tree.Group id={`${treeId}-${path.map(encodeURIComponent).join(':')}`} open>
			<Tree.GroupTrigger aria-label={data.title} class="text-foreground font-medium">
				{#snippet child({ props, open })}
					<div {...props}>
						<ChevronRightIcon
							class={[
								'size-[var(--tree-icon-size,1rem)] shrink-0 transition-transform',
								open && 'rotate-90'
							]}
							aria-hidden="true"
						/>
						{#if Icon}
							{#if typeof Icon === 'string'}
								<span
									class="size-[var(--tree-icon-size,1rem)] shrink-0"
									aria-hidden="true"
								>
									{Icon}
								</span>
							{:else}
								<Icon
									class="size-[var(--tree-icon-size,1rem)] shrink-0"
									aria-hidden="true"
								/>
							{/if}
						{/if}
						<span class="min-w-0 flex-1">
							<Highlighter text={data.title} {query} />
						</span>
						{#if associatedItem && groupActionSnippet}
							<Tree.Control>
								{#snippet child({ props: controlProps })}
									{@render groupActionSnippet({
										item: associatedItem,
										title: data.title,
										props: controlProps
									})}
								{/snippet}
							</Tree.Control>
						{/if}
					</div>
				{/snippet}
			</Tree.GroupTrigger>
			<Tree.GroupContent>
				<Tree.Border class="bottom-4" />
				{#if associatedItem && !groupActionSnippet}
					{@render resultItem(associatedItem, query, data.items.length === 0)}
				{/if}
				{#each data.items as item, index (item.href)}
					{@render resultItem(item, query, index === data.items.length - 1)}
				{/each}
				{@render resultGroups(data.subGroups, query, path)}
			</Tree.GroupContent>
		</Tree.Group>
	{/each}
{/snippet}

{#snippet treeResults(groups: SearchResult, query: string)}
	<Tree.Root
		aria-label="Search results"
		class="px-4 [--tree-indent:var(--tree-icon-size,1rem)]"
		onkeydown={(event) => {
			if (
				event.key === 'ArrowUp' &&
				event.target === event.currentTarget.querySelector('[role="treeitem"]')
			) {
				event.preventDefault();
				searchInput?.focus();
			}
		}}
		bind:expanded={
			() => (query ? searchExpanded : browseExpanded),
			(value) => {
				if (query) searchExpanded = value;
				else browseExpanded = value;
			}
		}
	>
		{@render resultGroups(groups, query, [])}
	</Tree.Root>
{/snippet}

<Dialog.Content
	hideClose
	class="top-4 translate-y-0 gap-0 overflow-hidden p-0 sm:top-[max(1rem,10%)] sm:max-h-[min(35rem,calc(100%-max(1rem,10%)-1rem))]"
	onkeydown={handleArrowNavigation}
	onfocusin={handleFocusIn}
>
	<Dialog.Header class="relative flex-row items-center p-2">
		<SearchInput
			bind:ref={searchInput}
			bind:value={query}
			class="w-full border-none bg-transparent py-2 shadow-none"
		/>
		<Dialog.Close
			class="hover:bg-muted bg-card text-muted-foreground hover:text-foreground mr-2 rounded border px-1 py-0.5 text-xs shadow-xs transition-[color,background-color,border-color,translate] active:translate-y-px"
		>
			ESC
		</Dialog.Close>
	</Dialog.Header>
	<Dialog.Body {@attach setResultsContainer} class="p-0">
		<GradientFade direction="bottom" class="h-4" />

		{@render statusSnippet?.()}

		{#if !cleanQuery && defaultResults && defaultResults.size}
			{#if defaultResultsSnippet}
				{@render defaultResultsSnippet({ defaultResults })}
			{:else}
				{@render treeResults(defaultResults, '')}
			{/if}
		{:else if results && results.size}
			{#if resultsSnippet}
				{@render resultsSnippet({ cleanQuery, results })}
			{:else}
				{@render treeResults(results, cleanQuery)}
			{/if}
		{:else}
			{#if emptySnippet}
				{@render emptySnippet()}
			{:else}
				<p class="text-muted-foreground py-4 text-center">No results found.</p>
			{/if}
		{/if}

		<GradientFade direction="top" class="h-4" />
	</Dialog.Body>

	<Dialog.Footer
		class="text-muted-foreground flex-row items-center justify-between gap-4 p-2 text-xs"
	>
		<span class="flex items-center gap-1">
			<kbd class="bg-card size-5 p-1">
				<MoveUpIcon class="size-full" />
			</kbd>
			<kbd class="bg-card size-5 p-1">
				<MoveDownIcon class="size-full" />
			</kbd>
			<span class="ml-1">Navigate</span>
		</span>
		{#if focusedIsLink}
			<span class="flex items-center gap-2" transition:fly={{ x: '100%', duration: 300 }}>
				<kbd class="bg-card size-5 p-1">
					<CornerDownLeftIcon class="size-full" />
				</kbd>
				View
			</span>
		{/if}
	</Dialog.Footer>
</Dialog.Content>
