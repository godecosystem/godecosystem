<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';

	import { cn } from '..';

	let { class: className, children, ...restProps }: HTMLAttributes<HTMLDivElement> = $props();
</script>

<div
	data-slot="step-header"
	class={cn('text-foreground flex items-center gap-3', className)}
	{...restProps}
>
	{@render children?.()}
</div>
