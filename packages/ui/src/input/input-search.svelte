<script lang="ts">
	import SearchIcon from '@lucide/svelte/icons/search';
	import XIcon from '@lucide/svelte/icons/x';
	import { type WithElementRef } from 'bits-ui';
	import type { ClassValue, HTMLInputAttributes } from 'svelte/elements';

	import { cn } from '..';
	import * as Tooltip from '../tooltip';
	import { Input } from './';
	import type { InputSize } from './input.svelte';

	type Props = WithElementRef<Omit<HTMLInputAttributes, 'type' | 'size' | 'files'>> & {
		size?: InputSize;
		wrapperClass?: ClassValue;
	};

	let {
		ref = $bindable(null),
		value = $bindable(),
		size = 'default',
		class: className,
		wrapperClass,
		...restProps
	}: Props = $props();

	const hasValue = $derived.by(() => {
		if (value == null) return false;
		return String(value).length > 0;
	});
</script>

<div class={cn('relative w-full', wrapperClass)}>
	<Input
		bind:ref
		bind:value
		type="search"
		{size}
		placeholder="Search..."
		autocomplete="off"
		spellcheck="false"
		class={cn(
			'peer truncate',
			size === 'sm' ? 'pl-7' : size === 'lg' ? 'pl-11' : 'pl-9',
			size === 'sm'
				? hasValue
					? 'pr-7'
					: 'pr-3'
				: size === 'lg'
					? hasValue
						? 'pr-11'
						: 'pr-6'
					: hasValue
						? 'pr-9'
						: 'pr-4',
			className
		)}
		{...restProps}
	/>
	<div
		data-size={size}
		class="group text-muted-foreground peer-hover:text-foreground peer-focus:text-foreground absolute top-0 left-0 flex size-9 items-center justify-center rounded-md transition-colors data-[size=lg]:size-11 data-[size=sm]:size-7"
	>
		<SearchIcon
			class="size-4 shrink-0 group-data-[size=lg]:size-4.5 group-data-[size=sm]:size-3.5"
		/>
	</div>
	{#if hasValue}
		<Tooltip.Root>
			<Tooltip.Trigger
				data-size={size}
				aria-label="Clear search"
				onclick={() => (value = '')}
				class="group text-muted-foreground hover:text-foreground absolute top-0 right-0 flex size-9 cursor-pointer items-center justify-center rounded-md transition-all active:translate-y-px disabled:pointer-events-none disabled:opacity-50 data-[size=lg]:size-11 data-[size=sm]:size-7"
			>
				<XIcon
					class="size-4 shrink-0 group-data-[size=lg]:size-4.5 group-data-[size=sm]:size-3.5"
				/>
			</Tooltip.Trigger>
			<Tooltip.Content side="top">Clear Search</Tooltip.Content>
		</Tooltip.Root>
	{/if}
</div>
