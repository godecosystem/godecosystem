<script lang="ts">
	import ChevronDownIcon from '@lucide/svelte/icons/chevron-down';
	import type { ComponentProps } from 'svelte';

	import { cn } from '..';

	let { class: className, ...restProps }: ComponentProps<typeof ChevronDownIcon> = $props();
</script>

<ChevronDownIcon
	class={cn(
		'group-data-[state=open]:text-foreground transition-[translate,color] group-data-[state=open]:translate-y-px',
		className
	)}
	{...restProps}
/>
