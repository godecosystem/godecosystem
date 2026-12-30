<script lang="ts">
	import { page } from '$app/state';
	import * as Card from '@repo/ui/card';
	import { GradientFade } from '@repo/ui/gradient-fade';
	import type { Snippet } from 'svelte';

	type Props = {
		children?: Snippet;
	};

	let { children }: Props = $props();
</script>

<GradientFade direction="bottom" class="top-header-total" />

<div class="flex grow flex-col items-center justify-center gap-6 p-6">
	<h1 class="text-center text-2xl font-bold">Oops! Something went wrong.</h1>
	<Card.Root class="w-full max-w-md gap-0 p-0">
		<Card.Header class="p-6 text-center">
			<Card.Title class="text-xl">
				{page.status}
			</Card.Title>
			<Card.Description>
				{page.error?.message}
			</Card.Description>
		</Card.Header>
		{@render children?.()}
	</Card.Root>
</div>

<GradientFade direction="top" />
