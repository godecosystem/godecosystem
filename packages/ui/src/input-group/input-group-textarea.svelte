<script lang="ts">
	import type { ComponentProps } from 'svelte';

	import { cn } from '..';
	import { Textarea } from '../textarea';

	let {
		ref = $bindable(null),
		value = $bindable(),
		class: className,
		...restProps
	}: ComponentProps<typeof Textarea> = $props();
</script>

<Textarea
	bind:ref
	bind:value
	data-slot="input-group-control"
	class={cn(
		'flex-1 resize-none rounded-none border-0 bg-transparent shadow-none ring-0 focus-visible:outline-none aria-invalid:ring-0',
		className
	)}
	{...restProps}
/>
