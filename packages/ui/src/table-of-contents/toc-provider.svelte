<script lang="ts">
	import { onMount, type Snippet, untrack } from 'svelte';

	import { setTOCContext, type TOCContext, type TOCProps } from './toc-context.svelte';

	type Props = {
		children?: Snippet<[{ toc: TOCContext }]>;
		onInit?: (toc: TOCContext) => void;
	} & TOCProps;

	let {
		selectors = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'],
		initialEntries = [],
		highlightParentLevels = 5,
		observerOptions,
		detectIfReachedBottom = true,
		reachedBottomObserverOptions = { threshold: 1 },
		clearHashOnScroll = true,
		replaceHash,
		onInit,
		children
	}: Props = $props();

	const toc = setTOCContext({
		getSelectors: () => selectors,
		getHighlightParentLevels: () => highlightParentLevels,
		getInitialEntries: () => initialEntries,
		getObserverOptions: () => observerOptions,
		getDetectIfReachedBottom: () => detectIfReachedBottom,
		getReachedBottomObserverOptions: () => reachedBottomObserverOptions,
		getClearHashOnScroll: () => clearHashOnScroll,
		getReplaceHash: () => replaceHash
	});

	$effect(() => {
		const callback = onInit;
		untrack(() => callback?.(toc));
	});

	$effect(() => {
		// update tracks the attached element but not the state it rebuilds.
		void [
			selectors,
			initialEntries,
			highlightParentLevels,
			observerOptions,
			detectIfReachedBottom,
			reachedBottomObserverOptions
		];
		toc.update();
	});

	onMount(() => {
		toc.syncHash();
		window.addEventListener('hashchange', toc.syncHash);
		window.addEventListener('popstate', toc.syncHash);
		return () => {
			window.removeEventListener('hashchange', toc.syncHash);
			window.removeEventListener('popstate', toc.syncHash);
			toc.destroy();
		};
	});
</script>

{@render children?.({ toc })}
