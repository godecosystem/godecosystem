<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';

	import { cn } from '../..';

	let { class: className, children, ...restProps }: HTMLAttributes<HTMLDivElement> = $props();
</script>

<div
	class={cn('flex items-center gap-2', className)}
	data-slot="data-table-pagination"
	{...restProps}
>
	{@render children?.()}
</div>
