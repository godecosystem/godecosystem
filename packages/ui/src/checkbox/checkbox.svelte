<script lang="ts">
	import CheckIcon from '@lucide/svelte/icons/check';
	import MinusIcon from '@lucide/svelte/icons/minus';
	import { Checkbox as CheckboxPrimitive, type WithoutChildrenOrChild } from 'bits-ui';

	import { cn } from '..';

	let {
		ref = $bindable(null),
		checked = $bindable(false),
		indeterminate = $bindable(false),
		class: className,
		...restProps
	}: WithoutChildrenOrChild<CheckboxPrimitive.RootProps> = $props();
</script>

<CheckboxPrimitive.Root
	bind:ref
	data-slot="checkbox"
	class={cn(
		'bg-background grid size-4.5 shrink-0 place-content-center rounded p-0.5 shadow transition-[translate,background-color,border-color,box-shadow] disabled:cursor-not-allowed disabled:opacity-50',
		'border outline-none',
		'active:translate-y-px',
		'aria-invalid:border-destructive aria-invalid:ring-destructive/50',
		'data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground',
		className
	)}
	bind:checked
	bind:indeterminate
	{...restProps}
>
	{#snippet children({ checked, indeterminate })}
		{#if checked}
			<CheckIcon class="size-full" data-slot="checkbox-indicator" />
		{:else if indeterminate}
			<MinusIcon class="size-full" data-slot="checkbox-indicator" />
		{/if}
	{/snippet}
</CheckboxPrimitive.Root>
