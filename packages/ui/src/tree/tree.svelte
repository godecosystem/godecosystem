<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';

	import { cn } from '..';
	import {
		setTree,
		setTreeNode,
		Tree,
		type TreeExpandedState,
		type TreeSelection
	} from './tree-context.svelte';

	let {
		ref = $bindable(null),
		selection = 'none',
		selected = $bindable([]),
		expanded = $bindable({}),
		class: className,
		children,
		onkeydown,
		onfocusin,
		onfocusout,
		...restProps
	}: HTMLAttributes<HTMLUListElement> & {
		ref?: HTMLUListElement | null;
		selection?: TreeSelection;
		selected?: string[];
		expanded?: TreeExpandedState;
	} = $props();

	const tree = setTree(
		new Tree({
			getElement: () => ref,
			getSelection: () => selection,
			getSelected: () => selected,
			setSelected: (value) => (selected = value),
			getExpanded: () => expanded,
			setExpanded: (value) => (expanded = value)
		})
	);
	setTreeNode(null);

	$effect(() => tree.reconcile());
</script>

<ul
	bind:this={ref}
	{...restProps}
	role="tree"
	aria-multiselectable={selection === 'multiple' ? true : undefined}
	data-slot="tree"
	data-selection={selection}
	class={cn('flex flex-col gap-px', className)}
	onkeydown={(event) => {
		onkeydown?.(event);
		if (!event.defaultPrevented) tree.keydown(event);
	}}
	onfocusin={(event) => {
		tree.focusin(event.target);
		onfocusin?.(event);
	}}
	onfocusout={(event) => {
		tree.focusout(event.relatedTarget);
		onfocusout?.(event);
	}}
>
	{@render children?.()}
</ul>
