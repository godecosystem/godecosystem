<script lang="ts">
	import type { MarkdownComponents } from '../component-registry.js';
	import { parseHast } from '../safety.js';
	import type { MarkdownLimits } from '../types.js';
	import NodeRenderer from './node-renderer.svelte';
	import { defaultRenderers } from './registry.js';
	import type { HeadingOptions, RendererMap } from './types.js';

	let {
		document,
		renderers = {},
		headingOptions,
		limits,
		components
	}: {
		document: unknown;
		renderers?: RendererMap;
		headingOptions?: HeadingOptions;
		limits?: Partial<MarkdownLimits>;
		components?: MarkdownComponents;
	} = $props();

	const tree = $derived(parseHast(document, limits, components));
	const registry = $derived({ ...defaultRenderers, ...renderers });
</script>

{#each tree.children as node, index (index)}
	<NodeRenderer {node} renderers={registry} {headingOptions} {components} />
{/each}
