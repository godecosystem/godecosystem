<script lang="ts">
	import { type ComponentProps, untrack } from 'svelte';
	import type { HTMLLiAttributes } from 'svelte/elements';

	import { cn } from '..';
	import { Collapsible } from '../collapsible';
	import { getTree, getTreeNode, setTreeNode, TreeNode } from './tree-context.svelte';

	let {
		id,
		ref = $bindable(null),
		open = $bindable(false),
		disabled = false,
		class: className,
		children,
		onOpenChange,
		onOpenChangeComplete,
		...restProps
	}: Pick<
		ComponentProps<typeof Collapsible>,
		'ref' | 'open' | 'disabled' | 'children' | 'onOpenChange' | 'onOpenChangeComplete'
	> &
		Omit<HTMLLiAttributes, 'id' | 'children'> & { id: string } = $props();

	const tree = getTree();
	const initialOpen = untrack(() => open);
	open = untrack(() => tree.getExpanded(id) ?? open);
	const node = new TreeNode({
		id: untrack(() => id),
		parent: getTreeNode(),
		getValue: () => id,
		getDisabled: () => disabled,
		getOpen: () => open,
		setOpen: (value) => (open = value)
	});
	setTreeNode(node);

	$effect(() => {
		const current = open;
		const key = id;
		untrack(() => tree.setExpanded(key, current));
	});

	$effect(() => {
		const saved = tree.getExpanded(id) ?? initialOpen;
		untrack(() => {
			open = saved;
		});
	});

	$effect(() => {
		node.element = ref;
		if (ref) return tree.register(node);
	});
</script>

<Collapsible
	bind:ref
	bind:open
	{id}
	{onOpenChange}
	{onOpenChangeComplete}
	disabled={node.disabled}
	role="none"
	data-slot="tree-group"
	data-tree-node=""
	data-tree-level={node.level}
	class={cn('', className)}
>
	{#snippet child({ props })}
		<!-- Attributes and attachments go to the list item: Bits UI drops attachment props. -->
		<li {...props} {...restProps}>
			{@render children?.()}
		</li>
	{/snippet}
</Collapsible>
