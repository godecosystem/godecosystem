<script lang="ts">
	import type { ProcessedMarkdown } from '@repo/markdown/types';
	import * as Example from '@repo/ui/example';
	import type { Snippet } from 'svelte';

	import ComponentExampleSource from './component-example-source.svelte';

	let {
		children,
		controls,
		source
	}: { children: Snippet; controls?: Snippet; source: ProcessedMarkdown['hast'] } = $props();
</script>

<Example.Root role="region" aria-label="Component example">
	<Example.Preview>
		{@render children()}
	</Example.Preview>
	{#if controls}
		<Example.Controls>{@render controls()}</Example.Controls>
	{/if}
	<ComponentExampleSource {source} />
</Example.Root>
