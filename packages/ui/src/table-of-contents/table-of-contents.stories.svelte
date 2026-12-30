<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';

	import * as TOC from './';
	import { Provider } from './';
	import DirectContextExample from './examples/example.svelte';

	const entries: TOC.TOCSeedEntry[] = [
		{ id: 'overview', text: 'Overview', level: 1 },
		{ id: 'installation', text: 'Installation', level: 2 },
		{ id: 'configuration', text: 'Configuration', level: 2 },
		{ id: 'advanced', text: 'Advanced settings', level: 3 },
		{ id: 'reference', text: 'Reference', level: 1 }
	];

	const { Story } = defineMeta({
		title: 'UI/Table of Contents',
		component: Provider,
		tags: ['autodocs']
	});
</script>

<Story name="Default List">
	<TOC.Provider initialEntries={entries}>
		<TOC.Nav class="w-64">
			<h2 class="font-semibold">On this page</h2>
			<TOC.List />
		</TOC.Nav>
	</TOC.Provider>
</Story>

<Story name="Custom Items">
	<TOC.Provider initialEntries={entries}>
		<TOC.Nav class="w-72">
			<h2 class="font-semibold">On this page</h2>
			<TOC.List>
				{#snippet item({ entry })}
					<TOC.Item class="border-border border-b">
						<TOC.Link {entry} class="flex items-center gap-2 py-2">
							<span class="text-muted-foreground text-xs">{entry.index + 1}.</span>
							{entry.text}
						</TOC.Link>
					</TOC.Item>
				{/snippet}
			</TOC.List>
		</TOC.Nav>
	</TOC.Provider>
</Story>

<Story name="Manual Composition">
	<TOC.Provider initialEntries={entries}>
		<TOC.Nav class="w-64">
			<h2 class="font-semibold">Top-level sections only</h2>
			<TOC.List>
				{#snippet children({ entries })}
					{#each entries.filter((entry) => entry.level === 1) as entry (entry.id)}
						<TOC.Item><TOC.Link {entry} /></TOC.Item>
					{/each}
				{/snippet}
			</TOC.List>
		</TOC.Nav>
	</TOC.Provider>
</Story>

<Story name="Live Content">
	<TOC.Provider
		selectors={['h2', 'h3']}
		observerOptions={{ rootMargin: '0px 0px -60% 0px' }}
		clearHashOnScroll={false}
	>
		{#snippet children({ toc })}
			<div class="flex items-start gap-10">
				<TOC.Nav class="sticky top-4 w-56 shrink-0">
					<div class="flex items-center gap-2 font-semibold">
						<TOC.RadialProgress /> On this page
					</div>
					<TOC.List />
				</TOC.Nav>
				<article class="max-w-lg space-y-6" {@attach toc.attachContainerElement}>
					<h2 id="toc-overview" class="text-2xl font-semibold">Overview</h2>
					<p class="min-h-64">Scroll or follow a link to track the active section.</p>
					<h3 id="toc-installation" class="text-xl font-semibold">Installation</h3>
					<p class="min-h-64">Mount one provider around the navigation and article.</p>
					<h3 id="toc-configuration" class="text-xl font-semibold">Configuration</h3>
					<p class="min-h-64">
						Choose heading selectors and intersection observer options.
					</p>
					<h2 id="toc-reference" class="text-2xl font-semibold">Reference</h2>
					<p class="min-h-64">Lists and items remain ordinary native HTML elements.</p>
				</article>
			</div>
		{/snippet}
	</TOC.Provider>
</Story>

<Story name="Empty">
	<TOC.Provider>
		<TOC.Nav class="w-64">
			<h2 class="font-semibold">On this page</h2>
			<TOC.List>
				{#snippet children({ entries })}
					{#if entries.length === 0}
						<TOC.Item class="text-muted-foreground">No sections yet.</TOC.Item>
					{/if}
				{/snippet}
			</TOC.List>
			<TOC.RadialProgress />
		</TOC.Nav>
	</TOC.Provider>
</Story>

<Story name="Explicit Progress Context">
	<TOC.Provider initialEntries={entries}>
		{#snippet children({ toc })}
			<div class="flex items-center gap-2">
				<TOC.RadialProgress context={toc} />
				<span>Progress from an explicit context</span>
			</div>
		{/snippet}
	</TOC.Provider>
</Story>

<Story name="Direct Context">
	<DirectContextExample />
</Story>
