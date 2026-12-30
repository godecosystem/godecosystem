<script lang="ts">
	import * as CodeGroup from '@repo/ui/code-group';
	import type { Element } from 'hast';

	import NodeRenderer from './node-renderer.svelte';
	import type { MarkdownComponentProps } from './types.js';

	let { node, renderers = {}, headingOptions }: MarkdownComponentProps = $props();
	const blocks = $derived(
		node.children.filter(
			(child): child is Element => child.type === 'element' && child.tagName === 'pre'
		)
	);
	const value = $derived(
		typeof node.properties.dataCodeGroupValue === 'string'
			? node.properties.dataCodeGroupValue
			: String(blocks[0]?.properties.dataCodeTitle ?? '')
	);
	const contextId = $derived(
		typeof node.properties.dataCodeGroupContext === 'string'
			? node.properties.dataCodeGroupContext
			: undefined
	);
</script>

<CodeGroup.Root {value} {contextId}>
	<CodeGroup.List aria-label="Code examples" showIndicator>
		{#each blocks as block (block.properties.dataCodeTitle)}
			{@const title = String(block.properties.dataCodeTitle)}
			<CodeGroup.Trigger value={title}>{title}</CodeGroup.Trigger>
		{/each}
	</CodeGroup.List>
	{#each blocks as block (block.properties.dataCodeTitle)}
		{@const title = String(block.properties.dataCodeTitle)}
		<CodeGroup.Content value={title}>
			<NodeRenderer
				node={block}
				parentElement="div"
				parentNode={node}
				{renderers}
				{headingOptions}
			/>
		</CodeGroup.Content>
	{/each}
</CodeGroup.Root>
