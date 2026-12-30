<script lang="ts">
	import { onDestroy } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	import { cn } from '..';
	import { getFormField } from './form-context.svelte';

	let {
		class: className,
		children,
		...restProps
	}: Omit<HTMLAttributes<HTMLParagraphElement>, 'id'> = $props();

	const context = getFormField();
	const id = $props.id();
	context.descriptionIds.push(id);
	onDestroy(() => {
		context.descriptionIds = context.descriptionIds.filter(
			(descriptionId) => descriptionId !== id
		);
	});
</script>

<p
	{...restProps}
	{id}
	data-slot="form-description"
	class={cn('text-muted-foreground text-sm', className)}
>
	{@render children?.()}
</p>
