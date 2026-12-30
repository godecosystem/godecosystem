<script lang="ts">
	import type { HTMLLiAttributes } from 'svelte/elements';

	import { cn } from '..';

	let { class: className, children, ...restProps }: HTMLLiAttributes = $props();
</script>

<li data-slot="step" class={cn('space-y-2', className)} {...restProps}>
	{@render children?.()}
</li>
