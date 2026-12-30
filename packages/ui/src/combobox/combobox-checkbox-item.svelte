<script lang="ts">
	import CheckIcon from '@lucide/svelte/icons/check';
	import type { WithoutChild } from 'bits-ui';
	import type { ComponentProps } from 'svelte';

	import { cn } from '..';
	import { Item as CommandItem } from '../command';
	import { getComboboxContext } from './combobox-context.svelte';

	type Props = Omit<WithoutChild<ComponentProps<typeof CommandItem>>, 'value'> & {
		value: string;
		checkboxSide?: 'start' | 'end';
		closeOnSelect?: boolean;
	};

	let {
		ref = $bindable(null),
		value,
		checkboxSide = 'start',
		closeOnSelect = true,
		class: className,
		children,
		onSelect,
		'data-slot': dataSlot = 'combobox-checkbox-item',
		...restProps
	}: Props = $props();

	const context = getComboboxContext();
	const checked = $derived.by(() => {
		if (!value) {
			throw new TypeError('Combobox item value must not be empty');
		}
		return context.isSelected(value);
	});
</script>

<CommandItem
	bind:ref
	{value}
	class={cn(!checked && checkboxSide === 'start' && 'pl-8', className)}
	{...restProps}
	onSelect={() => {
		context.select(value, closeOnSelect);
		onSelect?.();
	}}
>
	{#snippet child({ props })}
		<div {...props} data-slot={dataSlot} aria-selected={checked} data-checked={checked}>
			{#if checked && checkboxSide === 'start'}
				<CheckIcon aria-hidden="true" />
			{/if}
			{@render children?.()}
			{#if checked && checkboxSide === 'end'}
				<CheckIcon class="ml-auto" aria-hidden="true" />
			{/if}
		</div>
	{/snippet}
</CommandItem>
