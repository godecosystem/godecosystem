<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';

	import { cn } from '../..';

	let { class: className, children, ...restProps }: HTMLAttributes<HTMLDivElement> = $props();
</script>

<div
	data-slot="data-table-toolbar"
	class={cn('flex items-center gap-4 text-sm', className)}
	{...restProps}
>
	{@render children?.()}
</div>
