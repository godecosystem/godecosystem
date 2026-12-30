<script lang="ts">
	import type { ComponentProps, Snippet } from 'svelte';
	import type { HTMLAttributes, KeyboardEventHandler, MouseEventHandler } from 'svelte/elements';

	import { cn } from '..';
	import { CollapsibleTrigger } from '../collapsible';
	import { getTree, getTreeNode, setTreeRow } from './tree-context.svelte';
	import { treeRowClasses } from './tree-styles';

	let {
		ref = $bindable(null),
		class: className,
		children,
		child: customChild,
		onclick: userClick,
		onkeydown: userKeydown,
		style,
		disabled = false,
		...restProps
	}: Omit<
		ComponentProps<typeof CollapsibleTrigger>,
		'children' | 'child' | 'onclick' | 'onkeydown'
	> & {
		onclick?: MouseEventHandler<HTMLElement>;
		onkeydown?: KeyboardEventHandler<HTMLElement>;
		children?: Snippet<[{ open: boolean }]>;
		// Rows with controls render a non-button element, since buttons can't nest them.
		child?: Snippet<[{ props: HTMLAttributes<HTMLElement>; open: boolean }]>;
	} = $props();

	const tree = getTree();
	const node = getTreeNode();
	if (!node?.branch) throw new Error('Tree.GroupTrigger must be inside Tree.Group.');
	setTreeRow(node);

	$effect(() => {
		node.action = ref;
		node.actionDisabled = disabled === true;
	});

	// Wraps the collapsible's handlers so row controls never toggle the group.
	function rowProps(props: Record<string, unknown>): HTMLAttributes<HTMLElement> {
		const { onclick, ...rest } = props;
		const toggle = onclick as MouseEventHandler<HTMLElement> | undefined;
		// The tree clicks the row for Enter and Space, so the collapsible's key toggle would double up.
		delete rest.onkeydown;
		return {
			...rest,
			'data-tree-row': '',
			onclick: (event) => {
				if (!tree.click(node!, event)) return;
				userClick?.(event);
				if (!event.defaultPrevented) toggle?.(event);
			},
			onkeydown: (event) => {
				userKeydown?.(event);
				if (event.defaultPrevented || tree.controlFromTarget(node!, event.target)) return;
				if (event.key === 'Enter' || event.key === ' ') tree.keydown(event);
			}
		};
	}
</script>

<CollapsibleTrigger
	bind:ref
	{...restProps}
	id={node.labelId}
	role="treeitem"
	aria-expanded={node.open}
	aria-disabled={node.disabled || undefined}
	aria-level={node.level + 1}
	aria-owns={node.open ? node.contentId : undefined}
	tabindex={tree.active === node.id ? 0 : -1}
	disabled={node.disabled}
	data-slot="tree-group-trigger"
	data-tree-level={node.level}
	style={`--tree-level: ${node.level}; ${style ?? ''}`}
	class={cn(
		'group/tree-trigger mb-px',
		treeRowClasses,
		!customChild && 'active:translate-y-px',
		className
	)}
>
	{#snippet child({ props })}
		{#if customChild}
			{@render customChild({ props: rowProps(props), open: node.open })}
		{:else}
			<button {...rowProps(props)}>
				{@render children?.({ open: node.open })}
			</button>
		{/if}
	{/snippet}
</CollapsibleTrigger>
