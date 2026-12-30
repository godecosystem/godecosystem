<script lang="ts">
	import { ToggleGroup as ToggleGroupPrimitive, type WithoutChild } from 'bits-ui';
	import type { HTMLButtonAttributes } from 'svelte/elements';

	import { cn } from '..';
	import { Button } from '../button';
	import { getButtonGroupContext } from '../button-group';
	import { type ToggleSize, type ToggleVariant, toggleVariants } from '../toggle';

	let {
		ref = $bindable(null),
		class: className,
		variant,
		size,
		'aria-pressed': ariaPressed,
		children,
		...restProps
	}: WithoutChild<ToggleGroupPrimitive.ItemProps> & {
		variant?: ToggleVariant;
		size?: ToggleSize;
		'aria-pressed'?: HTMLButtonAttributes['aria-pressed'];
	} = $props();

	const group = getButtonGroupContext();
	const resolvedVariant = $derived(variant ?? group.variant);
</script>

<ToggleGroupPrimitive.Item bind:ref {...restProps}>
	{#snippet child({ props, pressed })}
		<Button
			{...props}
			aria-pressed={ariaPressed ?? (props.role === 'radio' ? undefined : pressed)}
			variant={resolvedVariant}
			size={size ?? group.size}
			data-slot="toggle-group-item"
			class={cn(toggleVariants({ variant: resolvedVariant }), className)}
		>
			{@render children?.({ pressed })}
		</Button>
	{/snippet}
</ToggleGroupPrimitive.Item>
