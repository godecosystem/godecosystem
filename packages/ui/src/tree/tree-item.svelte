<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';

	import { cn } from '..';
	import { getTree, getTreeNode, setTreeNode, TreeNode } from './tree-context.svelte';

	const uid = $props.id();
	let {
		ref = $bindable(null),
		value = uid,
		disabled = false,
		class: className,
		children,
		...restProps
	}: HTMLAttributes<HTMLLIElement> & {
		ref?: HTMLLIElement | null;
		value?: string;
		disabled?: boolean;
	} = $props();

	const tree = getTree();
	const node = new TreeNode({
		id: uid,
		parent: getTreeNode(),
		getValue: () => value,
		getDisabled: () => disabled
	});
	setTreeNode(node);

	$effect(() => {
		node.element = ref;
		if (ref) return tree.register(node);
	});
</script>

<li
	bind:this={ref}
	{...restProps}
	role="none"
	data-slot="tree-item"
	data-tree-node=""
	data-tree-level={node.level}
	data-selected={tree.isSelected(node)}
	data-disabled={node.disabled ? '' : undefined}
	class={cn('', className)}
>
	{@render children?.()}
</li>
