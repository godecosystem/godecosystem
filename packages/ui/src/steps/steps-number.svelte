<script lang="ts">
	import type { WithoutChildren } from 'bits-ui';
	import type { HTMLAttributes } from 'svelte/elements';

	import { cn } from '..';

	let { class: className, ...restProps }: WithoutChildren<HTMLAttributes<HTMLSpanElement>> =
		$props();
</script>

<span
	{...restProps}
	data-slot="step-number"
	aria-hidden="true"
	class={cn(
		'bg-card text-card-foreground grid size-6 shrink-0 place-content-center rounded-full border text-xs font-semibold before:content-[counter(list-item)]',
		className
	)}
></span>
