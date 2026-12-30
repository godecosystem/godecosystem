<script lang="ts">
	import * as Example from '@repo/ui/example';

	import type { MarkdownComponentProps } from './types.js';

	let { node, children }: MarkdownComponentProps = $props();
</script>

{#if node.properties.dataExample === 'root'}
	<Example.Root>{@render children?.()}</Example.Root>
{:else if node.properties.dataExample === 'preview'}
	<Example.Preview>{@render children?.()}</Example.Preview>
{:else if node.properties.dataExample === 'controls'}
	<Example.Controls>{@render children?.()}</Example.Controls>
{:else if node.properties.dataExample === 'source'}
	<Example.Source>{@render children?.()}</Example.Source>
{/if}
