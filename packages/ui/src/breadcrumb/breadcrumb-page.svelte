<script lang="ts">
	import type { WithElementRef } from 'bits-ui';
	import type { HTMLAttributes } from 'svelte/elements';

	import { cn } from '..';

	let {
		ref = $bindable(null),
		class: className,
		children,
		...restProps
	}: WithElementRef<HTMLAttributes<HTMLSpanElement>> = $props();
</script>

<span
	bind:this={ref}
	data-slot="breadcrumb-page"
	role="link"
	aria-current="page"
	class={cn(
		'inline-flex items-center gap-2 px-2 py-1 font-medium [&>svg]:size-4 [&>svg]:shrink-0',
		className
	)}
	{...restProps}
>
	{@render children?.()}
</span>
