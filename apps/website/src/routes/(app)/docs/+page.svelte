<script lang="ts">
	import { resolve } from '$app/paths';

	import { getLucideIcon } from '#lib/client/contexts/route-context.svelte.js';

	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<main class="container py-12">
	<h1 class="text-3xl font-bold">Documentation</h1>
	<p class="text-muted-foreground mt-3">Explore the Godeco addons.</p>
	<div class="mt-8 grid gap-4 sm:grid-cols-2">
		{#each data.tabs as tab (tab.slug)}
			{@const Icon = getLucideIcon(tab.icon)}
			<a
				class="hover:bg-muted rounded-lg border p-5"
				href={resolve('/(app)/docs/[...slug]', { slug: tab.slug })}
			>
				<div class="flex items-center gap-2 font-semibold">
					{#if Icon}<Icon class="size-5" />{/if}
					{tab.title}
				</div>
				{#if tab.description}
					<p class="text-muted-foreground mt-2 text-sm">{tab.description}</p>
				{/if}
			</a>
		{/each}
	</div>
</main>