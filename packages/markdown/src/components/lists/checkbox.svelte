<script lang="ts">
	import { cn } from '@repo/ui';
	import type { HTMLInputAttributes } from 'svelte/elements';
	let { class: className, ...restProps }: HTMLInputAttributes = $props();
</script>

<input
	{...restProps}
	type="checkbox"
	disabled
	class={cn('accent-primary mr-2 align-middle', className)}
/>
