<script lang="ts">
	import type { WithElementRef } from 'bits-ui';
	import type { HTMLOlAttributes } from 'svelte/elements';

	import { cn } from '..';

	let {
		ref = $bindable(null),
		class: className,
		children,
		...restProps
	}: WithElementRef<HTMLOlAttributes> = $props();
</script>

<ol
	bind:this={ref}
	data-slot="breadcrumb-list"
	class={cn('flex flex-wrap items-center gap-1 text-sm wrap-break-word', className)}
	{...restProps}
>
	{@render children?.()}
</ol>
