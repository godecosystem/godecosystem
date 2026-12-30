<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';

	import { cn } from '..';

	let { class: className, children, ...restProps }: HTMLAttributes<HTMLDivElement> = $props();
</script>

<div data-slot="step-title" class={cn('font-medium', className)} {...restProps}>
	{@render children?.()}
</div>
