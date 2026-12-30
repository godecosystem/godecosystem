<script lang="ts">
	import { ToggleGroup as ToggleGroupPrimitive, type WithoutChild } from 'bits-ui';
	import type { HTMLAttributes } from 'svelte/elements';

	import { cn } from '..';
	import { ButtonGroup } from '../button-group';
	import type { ToggleSize, ToggleVariant } from '../toggle';

	type Props = WithoutChild<ToggleGroupPrimitive.RootProps> & {
		variant?: ToggleVariant;
		size?: ToggleSize;
	};

	let {
		ref = $bindable(null),
		value = $bindable(),
		class: className,
		orientation = 'horizontal',
		variant = 'outline',
		size = 'default',
		children,
		...restProps
	}: Props = $props();
</script>

{#snippet group(props: HTMLAttributes<HTMLDivElement>)}
	<ButtonGroup
		{...props}
		{orientation}
		{variant}
		{size}
		data-slot="toggle-group"
		class={cn('*:data-[state=on]:relative *:data-[state=on]:z-10', className)}
	>
		{@render children?.()}
	</ButtonGroup>
{/snippet}

{#if restProps.type === 'single'}
	<ToggleGroupPrimitive.Root
		{...restProps}
		bind:ref
		{orientation}
		value={typeof value === 'string' ? value : undefined}
		onValueChange={(next: string) => {
			value = next;
			if (restProps.type === 'single') restProps.onValueChange?.(next);
		}}
	>
		{#snippet child({ props })}
			{@render group(props)}
		{/snippet}
	</ToggleGroupPrimitive.Root>
{:else}
	<ToggleGroupPrimitive.Root
		{...restProps}
		bind:ref
		{orientation}
		value={Array.isArray(value) ? value : undefined}
		onValueChange={(next: string[]) => {
			value = next;
			if (restProps.type === 'multiple') restProps.onValueChange?.(next);
		}}
	>
		{#snippet child({ props })}
			{@render group(props)}
		{/snippet}
	</ToggleGroupPrimitive.Root>
{/if}
