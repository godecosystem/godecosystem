<script lang="ts">
	import CheckIcon from '@lucide/svelte/icons/check';
	import MinusIcon from '@lucide/svelte/icons/minus';
	import { DropdownMenu as DropdownMenuPrimitive, type WithoutChildrenOrChild } from 'bits-ui';
	import type { Snippet } from 'svelte';

	import { cn } from '..';

	type Props = WithoutChildrenOrChild<DropdownMenuPrimitive.CheckboxItemProps> & {
		checkboxSide?: 'start' | 'end';
		children?: Snippet;
	};

	let {
		ref = $bindable(null),
		checked = $bindable(false),
		indeterminate = $bindable(false),
		checkboxSide = 'start',
		closeOnSelect = false,
		class: className,
		children: childrenProp,
		...restProps
	}: Props = $props();
</script>

<DropdownMenuPrimitive.CheckboxItem
	bind:ref
	bind:checked
	bind:indeterminate
	data-slot="dropdown-menu-checkbox-item"
	class={cn(
		'focus:bg-accent focus:text-accent-foreground flex cursor-pointer items-center gap-2 rounded-sm px-2 py-1.5 text-sm select-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
		checked || indeterminate ? '' : checkboxSide === 'start' ? 'pl-8' : '',
		className
	)}
	{closeOnSelect}
	{...restProps}
>
	{#snippet children({ checked, indeterminate })}
		{#if checkboxSide === 'start'}
			{#if indeterminate}
				<MinusIcon />
			{:else if checked}
				<CheckIcon />
			{/if}
		{/if}

		{@render childrenProp?.()}

		{#if checkboxSide === 'end'}
			{#if indeterminate}
				<MinusIcon class="ml-auto" />
			{:else if checked}
				<CheckIcon class="ml-auto" />
			{/if}
		{/if}
	{/snippet}
</DropdownMenuPrimitive.CheckboxItem>
