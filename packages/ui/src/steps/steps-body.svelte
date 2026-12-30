<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';

	import { cn } from '..';

	let { class: className, children, ...restProps }: HTMLAttributes<HTMLDivElement> = $props();
</script>

<div
	data-slot="step-body"
	class={cn('ml-3 space-y-2 border-l py-3 pl-6', className)}
	{...restProps}
>
	{@render children?.()}
</div>
