<script lang="ts">
	import type { Snippet } from 'svelte';
	import { createAttachmentKey } from 'svelte/attachments';
	import type { HTMLAttributes } from 'svelte/elements';

	import { cn } from '..';
	import { getTree, getTreeNode, setTreeRow } from './tree-context.svelte';
	import { treeRowClasses } from './tree-styles';

	let {
		ref = $bindable(null),
		class: className,
		children,
		onclick,
		child,
		disabled = false,
		...restProps
	}: HTMLAttributes<HTMLElement> & {
		ref?: HTMLElement | null;
		disabled?: boolean | null;
		// Rows with controls render a non-button element, since buttons can't nest them.
		child?: Snippet<[{ props: HTMLAttributes<HTMLElement> }]>;
	} = $props();

	const tree = getTree();
	const node = getTreeNode();
	if (!node || node.branch) throw new Error('Tree.Button must be inside Tree.Item.');
	setTreeRow(node);

	$effect(() => {
		node.action = ref;
		node.actionDisabled = disabled === true;
	});

	const attachmentKey = createAttachmentKey();
	const buttonProps = $derived({
		...restProps,
		[attachmentKey]: (element: HTMLElement) => {
			ref = element;
			return () => (ref = null);
		},
		id: node.labelId,
		type: 'button' as const,
		role: 'treeitem',
		'aria-level': node.level + 1,
		'aria-selected': tree.selection === 'none' ? undefined : tree.isSelected(node),
		'aria-disabled': node.disabled || undefined,
		tabindex: tree.active === node.id ? 0 : -1,
		disabled: node.disabled,
		'data-slot': 'tree-button',
		'data-tree-row': '',
		'data-tree-level': node.level,
		'data-selected': tree.isSelected(node),
		style: `--tree-level: ${node.level}; ${restProps.style ?? ''}`,
		class: cn(
			treeRowClasses,
			'ps-[calc(var(--tree-inset,0.5rem)+var(--tree-level)*var(--tree-indent,1rem)+var(--tree-leaf-offset,calc(var(--tree-icon-size,1rem)+var(--spacing,0.25rem)*2)))]',
			!child && 'active:translate-y-px',
			className
		),
		onclick: (event: MouseEvent & { currentTarget: EventTarget & HTMLElement }) => {
			if (tree.click(node, event)) onclick?.(event);
		}
	});
</script>

{#if child}
	{@render child({ props: buttonProps })}
{:else}
	<button {...buttonProps}>
		{@render children?.()}
	</button>
{/if}
