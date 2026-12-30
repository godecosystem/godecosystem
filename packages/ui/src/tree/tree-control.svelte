<script lang="ts">
	import type { Snippet } from 'svelte';

	import { hasTreeRow } from './tree-context.svelte';

	type TreeControlProps = { tabindex: -1; 'data-tree-control': '' };

	let { child }: { child: Snippet<[{ props: TreeControlProps }]> } = $props();

	if (!hasTreeRow()) {
		throw new Error('Tree.Control must be inside Tree.Button or Tree.GroupTrigger.');
	}

	// Controls are reached with the arrow keys from their row, never with Tab.
	const controlProps: TreeControlProps = { tabindex: -1, 'data-tree-control': '' };
</script>

{@render child({ props: controlProps })}
