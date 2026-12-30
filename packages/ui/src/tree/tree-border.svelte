<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';

	import { cn } from '..';
	import { getTreeNode } from './tree-context.svelte';

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: HTMLAttributes<HTMLLIElement> & { ref?: HTMLLIElement | null } = $props();

	const level = (getTreeNode()?.level ?? -1) + 1;
</script>

<li
	bind:this={ref}
	{...restProps}
	aria-hidden="true"
	data-slot="tree-border"
	data-tree-level={level}
	style:--tree-level={level}
	class={cn(
		'pointer-events-none absolute inset-s-[calc(var(--tree-inset,0.5rem)+(var(--tree-level)-1)*var(--tree-indent,1rem)+var(--tree-icon-size,1rem)/2)] top-0 bottom-0 z-2 w-0 list-none border-s',
		'[li:has(>[data-slot=tree-group-trigger]:where([aria-expanded=true]):hover)>ul>&]:border-muted-foreground [ul:has(>li>[data-slot=tree-group-trigger]:where([aria-expanded=false]):hover)>&]:border-muted-foreground [ul:has(>li>[data-slot=tree-button]:hover)>&]:border-muted-foreground [ul:has(>li>[data-slot=tree-button][aria-selected=true])>&]:border-primary transition-colors',
		'rtl:translate-x-px',
		className
	)}
></li>
