<script lang="ts">
	import { resolve } from '$app/paths';
	import { Button } from '@repo/ui/button';
	import { GradientFade } from '@repo/ui/gradient-fade';

	import { getLucideIcon } from '#lib/client/contexts/route-context.svelte.js';

	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<GradientFade direction="bottom" />

<main class="flex grow">
	<section class="container-sm flex grow flex-col justify-center p-6">
		<h1 class="text-3xl font-bold">Documentation</h1>
		<p class="text-muted-foreground mt-3">Explore the Godeco addons.</p>
		<div class="mt-8 grid gap-4 sm:grid-cols-2">
			{#each data.tabs as tab (tab.slug)}
				{@const Icon = getLucideIcon(tab.icon)}
				<Button
					variant="outline"
					class="h-auto flex-col items-start p-4"
					href={resolve('/(app)/docs/[...slug]', { slug: tab.slug })}
				>
					<div class="flex items-center gap-2 font-semibold">
						{#if Icon}<Icon class="size-5" />{/if}
						{tab.title}
					</div>
					{#if tab.description}
						<p class="text-muted-foreground text-sm">{tab.description}</p>
					{/if}
				</Button>
			{/each}
		</div>
	</section>
</main>

<GradientFade direction="top" />
