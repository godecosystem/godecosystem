<script lang="ts">
	import type { WithElementRef } from 'bits-ui';
	import type { HTMLAttributes } from 'svelte/elements';

	import { cn } from '..';

	let {
		ref = $bindable(null),
		class: className,
		children,
		...restProps
	}: WithElementRef<HTMLAttributes<HTMLTableSectionElement>> = $props();
</script>

<tbody
	bind:this={ref}
	data-slot="table-body"
	class={cn(
		'[&_tr]:even:bg-muted/25 text-sm [&_tr]:border-b [&_tr:last-child]:border-b-0',
		className
	)}
	{...restProps}
>
	{@render children?.()}
</tbody>
